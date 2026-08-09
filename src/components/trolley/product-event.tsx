"use client";

import { useEffect } from "react";
import Link from "next/link";
import type { ReactNode } from "react";

type SurfaceEvent =
  | "landing_viewed"
  | "humanity_board_viewed"
  | "humanity_board_play_clicked"
  | "result_tab_viewed"
  | "other_mode_offered"
  | "other_mode_started"
  | "public_card_shared";

export function recordSurfaceEvent(eventName: SurfaceEvent, setSlug?: string, properties: Record<string, string | number | boolean> = {}) {
  void fetch("/api/events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ eventName, setSlug, properties }),
    credentials: "same-origin",
    keepalive: true,
  });
}

export function ProductEvent({ eventName, setSlug, properties = {} }: {
  eventName: SurfaceEvent;
  setSlug?: string;
  properties?: Record<string, string | number | boolean>;
}) {
  const serialized = JSON.stringify(properties);
  useEffect(() => {
    recordSurfaceEvent(eventName, setSlug, JSON.parse(serialized) as Record<string, string | number | boolean>);
  }, [eventName, setSlug, serialized]);
  return null;
}

export function ProductEventLink({ children, className, eventName, href, setSlug, properties = {} }: {
  children: ReactNode;
  className?: string;
  eventName: SurfaceEvent;
  href: string;
  setSlug?: string;
  properties?: Record<string, string | number | boolean>;
}) {
  return <Link className={className} href={href} onClick={() => recordSurfaceEvent(eventName, setSlug, properties)}>{children}</Link>;
}
