import { createHash, randomBytes, randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const QUESTION_SET_ID = "10000000-0000-4000-8000-000000000001";
const ASSIGNMENTS = [
  { question_id: "warm_rules_outcomes_v1", question_version: 1, position: 1, option_order_variant: "AB" },
  { question_id: "warm_early_arrival_v1", question_version: 1, position: 2, option_order_variant: "BA" },
  { question_id: "warm_group_photo_v1", question_version: 1, position: 3, option_order_variant: "AB" },
  { question_id: "warm_line_cut_v1", question_version: 1, position: 4, option_order_variant: "BA" },
];

function percentile(values: number[], quantile: number) {
  const ordered = [...values].sort((a, b) => a - b);
  return ordered[Math.min(ordered.length - 1, Math.ceil(ordered.length * quantile) - 1)]!;
}

test("30-way local reference load preserves lock writes, invitation previews, and aggregate reads", async ({ request, baseURL }) => {
  test.setTimeout(120_000);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey || !baseURL) throw new Error("Local service environment and base URL are required.");
  const service = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const subjectEmail = `load-subject-${Date.now()}@trolley.local`;
  const { data: subject, error: subjectError } = await service.auth.admin.createUser({ email: subjectEmail, email_confirm: true });
  expect(subjectError).toBeNull();
  const subjectId = subject.user!.id;
  expect((await service.from("profiles").insert({ user_id: subjectId, display_name: "Load Subject" })).error).toBeNull();
  expect((await service.from("play_runs").insert({
    question_set_id: QUESTION_SET_ID,
    user_id: subjectId,
    entry_type: "direct",
    status: "completed",
    current_position: 10,
    completed_at: new Date().toISOString(),
    aggregate_eligible: true,
  })).error).toBeNull();
  const { error: invitationError } = await service.rpc("create_invitation", {
    p_user_id: subjectId,
    p_question_set_id: QUESTION_SET_ID,
    p_channel: "claimable_link",
    p_recipient_email_hash: null,
    p_recipient_email_encrypted: null,
    p_recipient_label: "Load recipient",
    p_relationship_label: "Friend",
    p_token_hash: tokenHash,
    p_idempotency_key: randomUUID(),
    p_disclosure_policy_version: "pair-mutual-v1",
  });
  expect(invitationError).toBeNull();

  const prepared = await Promise.all(Array.from({ length: 30 }, async (_, index) => {
    const guestId = randomUUID();
    const { error: guestError } = await service.from("guest_sessions").insert({
      id: guestId,
      cookie_hash: createHash("sha256").update(`load-${guestId}`).digest("hex"),
      age_16_confirmed_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 86_400_000).toISOString(),
    });
    if (guestError) throw guestError;
    const { data: started, error: startError } = await service.rpc("start_guest_play", {
      p_guest_session_id: guestId,
      p_question_set_id: QUESTION_SET_ID,
      p_warmup_bank_version: "trolley-warmups-v1",
      p_assignment_hash: createHash("sha256").update(`assignment-${index}`).digest("hex"),
      p_assignments: ASSIGNMENTS,
    });
    if (startError) throw startError;
    const runId = started![0].play_run_id as string;
    for (const assignment of ASSIGNMENTS) {
      const { error } = await service.rpc("submit_guest_warmup", {
        p_guest_session_id: guestId,
        p_play_run_id: runId,
        p_profile_question_id: assignment.question_id,
        p_profile_question_version: assignment.question_version,
        p_semantic_option: "A",
        p_idempotency_key: randomUUID(),
      });
      if (error) throw error;
    }
    const { error: prepareError } = await service.rpc("prepare_direct_play", { p_guest_session_id: guestId, p_play_run_id: runId });
    if (prepareError) throw prepareError;
    const { data: presentation, error: presentationError } = await service.from("dilemma_presentations")
      .select("id").eq("play_run_id", runId).eq("position", 1).single();
    if (presentationError) throw presentationError;
    const { data: visible, error: visibleError } = await service.rpc("mark_direct_dilemma_visible", {
      p_guest_session_id: guestId,
      p_presentation_id: presentation.id,
      p_render_nonce: randomUUID(),
      p_idempotency_key: randomUUID(),
    });
    if (visibleError) throw visibleError;
    const { error: draftError } = await service.rpc("update_direct_answer_draft", {
      p_guest_session_id: guestId,
      p_presentation_id: presentation.id,
      p_provisional_option: "A",
      p_draft_sequence: 1,
      p_draft_version: "direct-draft-v1",
      p_idempotency_key: randomUUID(),
    });
    if (draftError) throw draftError;
    return { guestId, presentationId: presentation.id as string, renderedAt: visible![0].canonical_first_rendered_at as string };
  }));

  const writeTimes = await Promise.all(prepared.map(async (fixture) => {
    const startedAt = performance.now();
    const { error } = await service.rpc("lock_direct_self_answer", {
      p_guest_session_id: fixture.guestId,
      p_presentation_id: fixture.presentationId,
      p_final_option: "A",
      p_displayed_first_rendered_at: fixture.renderedAt,
      p_displayed_response_ms: 0,
      p_idempotency_key: randomUUID(),
    });
    if (error) throw error;
    return performance.now() - startedAt;
  }));

  const readTimes = await Promise.all(Array.from({ length: 30 }, async (_, index) => {
    const startedAt = performance.now();
    const response = await request.get(index % 3 === 0 ? "/humanity" : index % 3 === 1 ? `/invite/${rawToken}` : "/");
    expect(response.ok()).toBe(true);
    const aggregate = await service.from(index % 2 === 0 ? "analytics_acquisition_funnel" : "analytics_timing_quality").select("*");
    if (aggregate.error) throw aggregate.error;
    return performance.now() - startedAt;
  }));

  expect(percentile(writeTimes, 0.95), JSON.stringify(writeTimes)).toBeLessThanOrEqual(500);
  expect(percentile(readTimes, 0.95), JSON.stringify(readTimes)).toBeLessThanOrEqual(2_500);
});
