"use client";

import { useState } from "react";

import { recordSurfaceEvent } from "./product-event";

import styles from "./trolley.module.css";

export function HumanityShareButton({ modeTitle, modeSlug, dilemmaId, outcome }: {
  modeTitle: string;
  modeSlug: string;
  dilemmaId?: string;
  outcome?: string;
}) {
  const [status, setStatus] = useState("");
  async function share() {
    recordSurfaceEvent("public_card_shared", modeSlug, { card_scope: dilemmaId ? "dilemma" : "global" });
    const path = dilemmaId ? `/humanity/${modeSlug}/dilemma/${dilemmaId}` : `/humanity/${modeSlug}`;
    const url = new URL(path, window.location.origin).toString();
    const data = { title: `AI vs Humanity · ${modeTitle}`, text: outcome ?? "Can AI predict our choices?", url };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(`${data.text} ${url}`);
        setStatus("Board link copied.");
      }
    } catch {
      setStatus("Sharing was cancelled. Nothing was posted.");
    }
  }
  return (
    <>
      <button className={styles.secondaryAction} onClick={share} type="button">{dilemmaId ? "Share outcome" : "Share this board"}</button>
      <span className={styles.srOnly} aria-live="polite">{status}</span>
    </>
  );
}
