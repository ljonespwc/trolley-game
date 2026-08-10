"use server";

import { redirect } from "next/navigation";

import { assertSameOrigin, getVerifiedUser } from "@/lib/auth/server";
import { createServiceClient } from "@/lib/supabase/service";

async function actor() {
  await assertSameOrigin();
  const user = await getVerifiedUser();
  if (!user) redirect("/sign-in");
  return user;
}

export async function removeCircleMemberAction(formData: FormData): Promise<never> {
  const user = await actor();
  const circleId = String(formData.get("circleId") ?? "");
  const memberUserId = String(formData.get("memberUserId") ?? "");
  const setSlug = String(formData.get("setSlug") ?? "");
  const { error } = await createServiceClient().rpc("remove_circle_member", {
    p_circle_id: circleId,
    p_owner_user_id: user.id,
    p_member_user_id: memberUserId,
  });
  redirect(`/circle/${encodeURIComponent(setSlug)}?${error ? "error=remove" : "removed=1"}`);
}
