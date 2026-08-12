import { randomBytes } from "node:crypto";

import { createClient } from "@supabase/supabase-js";

import {
  PLAYER_RESULTS_DEMO_PLAYER_COUNT,
  PLAYER_RESULTS_DEMO_SET_SLUGS,
  playerResultsDemoGuestId,
} from "../src/lib/results/demo";
import { TROLLEY_STAGING_SUPABASE_PROJECT_REF } from "../src/lib/results/demo-target";

const RESET_CONFIRMATION = "reset-staging-test-data-preserve-50-synthetic-players";
const expectedHostname = `${TROLLEY_STAGING_SUPABASE_PROJECT_REF}.supabase.co`;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("The staging Supabase URL and service role key are required.");
}

if (
  new URL(supabaseUrl).hostname !== expectedHostname
  || process.env.VERCEL_ENV !== "preview"
  || process.env.TROLLEY_STAGING_RESET_CONFIRMATION !== RESET_CONFIRMATION
) {
  throw new Error(
    `Refusing reset. This command only runs against ${expectedHostname} with VERCEL_ENV=preview and the exact confirmation.`,
  );
}

const client = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const reservedGuestIds = PLAYER_RESULTS_DEMO_SET_SLUGS.flatMap((setSlug) =>
  Array.from({ length: PLAYER_RESULTS_DEMO_PLAYER_COUNT }, (_, index) =>
    playerResultsDemoGuestId(index, setSlug),
  ),
);
const reservedGuestFilter = `(${reservedGuestIds.join(",")})`;
const reason = "Reset hosted staging test state while preserving permanent synthetic player baselines";

async function requireSuccess(error: { message: string } | null, action: string): Promise<void> {
  if (error) throw new Error(`${action}: ${error.message}`);
}

async function deleteAll(table: string, nonNullColumn = "id"): Promise<void> {
  const { error } = await client.from(table).delete().not(nonNullColumn, "is", null);
  await requireSuccess(error, `Clear ${table}`);
}

const usersBeforeActor = (await client.auth.admin.listUsers({ page: 1, perPage: 1_000 })).data.users;
const actorEmail = `trolley-reset-${Date.now()}-${randomBytes(6).toString("hex")}@example.invalid`;
const actorResult = await client.auth.admin.createUser({
  email: actorEmail,
  password: randomBytes(32).toString("hex"),
  email_confirm: true,
});
if (actorResult.error || !actorResult.data.user) {
  throw actorResult.error ?? new Error("Could not create the temporary reset actor.");
}
const actorId = actorResult.data.user.id;

try {
  await requireSuccess(
    (await client.from("admin_operators").upsert({ user_id: actorId, active: true })).error,
    "Create temporary reset operator",
  );

  for (const user of usersBeforeActor) {
    const job = await client.from("account_deletion_jobs").insert({ user_id: user.id }).select("id").single();
    await requireSuccess(job.error, `Create deletion job for ${user.id}`);
    const jobId = job.data?.id as string | undefined;
    if (!jobId) throw new Error(`Deletion job for ${user.id} did not return an ID.`);

    const prepared = await client.rpc("prepare_account_deletion", {
      p_actor_user_id: actorId,
      p_job_id: jobId,
      p_reason: reason,
    });
    await requireSuccess(prepared.error, `Prepare deletion for ${user.id}`);

    await requireSuccess(
      (await client.from("sender_blocks").delete().or(`blocked_sender_user_id.eq.${user.id},blocker_user_id.eq.${user.id}`)).error,
      `Clear sender blocks for ${user.id}`,
    );
    await requireSuccess(
      (await client.from("abuse_reports").delete().or(`reporter_user_id.eq.${user.id},reported_user_id.eq.${user.id},reviewed_by.eq.${user.id}`)).error,
      `Clear abuse reports for ${user.id}`,
    );
    await requireSuccess((await client.from("email_events").delete().eq("user_id", user.id)).error, `Clear email events for ${user.id}`);
    await requireSuccess((await client.from("consent_events").delete().eq("user_id", user.id)).error, `Clear consent events for ${user.id}`);
    await requireSuccess((await client.from("retention_runs").delete().eq("actor_user_id", user.id)).error, `Clear retention records for ${user.id}`);
    await requireSuccess((await client.from("admin_audit_events").update({ actor_user_id: null }).eq("actor_user_id", user.id)).error, `Anonymize audit records for ${user.id}`);
    await requireSuccess((await client.from("admin_operators").delete().eq("user_id", user.id)).error, `Clear operator for ${user.id}`);
    await requireSuccess((await client.from("account_deletion_jobs").delete().eq("user_id", user.id)).error, `Clear deletion jobs for ${user.id}`);

    const deletedUser = await client.auth.admin.deleteUser(user.id, false);
    if (deletedUser.error) throw deletedUser.error;
  }

  const expiredGuests = await client
    .from("guest_sessions")
    .update({ expires_at: "2000-01-01T00:00:00.000Z" })
    .is("claimed_by_user_id", null)
    .not("id", "in", reservedGuestFilter)
    .select("id");
  await requireSuccess(expiredGuests.error, "Expire non-synthetic guest sessions");

  const retained = await client.rpc("run_retention", {
    p_actor_user_id: actorId,
    p_reason: reason,
  });
  await requireSuccess(retained.error, "Delete expired non-synthetic guest sessions");

  await deleteAll("sender_blocks");
  await deleteAll("abuse_reports");
  await deleteAll("email_provider_events", "provider_event_id");
  await deleteAll("email_events");
  await deleteAll("rate_limit_counters", "action");
  await deleteAll("analytics_events");

  const remainingGuests = await client
    .from("guest_sessions")
    .select("id")
    .not("id", "in", reservedGuestFilter);
  await requireSuccess(remainingGuests.error, "Verify non-synthetic guest sessions");
  if ((remainingGuests.data?.length ?? 0) !== 0) {
    throw new Error(`Reset left ${remainingGuests.data?.length ?? 0} non-synthetic guest sessions.`);
  }

  console.log(JSON.stringify({
    ok: true,
    authUsersDeleted: usersBeforeActor.length,
    guestSessionsDeleted: expiredGuests.data?.length ?? 0,
    syntheticGuestSessionsPreserved: reservedGuestIds.length,
  }));
} finally {
  await client.from("retention_runs").delete().eq("actor_user_id", actorId);
  await client.from("admin_audit_events").delete().eq("actor_user_id", actorId);
  await client.from("admin_operators").delete().eq("user_id", actorId);
  await client.auth.admin.deleteUser(actorId, false);
}
