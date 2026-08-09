import { getVerifiedUser } from "@/lib/auth/server";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export async function GET() {
  const user = await getVerifiedUser();
  if (!user) return Response.json({ error: "authentication_required" }, { status: 401 });
  const service = createServiceClient();
  const [profile, runs, answers, predictions, memberships, invitations, friendPredictions, consents, reports, deletionJobs] = await Promise.all([
    requireData<{ display_name: string; age_16_confirmed_at: string | null; transactional_result_emails: boolean; created_at: string }>(service.from("profiles").select("display_name,age_16_confirmed_at,transactional_result_emails,created_at")
      .eq("user_id", user.id).single()),
    requireData(service.from("play_runs").select("id,question_set_id,status,current_position,created_at,completed_at,aggregate_eligible")
      .eq("user_id", user.id)),
    requireData(service.from("self_responses").select("play_run_id,dilemma_id,dilemma_version,final_option,locked_at,aggregate_eligible")
      .eq("user_id", user.id)),
    requireData(service.from("ai_predictions").select("play_run_id,dilemma_id,dilemma_version,checkpoint,predicted_option,confidence,reason_codes,model_id,prompt_version,sealed_at,eligible,failure_code")
      .eq("subject_user_id", user.id)),
    requireData(service.from("circle_memberships").select("circle_id,role,status,named_sharing_consent,consent_version,consented_at,joined_at,left_at")
      .eq("user_id", user.id)),
    requireData(service.from("invitations").select("id,circle_id,channel,state,recipient_label,relationship_label,accepted_user_id,expires_at,sent_at,claimed_at,started_at,completed_at,declined_at,revoked_at,created_at")
      .or(`subject_user_id.eq.${user.id},accepted_user_id.eq.${user.id}`)),
    requireData(service.from("friend_predictions").select("circle_id,invitation_id,subject_user_id,predictor_user_id,dilemma_id,dilemma_version,predicted_option,selection_change_count,locked_at")
      .or(`subject_user_id.eq.${user.id},predictor_user_id.eq.${user.id}`)),
    requireData(service.from("consent_events").select("scope,circle_id,invitation_id,value,policy_version,created_at").eq("user_id", user.id)),
    requireData(service.from("abuse_reports").select("id,invitation_id,reported_user_id,category,block_requested,status,created_at,reviewed_at,resolution_code").eq("reporter_user_id", user.id)),
    requireData(service.from("account_deletion_jobs").select("id,requested_at,status,completed_at,error_code").eq("user_id", user.id)),
  ]);
  return Response.json({
    exportedAt: new Date().toISOString(),
    account: { email: user.email, ...profile },
    runs, answers, predictions, memberships, invitations, friendPredictions, consents, reports, deletionJobs,
  }, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": "attachment; filename=trolley-account-export.json",
      "Referrer-Policy": "no-referrer",
    },
  });
}
