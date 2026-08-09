"use server";

import { redirect } from "next/navigation";

import { assertSameOrigin, getVerifiedUser } from "@/lib/auth/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function updateResultEmailPreferenceAction(formData: FormData): Promise<never> {
  await assertSameOrigin();
  const user = await getVerifiedUser();
  if (!user) redirect("/sign-in?next=/account");
  const enabled = formData.get("resultEmails") === "on";
  const service = createServiceClient();
  const { error } = await service.from("profiles").update({ transactional_result_emails: enabled }).eq("user_id", user.id);
  if (error) redirect("/account?preference=error");
  await service.from("consent_events").insert({
    user_id: user.id,
    scope: "email_preference",
    value: enabled,
    policy_version: "result-ready-email-v1",
  });
  redirect("/account?preference=saved");
}
