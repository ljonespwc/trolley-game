"use server";

import { cookies } from "next/headers";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { assertSameOrigin, getVerifiedUser } from "@/lib/auth/server";
import { buildResultCommentaryInput, generateResultCommentary, parseResultCommentary, RESULT_COMMENTARY_MODEL, RESULT_COMMENTARY_PROMPT_VERSION, type ResultCommentary } from "@/lib/ai/result-commentary";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredential } from "@/lib/guest/data";
import { featureEnabled } from "@/lib/operations/controls";
import { consumeRateLimit, requestFingerprint } from "@/lib/security/rate-limit";
import { createServiceClient, optionalData, requireData } from "@/lib/supabase/service";

type CommentaryActionResult = Readonly<{
  status: "ready";
  commentary: ResultCommentary;
} | {
  status: "generating" | "unavailable";
}>;

type StoredCommentary = {
  status: "generating" | "ready" | "unavailable";
  content: unknown;
  created_at: string;
};

function storedResult(row: StoredCommentary): CommentaryActionResult {
  if (row.status !== "ready") return { status: row.status };
  try {
    return { status: "ready", commentary: parseResultCommentary(row.content) };
  } catch {
    return { status: "unavailable" };
  }
}

export async function generateResultCommentaryAction(runId: string): Promise<CommentaryActionResult> {
  await assertSameOrigin();
  const client = createServiceClient();
  const [user, credential] = await Promise.all([
    getVerifiedUser(),
    cookies().then((store) => store.get(GUEST_COOKIE_NAME)?.value),
  ]);
  const guest = await resolveGuestCredential(credential, client);
  const run = await optionalData<{
    id: string;
    user_id: string | null;
    guest_session_id: string | null;
    question_set_id: string;
    status: string;
    current_position: number;
  } | null>(client.from("play_runs")
    .select("id,user_id,guest_session_id,question_set_id,status,current_position")
    .eq("id", runId).maybeSingle());

  const authorized = Boolean(run && (
    (user && run.user_id === user.id)
    || (guest && run.guest_session_id === guest.id)
  ));
  if (!run || !authorized || run.status !== "completed" || run.current_position !== 10) {
    return { status: "unavailable" };
  }

  const existing = await optionalData<StoredCommentary | null>(client.from("personal_result_commentaries")
    .select("status,content,created_at")
    .eq("play_run_id", runId)
    .eq("prompt_version", RESULT_COMMENTARY_PROMPT_VERSION)
    .maybeSingle());
  if (existing) {
    if (existing.status === "generating" && Date.now() - new Date(existing.created_at).getTime() > 90_000) {
      await client.from("personal_result_commentaries").update({
        status: "unavailable",
        failure_code: "generation_interrupted",
        completed_at: new Date().toISOString(),
      }).eq("play_run_id", runId).eq("prompt_version", RESULT_COMMENTARY_PROMPT_VERSION).eq("status", "generating");
      return { status: "unavailable" };
    }
    return storedResult(existing);
  }

  const model = process.env.GEMINI_COMMENTARY_MODEL ?? RESULT_COMMENTARY_MODEL;
  const inserted = await client.from("personal_result_commentaries").insert({
    play_run_id: runId,
    prompt_version: RESULT_COMMENTARY_PROMPT_VERSION,
    provider: "gemini",
    model_id: model,
    status: "generating",
  }).select("id").single();
  if (inserted.error) {
    if (inserted.error.code !== "23505") return { status: "unavailable" };
    const concurrent = await optionalData<StoredCommentary | null>(client.from("personal_result_commentaries")
      .select("status,content,created_at")
      .eq("play_run_id", runId).eq("prompt_version", RESULT_COMMENTARY_PROMPT_VERSION).maybeSingle());
    return concurrent ? storedResult(concurrent) : { status: "unavailable" };
  }

  const fail = async (failureCode: string): Promise<CommentaryActionResult> => {
    await client.from("personal_result_commentaries").update({
      status: "unavailable",
      failure_code: failureCode,
      completed_at: new Date().toISOString(),
    }).eq("id", inserted.data.id);
    return { status: "unavailable" };
  };

  if (!process.env.GEMINI_API_KEY || !await featureEnabled(client, "ai_calls")) {
    return fail("provider_disabled");
  }
  try {
    await consumeRateLimit("result_commentary", await requestFingerprint(), 6, 60 * 60, client);
  } catch (error) {
    return fail(error instanceof Error && error.message === "RATE_LIMITED" ? "rate_limited" : "rate_limit_unavailable");
  }

  const set = CONTENT_CATALOG.questionSets.find(
    (candidate) => QUESTION_SET_DATABASE_IDS[candidate.mode] === run.question_set_id,
  );
  if (!set) return fail("unknown_question_set");

  try {
    const input = await buildResultCommentaryInput(client, runId, set);
    const generated = await Promise.race([
      generateResultCommentary(input, process.env.GEMINI_API_KEY, model),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Result commentary timed out.")), 20_000)),
    ]);
    await requireData(client.from("personal_result_commentaries").update({
      status: "ready",
      content: generated.commentary,
      request_id: generated.requestId,
      latency_ms: generated.latencyMs,
      input_tokens: generated.inputTokens,
      output_tokens: generated.outputTokens,
      completed_at: new Date().toISOString(),
    }).eq("id", inserted.data.id).select("id").single());
    return { status: "ready", commentary: generated.commentary };
  } catch (error) {
    return fail(error instanceof Error && /timed out/i.test(error.message) ? "provider_timeout" : "provider_unavailable");
  }
}
