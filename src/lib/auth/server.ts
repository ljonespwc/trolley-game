import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";

import { getServerEnvironment } from "@/lib/env/config";
import { isSameOrigin } from "@/lib/auth/csrf";

export async function createAuthServerClient() {
  const environment = getServerEnvironment();
  const cookieStore = await cookies();
  return createServerClient(environment.NEXT_PUBLIC_SUPABASE_URL, environment.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (items) => {
        try {
          for (const { name, value, options } of items) cookieStore.set(name, value, options);
        } catch {
          // Server Components cannot write. Server Actions and Route Handlers can.
        }
      },
    },
  });
}

export async function getVerifiedUser() {
  const client = await createAuthServerClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user?.email_confirmed_at) return null;
  const profile = await client.from("profiles").select("deleted_at").eq("user_id", data.user.id).maybeSingle();
  return profile.error || profile.data?.deleted_at ? null : data.user;
}

export async function assertSameOrigin(): Promise<void> {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (!origin || !host) throw new Error("Missing same-origin request evidence.");
  if (!isSameOrigin(origin, host)) throw new Error("Cross-origin mutation rejected.");
}
