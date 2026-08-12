"use client";

import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

import styles from "./trolley.module.css";

function PendingStatus({ pending }: { pending: boolean }) {
  return (
    <span
      aria-live="polite"
      className={styles.modeCardPending}
      data-pending={pending}
    >
      {pending ? "Opening…" : ""}
    </span>
  );
}

export function ModeCardLinkStatus() {
  const { pending } = useLinkStatus();
  return <PendingStatus pending={pending} />;
}

export function ModeCardSubmitButton({
  accessibleLabel,
  children,
  className,
}: {
  accessibleLabel: string;
  children: ReactNode;
  className: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      aria-busy={pending}
      aria-label={accessibleLabel}
      className={className}
      disabled={pending}
      type="submit"
    >
      {children}
      <PendingStatus pending={pending} />
    </button>
  );
}
