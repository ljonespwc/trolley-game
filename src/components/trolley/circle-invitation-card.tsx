"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

export function CircleInvitationCard({
  children,
  className,
  clearCreatedHref,
  justCreated = false,
}: {
  children: ReactNode;
  className: string;
  clearCreatedHref: string;
  justCreated?: boolean;
}) {
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!justCreated) return;

    window.history.replaceState(window.history.state, "", clearCreatedHref);
    const frame = window.requestAnimationFrame(() => {
      const card = cardRef.current;
      if (!card) return;
      card.focus({ preventScroll: true });
      card.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "center",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [clearCreatedHref, justCreated]);

  return (
    <article
      className={className}
      data-created-invitation={justCreated ? "true" : undefined}
      ref={cardRef}
      tabIndex={justCreated ? -1 : undefined}
    >
      {children}
    </article>
  );
}
