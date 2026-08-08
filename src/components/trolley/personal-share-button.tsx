"use client";

import { useState } from "react";

import styles from "./trolley.module.css";

export function PersonalShareButton({ aiCorrect, aiEligible, modeTitle }: { aiCorrect: number; aiEligible: number; modeTitle: string }) {
  const [status, setStatus] = useState("");
  const text = aiEligible >= 8
    ? `The AI predicted ${aiCorrect} of my ${aiEligible} ${modeTitle} choices. Can you beat it?`
    : `Who knows my ${modeTitle} choices better than AI does?`;
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: "Trolley challenge", text });
      else {
        await navigator.clipboard.writeText(text);
        setStatus("Challenge text copied.");
      }
    } catch {
      setStatus("Sharing was cancelled. Nothing was posted.");
    }
  }
  return (
    <>
      <button className={styles.secondaryAction} onClick={share} type="button">Share challenge card</button>
      <span className={styles.srOnly} aria-live="polite">{status}</span>
    </>
  );
}
