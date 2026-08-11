import "server-only";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getServerEnvironment } from "@/lib/env/config";
import { createServiceClient } from "@/lib/supabase/service";

type RateAction = "guest_create" | "auth_request" | "auth_confirm" | "invite_preview" | "invite_accept" | "answer_write" | "ai_checkpoint" | "support_request" | "result_commentary";

function subjectHash(subject: string) {
  return createHmac("sha256", getServerEnvironment().SUPABASE_SERVICE_ROLE_KEY).update(subject.normalize("NFKC")).digest("hex");
}

export async function requestFingerprint() {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const agent = requestHeaders.get("user-agent")?.slice(0, 160) ?? "unknown";
  return subjectHash(`${forwarded}:${agent}`);
}

export async function consumeRateLimit(action: RateAction, subject: string, limit: number, windowSeconds: number, client: SupabaseClient = createServiceClient()) {
  const hash = /^[0-9a-f]{64}$/.test(subject) ? subject : subjectHash(subject);
  const { error } = await client.rpc("consume_rate_limit", {
    p_action: action,
    p_subject_hash: hash,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw new Error(error.code === "54000" ? "RATE_LIMITED" : "RATE_LIMIT_UNAVAILABLE");
}
