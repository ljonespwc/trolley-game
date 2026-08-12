import "server-only";

import { Resend, type WebhookEventPayload } from "resend";

import { createServiceClient } from "@/lib/supabase/service";

const supportedEmailEvents = new Set([
  "email.sent",
  "email.delivered",
  "email.delivery_delayed",
  "email.failed",
  "email.bounced",
  "email.complained",
  "email.suppressed",
]);

export function verifyResendWebhook(
  payload: string,
  headers: { id: string; timestamp: string; signature: string },
  webhookSecret: string,
): WebhookEventPayload {
  return new Resend("re_webhook_verification_only").webhooks.verify({ payload, headers, webhookSecret });
}

export async function recordResendWebhook(eventId: string, event: WebhookEventPayload) {
  if (!supportedEmailEvents.has(event.type) || !("email_id" in event.data)) return { handled: false, applied: false };
  const client = createServiceClient();
  const result = await client.rpc("record_email_webhook_event", {
    p_provider_event_id: eventId,
    p_provider_message_id: event.data.email_id,
    p_event_type: event.type,
    p_occurred_at: event.created_at,
  });
  if (result.error) throw new Error(result.error.message);
  return { handled: true, applied: Boolean(result.data) };
}
