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

export async function setCircleNamedSharingAction(formData: FormData): Promise<never> {
  const user = await actor();
  const circleId = String(formData.get("circleId") ?? "");
  const value = formData.get("namedSharing") === "on";
  const { error } = await createServiceClient().rpc("set_circle_named_sharing", {
    p_circle_id: circleId,
    p_user_id: user.id,
    p_value: value,
    p_policy_version: "circle-named-sharing-v1",
  });
  redirect(`/circle/view/${encodeURIComponent(circleId)}?${error ? "error=consent" : `sharing=${value ? "on" : "off"}`}`);
}

export async function leaveCircleAction(formData: FormData): Promise<never> {
  const user = await actor();
  const circleId = String(formData.get("circleId") ?? "");
  const { error } = await createServiceClient().rpc("leave_circle", { p_circle_id: circleId, p_user_id: user.id });
  redirect(error ? `/circle/view/${encodeURIComponent(circleId)}?error=leave` : "/results?left=1");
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
