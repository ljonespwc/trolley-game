"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { assertSameOrigin, getVerifiedUser } from "@/lib/auth/server";
import { createEmailProvider } from "@/lib/email/provider";
import { buildSupportEmail, parseSupportRequest } from "@/lib/email/support-request";
import { getServerEnvironment } from "@/lib/env/config";
import { consumeRateLimit, requestFingerprint } from "@/lib/security/rate-limit";

export async function sendSupportRequestAction(formData: FormData): Promise<never> {
  await assertSameOrigin();
  const idempotencyKey = z.uuid().safeParse(formData.get("idempotencyKey"));
  if (!idempotencyKey.success) redirect("/support?error=invalid");
  let request;
  try {
    request = parseSupportRequest({
      reason: String(formData.get("reason") ?? ""),
      details: String(formData.get("details") ?? ""),
    });
  } catch {
    redirect("/support?error=invalid");
  }

  try {
    await consumeRateLimit("support_request", await requestFingerprint(), 5, 60 * 60);
  } catch (error) {
    redirect(error instanceof Error && error.message === "RATE_LIMITED" ? "/support?error=rate" : "/support?error=unavailable");
  }

  const [user, environment] = await Promise.all([getVerifiedUser(), Promise.resolve(getServerEnvironment())]);
  const message = buildSupportEmail({
    request,
    reporterEmail: user?.email ?? null,
    submittedAt: new Date(),
  });

  try {
    const result = await createEmailProvider(environment).send({
      to: environment.SUPPORT_EMAIL,
      idempotencyKey: `support/${idempotencyKey.data}`,
      ...message,
    });
    if (result.status !== "sent") redirect("/support?error=unavailable");
  } catch {
    redirect("/support?error=unavailable");
  }

  redirect("/support?sent=1");
}
