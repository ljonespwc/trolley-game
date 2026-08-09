import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

export async function featureEnabled(client: SupabaseClient, key: "new_play" | "ai_calls" | "invitations") {
  const { data, error } = await client.from("feature_controls").select("enabled").eq("key", key).single();
  if (error || !data) return false;
  return data.enabled as boolean;
}
