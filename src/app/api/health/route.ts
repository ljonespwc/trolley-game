import { createServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = performance.now();
  const { error } = await createServiceClient().from("feature_controls").select("key").limit(1);
  return Response.json({ status: error ? "unavailable" : "ok", database: error ? "unavailable" : "ok" }, {
    status: error ? 503 : 200,
    headers: {
      "Cache-Control": "no-store",
      "Server-Timing": `health;dur=${Math.round(performance.now() - started)}`,
    },
  });
}
