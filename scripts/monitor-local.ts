import { createClient } from "@supabase/supabase-js";

const baseUrl = process.env.APP_BASE_URL ?? "http://127.0.0.1:3000";
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Local service environment is required.");
const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const started = performance.now();
const [health, landing, humanity, mail, controls, ai] = await Promise.all([
  fetch(`${baseUrl}/api/health`, { cache: "no-store" }),
  fetch(baseUrl, { cache: "no-store" }),
  fetch(`${baseUrl}/humanity`, { cache: "no-store" }),
  fetch("http://127.0.0.1:54324/api/v1/messages"),
  client.from("feature_controls").select("key,enabled,updated_at"),
  client.from("analytics_ai_health").select("mode,checkpoint,batches,succeeded,average_latency_ms,tokens"),
]);
if (!health.ok || !landing.ok || !humanity.ok || !mail.ok || controls.error || ai.error) throw new Error("Local synthetic monitoring failed.");
console.log(JSON.stringify({
  status: "ok",
  durationMs: Math.round(performance.now() - started),
  surfaces: { health: health.status, landing: landing.status, humanity: humanity.status, mail: mail.status },
  controls: controls.data,
  ai: ai.data,
}, null, 2));
