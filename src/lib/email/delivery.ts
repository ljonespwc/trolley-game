import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { hashEmail } from "@/lib/invitations/secret";
import { requireData } from "@/lib/supabase/service";

import { createEmailProvider, type EmailMessage, type EmailProvider, type EmailSendResult } from "./provider";

type BeginDeliveryRow = {
  email_event_id: string;
  delivery_attempt: number;
  idempotency_key: string;
};

export async function deliverReservedEmail(
  client: SupabaseClient,
  emailEventId: string,
  message: Omit<EmailMessage, "idempotencyKey">,
  provider: EmailProvider = createEmailProvider(),
) {
  const recipientEmailHash = hashEmail(message.to);
  const rows = await requireData<BeginDeliveryRow[]>(client.rpc("begin_email_delivery", {
    p_email_event_id: emailEventId,
    p_recipient_email_hash: recipientEmailHash,
  }));
  const reservation = rows[0];
  if (!reservation) return { status: "deduplicated" as const, messageId: null };

  const providerMessage = { ...message, idempotencyKey: reservation.idempotency_key };
  let result: EmailSendResult;
  try {
    result = await provider.send(providerMessage);
  } catch {
    try {
      result = await provider.send(providerMessage);
    } catch {
      result = { status: "failed" as const, messageId: null };
    }
  }
  const status = result.status === "sent" ? "sent" : "failed";
  const completion = await client.rpc("complete_email_delivery", {
    p_email_event_id: emailEventId,
    p_status: status,
    p_provider_message_id: result.messageId,
    p_recipient_email_hash: recipientEmailHash,
  });
  if (completion.error) throw new Error(completion.error.message);
  return { status, messageId: result.messageId };
}
