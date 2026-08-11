import { createServerClient } from "@supabase/ssr";
import type { CookieOptions } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import { safeNextPath } from "@/lib/auth/attempt";
import {
  hasSupabaseAuthCookie,
  hasReturningPlayerMarker,
  isRejectedSessionError,
  isSupabaseAuthCookie,
  RETURNING_PLAYER_COOKIE,
} from "@/lib/auth/session-recovery";
import { getPublicEnvironment } from "@/lib/env/config";

type PendingCookie = Readonly<{ name: string; value: string; options: CookieOptions }>;

function requestedDestination(request: NextRequest): string {
  if (request.nextUrl.pathname === "/sign-in") return safeNextPath(request.nextUrl.searchParams.get("next"));
  return safeNextPath(`${request.nextUrl.pathname}${request.nextUrl.search}`);
}

function applyAuthWrites(
  response: NextResponse,
  cookies: readonly PendingCookie[],
  headers: Readonly<Record<string, string>>,
): NextResponse {
  for (const cookie of cookies) response.cookies.set(cookie.name, cookie.value, cookie.options);
  for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
  return response;
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const environment = getPublicEnvironment();
  const incomingCookies = request.cookies.getAll();
  const hadAuthCookie = hasSupabaseAuthCookie(incomingCookies, environment.NEXT_PUBLIC_SUPABASE_URL);
  const returningPlayer = hasReturningPlayerMarker(request.cookies.get(RETURNING_PLAYER_COOKIE)?.value);
  let pendingCookies: PendingCookie[] = [];
  let pendingHeaders: Record<string, string> = {};
  let response = NextResponse.next({ request });

  const rebuildResponse = () => {
    response = applyAuthWrites(NextResponse.next({ request }), pendingCookies, pendingHeaders);
  };

  const auth = createServerClient(
    environment.NEXT_PUBLIC_SUPABASE_URL,
    environment.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (items, headers) => {
          for (const item of items) {
            request.cookies.set(item.name, item.value);
            pendingCookies = pendingCookies.filter((cookie) => cookie.name !== item.name);
            pendingCookies.push(item);
          }
          pendingHeaders = { ...pendingHeaders, ...headers };
          rebuildResponse();
        },
      },
    },
  );

  let claimsPresent = false;
  let rejectedSession = false;
  try {
    const { data, error } = await auth.auth.getClaims();
    claimsPresent = Boolean(data?.claims?.sub);
    rejectedSession = hadAuthCookie && !claimsPresent && (error === null || isRejectedSessionError(error));
  } catch (error) {
    rejectedSession = hadAuthCookie && isRejectedSessionError(error);
  }

  const recoveryPage = request.nextUrl.pathname === "/sign-in"
    && request.nextUrl.searchParams.get("reason") === "session-expired";
  const recoveryBypass = request.nextUrl.pathname === "/auth/confirm" || recoveryPage;
  const markerNeedsRecovery = returningPlayer && !hadAuthCookie && !recoveryBypass;
  if ((!rejectedSession && !markerNeedsRecovery) || request.nextUrl.pathname === "/auth/confirm") return response;

  for (const cookie of incomingCookies) {
    if (!isSupabaseAuthCookie(cookie.name, environment.NEXT_PUBLIC_SUPABASE_URL)) continue;
    pendingCookies = pendingCookies.filter((pending) => pending.name !== cookie.name);
    pendingCookies.push({ name: cookie.name, value: "", options: { path: "/", maxAge: 0 } });
  }

  const recoveryUrl = request.nextUrl.clone();
  recoveryUrl.pathname = "/sign-in";
  recoveryUrl.search = "";
  recoveryUrl.searchParams.set("reason", "session-expired");
  recoveryUrl.searchParams.set("next", requestedDestination(request));
  return applyAuthWrites(NextResponse.redirect(recoveryUrl), pendingCookies, pendingHeaders);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|woff|woff2)$).*)",
  ],
};
