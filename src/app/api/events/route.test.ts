import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  consumeRateLimit: vi.fn(),
  insert: vi.fn(),
}));

vi.mock("@/lib/security/rate-limit", () => ({
  consumeRateLimit: mocks.consumeRateLimit,
  hashRateLimitSubject: () => "a".repeat(64),
}));

vi.mock("@/lib/supabase/service", () => ({
  createServiceClient: () => ({
    from: (table: string) => {
      if (table !== "analytics_events") throw new Error(`Unexpected table: ${table}`);
      return { insert: mocks.insert };
    },
  }),
}));

import { POST } from "./route";

function eventRequest(properties: Record<string, string | number | boolean> = {}) {
  return new NextRequest("http://localhost:3000/api/events", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "sec-fetch-site": "same-origin",
      "user-agent": "Phase 5 analytics test",
      "x-forwarded-for": "192.0.2.1",
    },
    body: JSON.stringify({ eventName: "result_tab_viewed", properties }),
  });
}

describe("public product analytics", () => {
  beforeEach(() => {
    mocks.consumeRateLimit.mockReset().mockResolvedValue(undefined);
    mocks.insert.mockReset().mockResolvedValue({ error: null });
  });

  it("throttles before the service-role insert and keeps only allowlisted properties", async () => {
    const response = await POST(eventRequest({ tab: "personal", private_value: "drop me" }));

    expect(response.status).toBe(200);
    expect(mocks.consumeRateLimit).toHaveBeenCalledWith(
      "analytics_event",
      "a".repeat(64),
      120,
      600,
      expect.anything(),
    );
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ properties: { tab: "personal" } }));
    expect(mocks.consumeRateLimit.mock.invocationCallOrder[0]).toBeLessThan(mocks.insert.mock.invocationCallOrder[0]!);
  });

  it("rejects excessive requests without creating more analytics rows", async () => {
    mocks.consumeRateLimit
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
      .mockRejectedValue(new Error("RATE_LIMITED"));

    const responses = await Promise.all([
      POST(eventRequest()),
      POST(eventRequest()),
      POST(eventRequest()),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([200, 200, 429]);
    expect(mocks.insert).toHaveBeenCalledTimes(2);
  });

  it("rejects invalid payloads before rate-limit or database work", async () => {
    const response = await POST(new NextRequest("http://localhost:3000/api/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ eventName: "not_allowed", properties: {} }),
    }));

    expect(response.status).toBe(400);
    expect(mocks.consumeRateLimit).not.toHaveBeenCalled();
    expect(mocks.insert).not.toHaveBeenCalled();
  });
});
