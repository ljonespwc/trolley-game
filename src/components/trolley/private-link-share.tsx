"use client";

import { CopySimple } from "@phosphor-icons/react/dist/csr/CopySimple";
import { ShareNetwork } from "@phosphor-icons/react/dist/csr/ShareNetwork";
import { useState } from "react";

import { recordInvitationShareAction } from "@/app/invite/actions";

import styles from "./trolley.module.css";

export function PrivateLinkShare({
  compact = false,
  invitationId,
  url,
  text,
}: {
  compact?: boolean;
  invitationId: string;
  url: string;
  text: string;
}) {
  const [status, setStatus] = useState("");
  const linkCopied = status === "Link copied.";
  async function copy() {
    await navigator.clipboard.writeText(url);
    await recordInvitationShareAction(invitationId, "link_copied", navigator.platform);
    setStatus("Link copied.");
  }
  async function share() {
    if (!navigator.share) return copy();
    setStatus("");
    try {
      await navigator.share({
        title: "A private Trolley challenge",
        text: `A private Trolley challenge\n\n${text}\n\n${url}`,
      });
      await recordInvitationShareAction(invitationId, "native_share_completed", navigator.platform);
    } catch (error) {
      // Closing the native share sheet should not turn the page into an error state.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("Sharing didn’t open. Copy the link instead.");
    }
  }
  return <div className={`${styles.circleShare} ${compact ? styles.circleShareCompact : ""}`}>
    <div className={styles.circleShareActions}>
      <button className={styles.circleSharePrimary} onClick={share} type="button"><ShareNetwork aria-hidden="true" size={19} weight="bold" />Share link</button>
      <button onClick={copy} type="button"><CopySimple aria-hidden="true" size={19} weight="bold" />{compact && linkCopied ? "Copied!" : "Copy link"}</button>
    </div>
    {status && <p className={compact && linkCopied ? styles.srOnly : undefined} aria-live="polite" role="status">{status}</p>}
  </div>;
}
