import "server-only";

import { createEmailProvider } from "@/lib/email/provider";
import { hashEmail } from "@/lib/invitations/secret";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export async function sendPairResultReadyEmail(invitationId: string) {
  const client = createServiceClient();
  const reservation = await client.rpc("reserve_result_ready_notification", { p_invitation_id: invitationId });
  if (reservation.error) throw new Error(reservation.error.message);
  const row = (reservation.data as Array<{
    notification_invitation_id: string;
    recipient_user_id: string;
    predictor_user_id: string;
    milestone: number | null;
  }> | null)?.[0];
  if (!row) return { sent: false, deduplicatedOrDisabled: true };

  const [recipient, predictor, invitation] = await Promise.all([
    client.auth.admin.getUserById(row.recipient_user_id),
    requireData<{ display_name: string }>(client.from("profiles").select("display_name").eq("user_id", row.predictor_user_id).single()),
    requireData<{ circles: { question_sets: { title: string; slug: string } | null } | null }>(client.from("invitations")
      .select("circles(question_sets(title,slug))").eq("id", invitationId).single()),
  ]);
  const email = recipient.data.user?.email;
  const set = invitation.circles?.question_sets;
  if (!email || !set) {
    await client.rpc("complete_result_ready_notification", {
      p_invitation_id: invitationId, p_status: "failed", p_provider_message_id: null, p_recipient_email_hash: email ? hashEmail(email) : "unavailable",
    });
    return { sent: false, deduplicatedOrDisabled: false };
  }
  const emailHash = hashEmail(email);
  const suppressed = await client.from("email_suppressions").select("recipient_email_hash").eq("recipient_email_hash", emailHash).maybeSingle();
  if (suppressed.data) {
    await client.rpc("complete_result_ready_notification", {
      p_invitation_id: invitationId, p_status: "suppressed", p_provider_message_id: null, p_recipient_email_hash: emailHash,
    });
    return { sent: false, deduplicatedOrDisabled: false };
  }
  const milestoneLine = row.milestone === 3
    ? "Your Circle’s human model is now ready."
    : row.milestone === 5 ? "Your deeper Circle consensus is now ready." : null;
  try {
    const sent = await createEmailProvider().send({
      to: email,
      subject: `${predictor.display_name} finished your Trolley challenge`,
      text: `${predictor.display_name} finished your private ${set.title} challenge. Your private Friend vs AI result is ready. See who knew your choices better.${milestoneLine ? `\n\n${milestoneLine}` : ""}\n\nOpen your authenticated result: ${process.env.APP_BASE_URL}/pair/${invitationId}\n\nThis message contains no answers, scores, or other Circle members. You can disable Pair-result emails in your Trolley account.`,
    });
    const status = sent.status === "sent" ? "sent" : "failed";
    await client.rpc("complete_result_ready_notification", {
      p_invitation_id: invitationId, p_status: status, p_provider_message_id: sent.messageId, p_recipient_email_hash: emailHash,
    });
    return { sent: status === "sent", deduplicatedOrDisabled: false };
  } catch {
    await client.rpc("complete_result_ready_notification", {
      p_invitation_id: invitationId, p_status: "failed", p_provider_message_id: null, p_recipient_email_hash: emailHash,
    });
    return { sent: false, deduplicatedOrDisabled: false };
  }
}
