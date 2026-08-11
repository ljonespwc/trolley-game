"use client";

import { LockKey } from "@phosphor-icons/react/dist/csr/LockKey";
import { LockKeyOpen } from "@phosphor-icons/react/dist/csr/LockKeyOpen";
import { useEffect } from "react";

import type { PredictionCheckpoint } from "@/lib/ai/predictions";

import { useTrolleySound } from "./sound-controller";
import styles from "./trolley.module.css";

export const AI_LOCK_MINIMUM_MS = 5_300;
export const AI_LOCK_COMPLETION_HOLD_MS = 300;
export const AI_LOCK_UNAVAILABLE_HOLD_MS = 900;

export type AiPredictionLockState = "locking" | "locked" | "unavailable";

export function AiPredictionLockOverlay({
  checkpoint,
  state,
}: {
  checkpoint: PredictionCheckpoint;
  state: AiPredictionLockState;
}) {
  const { startLoop, stopLoop } = useTrolleySound();
  const range = checkpoint === "A" ? "Questions 1–5" : "Questions 6–10";
  const heading = state === "locking"
    ? "AI is locking in its predictions"
    : state === "locked" ? "Predictions locked" : "AI predictions unavailable";
  const detail = state === "unavailable"
    ? "The game will continue without AI scoring for these five questions."
    : checkpoint === "A"
      ? "Sealing its first five answers before your first dilemma."
      : "Using your first five decisions to seal its final answers.";

  useEffect(() => {
    if (state === "locking") startLoop("ai-checkpoint");
    else stopLoop("ai-checkpoint");
    return () => stopLoop("ai-checkpoint");
  }, [startLoop, state, stopLoop]);

  return (
    <div className={styles.aiLockBackdrop} data-state={state} role="status" aria-live="polite">
      <section className={styles.aiLockPanel} aria-label={`${heading}. ${range}.`}>
        <div className={styles.aiLockIcon} aria-hidden="true">
          {state === "locking" ? <LockKeyOpen weight="fill" /> : <LockKey weight="fill" />}
        </div>
        <div className={styles.aiLockCopy}>
          <div className={styles.aiLockHeadingRow}>
            <h2>{heading}</h2>
            <span>{range}</span>
          </div>
          <p>{detail}</p>
          <div className={styles.aiLockTrack} aria-hidden="true">
            <span className={styles.aiLockFill} />
          </div>
        </div>
      </section>
    </div>
  );
}
