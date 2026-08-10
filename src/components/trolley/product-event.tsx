"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";

type SurfaceEvent =
  | "landing_viewed"
  | "result_tab_viewed"
  | "other_mode_offered"
  | "other_mode_started";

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

export function ProductEventSubmitButton({ children, className, eventName, setSlug, properties = {} }: {
  children: ReactNode;
  className?: string;
  eventName: SurfaceEvent;
  setSlug?: string;
  properties?: Record<string, string | number | boolean>;
}) {
  return <button className={className} onClick={() => recordSurfaceEvent(eventName, setSlug, properties)} type="submit">{children}</button>;
}
