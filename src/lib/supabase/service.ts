import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getServerEnvironment } from "@/lib/env/config";

export function createServiceClient() {
  const environment = getServerEnvironment();
  return createClient(
    environment.NEXT_PUBLIC_SUPABASE_URL,
    environment.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export async function requireData<T>(
  operation: PromiseLike<{ data: T | null; error: { message: string } | null }>,
): Promise<T> {
  const { data, error } = await operation;
  if (error) throw new Error(error.message);
  if (data === null) throw new Error("Database operation returned no data.");
  return data;
}

export async function optionalData<T>(
  operation: PromiseLike<{ data: T | null; error: { message: string } | null }>,
): Promise<T | null> {
  const { data, error } = await operation;
  if (error) throw new Error(error.message);
  return data;
}
