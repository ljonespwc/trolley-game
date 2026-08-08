import { getVerifiedUser } from "@/lib/auth/server";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export async function GET() {
  const user = await getVerifiedUser();
  if (!user) return Response.json({ error: "authentication_required" }, { status: 401 });
  const service = createServiceClient();
  const [profile, runs, answers] = await Promise.all([
    requireData<{ display_name: string; age_16_confirmed_at: string | null; transactional_result_emails: boolean; created_at: string }>(service.from("profiles").select("display_name,age_16_confirmed_at,transactional_result_emails,created_at")
      .eq("user_id", user.id).single()),
    requireData(service.from("play_runs").select("id,question_set_id,status,current_position,created_at,completed_at,aggregate_eligible")
      .eq("user_id", user.id)),
    requireData(service.from("self_responses").select("play_run_id,dilemma_id,dilemma_version,final_option,locked_at,aggregate_eligible")
      .eq("user_id", user.id)),
  ]);
  return Response.json({ exportedAt: new Date().toISOString(), account: { email: user.email, ...profile }, runs, answers }, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": "attachment; filename=trolley-account-export.json",
      "Referrer-Policy": "no-referrer",
    },
  });
}
