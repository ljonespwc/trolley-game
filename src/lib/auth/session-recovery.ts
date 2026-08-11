type CookieLike = Readonly<{ name: string }>;

export const RETURNING_PLAYER_COOKIE = "trolley_returning_player";
export const RETURNING_PLAYER_COOKIE_VALUE = "1";
export const RETURNING_PLAYER_TTL_SECONDS = 60 * 60 * 24 * 365;

const REJECTED_SESSION_CODES = new Set([
  "bad_jwt",
  "refresh_token_already_used",
  "refresh_token_not_found",
  "session_expired",
  "session_not_found",
]);

export function supabaseAuthStorageKey(supabaseUrl: string): string {
  return `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;
}

export function isSupabaseAuthCookie(cookieName: string, supabaseUrl: string): boolean {
  const storageKey = supabaseAuthStorageKey(supabaseUrl);
  return cookieName === storageKey || cookieName.startsWith(`${storageKey}.`);
}

export function hasSupabaseAuthCookie(cookies: readonly CookieLike[], supabaseUrl: string): boolean {
  return cookies.some((cookie) => isSupabaseAuthCookie(cookie.name, supabaseUrl));
}

export function hasReturningPlayerMarker(value: string | undefined): boolean {
  return value === RETURNING_PLAYER_COOKIE_VALUE;
}

export function isRejectedSessionError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error && typeof error.code === "string" ? error.code : "";
  if (REJECTED_SESSION_CODES.has(code)) return true;
  const message = "message" in error && typeof error.message === "string" ? error.message.toLowerCase() : "";
  return message.includes("invalid refresh token")
    || message.includes("refresh token not found")
    || message.includes("refresh token already used");
}
