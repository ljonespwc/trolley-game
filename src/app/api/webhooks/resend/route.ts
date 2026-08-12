import { getServerEnvironment } from "@/lib/env/config";
import { recordResendWebhook, verifyResendWebhook } from "@/lib/email/webhook";

export async function POST(request: Request) {
  const eventId = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signature = request.headers.get("svix-signature");
  if (!eventId || !timestamp || !signature) return new Response("Invalid webhook", { status: 400 });

  const rawBody = await request.text();
  const environment = getServerEnvironment();
  if (!environment.RESEND_WEBHOOK_SECRET) return new Response("Webhook unavailable", { status: 503 });

  let event: ReturnType<typeof verifyResendWebhook>;
  try {
    event = verifyResendWebhook(rawBody, { id: eventId, timestamp, signature }, environment.RESEND_WEBHOOK_SECRET);
  } catch {
    return new Response("Invalid webhook", { status: 400 });
  }

  try {
    await recordResendWebhook(eventId, event);
    return Response.json({ received: true });
  } catch {
    return new Response("Webhook unavailable", { status: 500 });
  }
}
