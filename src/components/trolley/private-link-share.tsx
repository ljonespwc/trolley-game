"use client";

import { useState } from "react";

import { recordInvitationShareAction } from "@/app/invite/actions";

import styles from "./trolley.module.css";

export function PrivateLinkShare({ invitationId, url, text }: { invitationId: string; url: string; text: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    await navigator.clipboard.writeText(url);
    await recordInvitationShareAction(invitationId, "link_copied", navigator.platform);
    setStatus("Private link copied on this device. Delivery is not confirmed.");
  }
  async function share() {
    if (!navigator.share) return copy();
    await navigator.share({ title: "A private Trolley challenge", text, url });
    await recordInvitationShareAction(invitationId, "native_share_completed", navigator.platform);
    setStatus("Share sheet completed on this device. Receipt is not confirmed.");
  }
  return <div className={styles.resultActions}>
    <button className={styles.primaryAction} onClick={share} type="button">Share private challenge</button>
    <button className={styles.secondaryAction} onClick={copy} type="button">Copy private link</button>
    <a className={styles.secondaryAction} href={`mailto:?subject=${encodeURIComponent("A private Trolley challenge")}&body=${encodeURIComponent(`${text}\n\n${url}`)}`}>Send by email</a>
    {status && <p role="status">{status}</p>}
  </div>;
}
