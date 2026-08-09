import { createClient } from "@supabase/supabase-js";

const [command, target, value, ...rest] = process.argv.slice(2);
const actor = process.env.TROLLEY_ADMIN_ACTOR_ID;
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY || !actor) {
  throw new Error("Local service environment and TROLLEY_ADMIN_ACTOR_ID are required.");
}
const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

if (command === "bootstrap") {
  const { data: operator, error: lookupError } = await client.auth.admin.getUserById(actor);
  if (lookupError || !operator.user) throw lookupError ?? new Error("Configured actor is not a verified local user.");
  const { error } = await client.from("admin_operators").upsert({ user_id: actor, active: true });
  if (error) throw error;
  console.log(JSON.stringify({ ok: true, action: "bootstrap", actor }));
  process.exit(0);
}

if (command === "audit") {
  const { data, error } = await client.from("admin_audit_events").select("actor_user_id,action,target_type,target_id,reason,created_at")
    .order("created_at", { ascending: false }).limit(50);
  if (error) throw error;
  console.log(JSON.stringify(data, null, 2));
  process.exit(0);
}
if (command === "health") {
  const [ai, circle, trust] = await Promise.all([
    client.from("analytics_ai_health").select("*"),
    client.from("analytics_circle_depth").select("*"),
    client.from("analytics_trust_safety").select("*"),
  ]);
  if (ai.error || circle.error || trust.error) throw ai.error ?? circle.error ?? trust.error;
  console.log(JSON.stringify({ ai: ai.data, circle: circle.data, trust: trust.data }, null, 2));
  process.exit(0);
}
if (command === "abuse") {
  const { data, error } = await client.from("abuse_reports").select("id,invitation_id,reporter_user_id,reported_user_id,category,block_requested,status,created_at,reviewed_at,resolution_code")
    .order("created_at", { ascending: false }).limit(50);
  if (error) throw error;
  console.log(JSON.stringify(data, null, 2));
  process.exit(0);
}
if (command === "deletions") {
  const { data, error } = await client.from("account_deletion_jobs").select("id,user_id,requested_at,status,completed_at,error_code")
    .order("requested_at", { ascending: true }).limit(50);
  if (error) throw error;
  console.log(JSON.stringify(data, null, 2));
  process.exit(0);
}
if (command === "retention") {
  const reason = [target, value, ...rest].filter(Boolean).join(" ").trim();
  if (reason.length < 3) throw new Error("A specific audit reason is required.");
  const { data, error } = await client.rpc("run_retention", { p_actor_user_id: actor, p_reason: reason });
  if (error) throw error;
  console.log(JSON.stringify(data));
  process.exit(0);
}
if (command === "review-abuse") {
  const [resolutionCode, ...reasonWords] = rest;
  const reason = reasonWords.join(" ").trim();
  if (!target || !["reviewed", "actioned", "dismissed"].includes(value) || !resolutionCode || reason.length < 3) {
    throw new Error("Usage: review-abuse <report-id> <reviewed|actioned|dismissed> <warned|blocked|removed|no_violation|duplicate> <reason>");
  }
  const { data, error } = await client.rpc("review_abuse_report", {
    p_actor_user_id: actor, p_report_id: target, p_status: value, p_resolution_code: resolutionCode, p_reason: reason,
  });
  if (error) throw error;
  console.log(JSON.stringify(data));
  process.exit(0);
}
if (command === "process-deletion") {
  const reason = [value, ...rest].filter(Boolean).join(" ").trim();
  if (!target || reason.length < 3) throw new Error("Usage: process-deletion <job-id> <reason>");
  const prepared = await client.rpc("prepare_account_deletion", { p_actor_user_id: actor, p_job_id: target, p_reason: reason });
  if (prepared.error) throw prepared.error;
  const userId = (prepared.data as { user_id?: string } | null)?.user_id;
  if (!userId) throw new Error("Deletion preparation did not return a user ID.");
  const removed = await client.auth.admin.deleteUser(userId, true);
  if (removed.error) {
    await client.from("account_deletion_jobs").update({ status: "failed", error_code: "auth_soft_delete_failed" }).eq("id", target);
    throw removed.error;
  }
  const completed = await client.rpc("complete_account_deletion", { p_actor_user_id: actor, p_job_id: target, p_reason: reason });
  if (completed.error) throw completed.error;
  console.log(JSON.stringify(completed.data));
  process.exit(0);
}

let action: string;
let parameters: Record<string, unknown>;
let operationTarget = target;
let reason = rest.join(" ").trim();
if (command === "control" && ["new_play", "ai_calls", "invitations"].includes(target) && ["on", "off"].includes(value)) {
  action = "set_feature_control"; parameters = { enabled: value === "on" };
} else if (command === "run-eligibility" && ["on", "off"].includes(value)) {
  action = "set_run_eligibility"; parameters = { eligible: value === "on" };
} else if (command === "content-status" && ["pilot", "published", "retired"].includes(value)) {
  action = "set_content_status"; parameters = { status: value };
} else if (command === "refresh-aggregates") {
  action = "refresh_aggregates"; parameters = {}; operationTarget = "all"; reason = [target, value, ...rest].filter(Boolean).join(" ").trim();
} else {
  throw new Error("Usage: bootstrap | control <key> <on|off> <reason> | run-eligibility <run-id> <on|off> <reason> | content-status <set-id> <pilot|published|retired> <reason> | refresh-aggregates <reason> | retention <reason> | abuse | review-abuse ... | deletions | process-deletion ... | audit | health");
}
if (reason.length < 3) throw new Error("A specific audit reason is required.");
const { data, error } = await client.rpc("perform_admin_operation", {
  p_actor_user_id: actor,
  p_action: action,
  p_target_id: operationTarget,
  p_parameters: parameters,
  p_reason: reason,
});
if (error) throw error;
console.log(JSON.stringify(data));
