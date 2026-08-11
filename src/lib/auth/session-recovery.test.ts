import { describe, expect, it } from "vitest";

import {
  hasSupabaseAuthCookie,
  hasReturningPlayerMarker,
  isRejectedSessionError,
  isSupabaseAuthCookie,
  supabaseAuthStorageKey,
} from "./session-recovery";

const localSupabase = "http://127.0.0.1:54321";

describe("session recovery detection", () => {
  it("recognizes the local Supabase auth cookie and its chunks", () => {
    expect(supabaseAuthStorageKey(localSupabase)).toBe("sb-127-auth-token");
    expect(isSupabaseAuthCookie("sb-127-auth-token", localSupabase)).toBe(true);
    expect(isSupabaseAuthCookie("sb-127-auth-token.0", localSupabase)).toBe(true);
    expect(isSupabaseAuthCookie("trolley_guest", localSupabase)).toBe(false);
    expect(hasSupabaseAuthCookie([{ name: "trolley_guest" }, { name: "sb-127-auth-token.1" }], localSupabase)).toBe(true);
  });

  it("distinguishes rejected sessions from temporary auth failures", () => {
    expect(isRejectedSessionError({ code: "refresh_token_already_used", message: "Already Used" })).toBe(true);
    expect(isRejectedSessionError({ message: "Invalid Refresh Token: Already Used" })).toBe(true);
    expect(isRejectedSessionError({ code: "request_timeout", message: "network timeout" })).toBe(false);
  });

  it("recognizes only the explicit returning-player marker", () => {
    expect(hasReturningPlayerMarker("1")).toBe(true);
    expect(hasReturningPlayerMarker(undefined)).toBe(false);
    expect(hasReturningPlayerMarker("true")).toBe(false);
  });
});
