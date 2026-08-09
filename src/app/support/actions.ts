"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { assertSameOrigin, getVerifiedUser } from "@/lib/auth/server";
import { hashInvitationToken } from "@/lib/invitations/secret";
import { createServiceClient } from "@/lib/supabase/service";

const schema = z.object({
  category: z.enum(["unwanted_invitation", "harassment", "impersonation", "privacy", "automation", "other"]),
  token: z.union([z.string().regex(/^[A-Za-z0-9_-]{43}$/), z.literal("")]),
  blockSender: z.union([z.literal("yes"), z.literal("")]),
});

export async function reportAbuseAction(formData: FormData): Promise<never> {
  await assertSameOrigin();
  const parsed = schema.safeParse({
    category: String(formData.get("category") ?? ""),
    token: String(formData.get("token") ?? ""),
    blockSender: formData.get("blockSender") === "yes" ? "yes" : "",
  });
  if (!parsed.success) redirect("/support?error=invalid");
  const user = await getVerifiedUser();
  if (!user && !parsed.data.token) redirect("/sign-in?next=/support");
  const { error } = await createServiceClient().rpc("create_abuse_report", {
    p_reporter_user_id: user?.id ?? null,
    p_invitation_token_hash: parsed.data.token ? hashInvitationToken(parsed.data.token) : null,
    p_category: parsed.data.category,
    p_block_sender: parsed.data.blockSender === "yes",
  });
  redirect(error ? "/support?error=unavailable" : "/support?reported=1");
}
