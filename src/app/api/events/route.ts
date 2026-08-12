import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { consumeRateLimit, hashRateLimitSubject } from "@/lib/security/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

const ANALYTICS_EVENT_LIMIT = 120;
const ANALYTICS_EVENT_WINDOW_SECONDS = 10 * 60;

const eventSchema = z.object({
  eventName: z.enum([
    "landing_viewed", "result_tab_viewed", "other_mode_offered", "other_mode_started",
  ]),
  setSlug: z.string().max(64).optional(),
  properties: z.record(z.string().max(40), z.union([z.string().max(80), z.number().finite(), z.boolean()])).default({}),
}).strict();

const allowedProperties: Record<z.infer<typeof eventSchema>["eventName"], readonly string[]> = {
  landing_viewed: ["source_category", "device_class"],
  result_tab_viewed: ["tab"],
  other_mode_offered: ["completed_mode", "destination_mode", "prior_completion_state"],
  other_mode_started: ["completed_mode", "destination_mode", "prior_completion_state"],
};

function category(request: NextRequest) {
  const referrer = request.headers.get("referer");
  if (!referrer) return "direct";
  try { return new URL(referrer).origin === request.nextUrl.origin ? "internal" : "external"; } catch { return "unknown"; }
}

export async function POST(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") && !["same-origin", "same-site"].includes(request.headers.get("sec-fetch-site")!)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  const parsed = eventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  const set = parsed.data.setSlug ? CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === parsed.data.setSlug) : undefined;
  if (parsed.data.setSlug && !set) return NextResponse.json({ ok: false }, { status: 400 });
  const allowed = new Set(allowedProperties[parsed.data.eventName]);
  const properties = Object.fromEntries(Object.entries(parsed.data.properties).filter(([key]) => allowed.has(key)));
  if (parsed.data.eventName === "landing_viewed") {
    properties.source_category = category(request);
    properties.device_class = /Mobile|Android|iPhone/i.test(request.headers.get("user-agent") ?? "") ? "mobile" : "desktop";
  }
  const anonymousId = request.cookies.get("trolley_analytics_id")?.value;
  const sessionId = z.uuid().safeParse(anonymousId).success ? anonymousId! : randomUUID();
  const service = createServiceClient();
  const forwardedAddress = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const userAgent = request.headers.get("user-agent")?.slice(0, 160) ?? "unknown";
  const rateSubject = hashRateLimitSubject(`${forwardedAddress}:${userAgent}`);
  try {
    await consumeRateLimit(
      "analytics_event",
      rateSubject,
      ANALYTICS_EVENT_LIMIT,
      ANALYTICS_EVENT_WINDOW_SECONDS,
      service,
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 429 });
  }
  const { error } = await service.from("analytics_events").insert({
    event_name: parsed.data.eventName,
    pseudonymous_session_id: sessionId,
    question_set_id: set ? QUESTION_SET_DATABASE_IDS[set.mode] : null,
    mode: set?.mode ?? null,
    question_set_version: set?.version ?? null,
    properties,
  });
  if (error) return NextResponse.json({ ok: false }, { status: 400 });
  const response = NextResponse.json({ ok: true });
  if (sessionId !== anonymousId) response.cookies.set("trolley_analytics_id", sessionId, {
    httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
