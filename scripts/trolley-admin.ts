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
  throw new Error("Usage: bootstrap | control <key> <on|off> <reason> | run-eligibility <run-id> <on|off> <reason> | content-status <set-id> <pilot|published|retired> <reason> | refresh-aggregates <reason> | audit | health");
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
