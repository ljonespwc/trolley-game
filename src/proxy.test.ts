import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({ getClaims: vi.fn() }));

vi.mock("@supabase/ssr", () => ({
  createServerClient: (_url: string, _key: string, options: unknown) => ({
    auth: { getClaims: () => authMocks.getClaims(options) },
  }),
}));

vi.mock("@/lib/env/config", () => ({
  getPublicEnvironment: () => ({
    APP_BASE_URL: "http://127.0.0.1:3000",
    NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-key",
  }),
}));

import { proxy } from "./proxy";

type CookieAdapter = {
  cookies: {
    setAll: (
      items: Array<{ name: string; value: string; options: Record<string, unknown> }>,
      headers: Record<string, string>,
    ) => void;
  };
};

describe("auth session proxy", () => {
  beforeEach(() => authMocks.getClaims.mockReset());

  it("writes a refreshed session cookie before rendering", async () => {
    authMocks.getClaims.mockImplementationOnce(async (options: CookieAdapter) => {
      options.cookies.setAll(
        [{ name: "sb-127-auth-token", value: "fresh", options: { httpOnly: true, path: "/" } }],
        { "Cache-Control": "private, no-store" },
      );
      return { data: { claims: { sub: "user-1" } }, error: null };
    });
    const request = new NextRequest("http://127.0.0.1:3000/results", {
      headers: { cookie: "sb-127-auth-token=stale" },
    });

    const response = await proxy(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("sb-127-auth-token=fresh");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("clears a rejected session and preserves the requested destination", async () => {
    authMocks.getClaims.mockResolvedValueOnce({
      data: { claims: null },
      error: { code: "refresh_token_already_used", message: "Invalid Refresh Token: Already Used" },
    });
    const request = new NextRequest("http://127.0.0.1:3000/circles?mode=all", {
      headers: { cookie: "sb-127-auth-token=stale" },
    });

    const response = await proxy(request);

    expect(response.status).toBe(307);
    const location = new URL(response.headers.get("location") ?? "http://invalid.test");
    expect(`${location.pathname}${location.search}`).toBe("/sign-in?reason=session-expired&next=%2Fcircles%3Fmode%3Dall");
    expect(response.headers.get("set-cookie")).toContain("sb-127-auth-token=; Path=/; Max-Age=0");
  });

  it("recovers a known returning player when the Supabase session cookie is missing", async () => {
    authMocks.getClaims.mockResolvedValueOnce({ data: { claims: null }, error: null });
    const request = new NextRequest("http://127.0.0.1:3000/results", {
      headers: { cookie: "trolley_returning_player=1" },
    });

    const response = await proxy(request);

    expect(response.status).toBe(307);
    const location = new URL(response.headers.get("location") ?? "http://invalid.test");
    expect(`${location.pathname}${location.search}`).toBe("/sign-in?reason=session-expired&next=%2Fresults");
  });

  it("allows the returning-player recovery page to render without redirecting again", async () => {
    authMocks.getClaims.mockResolvedValueOnce({ data: { claims: null }, error: null });
    const request = new NextRequest("http://127.0.0.1:3000/sign-in?reason=session-expired&next=/account", {
      headers: { cookie: "trolley_returning_player=1" },
    });

    const response = await proxy(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });
});
