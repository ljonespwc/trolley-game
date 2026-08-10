"use client";

import { CopySimple } from "@phosphor-icons/react/dist/csr/CopySimple";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";
import { ShareNetwork } from "@phosphor-icons/react/dist/csr/ShareNetwork";
import { useState } from "react";

import { recordInvitationShareAction } from "@/app/invite/actions";

import styles from "./trolley.module.css";

export function PrivateLinkShare({ invitationId, url, text }: { invitationId: string; url: string; text: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    await navigator.clipboard.writeText(url);
    await recordInvitationShareAction(invitationId, "link_copied", navigator.platform);
    setStatus("Link copied.");
  }
  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: "A private Trolley challenge", text, url });
      await recordInvitationShareAction(invitationId, "native_share_completed", navigator.platform);
      setStatus("Share sheet completed.");
    } catch {
      // Closing the native share sheet should not turn the page into an error state.
    }
  }
  return <div className={styles.circleShare}>
    <div className={styles.circleShareActions}>
      <button className={styles.circleSharePrimary} onClick={share} type="button"><ShareNetwork aria-hidden="true" size={19} weight="bold" />Share link</button>
      <button onClick={copy} type="button"><CopySimple aria-hidden="true" size={19} weight="bold" />Copy link</button>
      <a href={`mailto:?subject=${encodeURIComponent("A private Trolley challenge")}&body=${encodeURIComponent(`${text}\n\n${url}`)}`}><EnvelopeSimple aria-hidden="true" size={19} weight="bold" />Email link</a>
    </div>
    {status && <p aria-live="polite" role="status">{status}</p>}
  </div>;
}
