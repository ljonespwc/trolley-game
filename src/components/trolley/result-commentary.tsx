"use client";

import { Sparkle } from "@phosphor-icons/react/dist/csr/Sparkle";
import { useEffect, useState } from "react";

import { generateResultCommentaryAction } from "@/app/results/commentary-actions";
import type { ResultCommentary } from "@/lib/ai/result-commentary";

import { useTrolleySound } from "./sound-controller";
import styles from "./trolley.module.css";

export function ResultCommentaryPanel({
  initialCommentary,
  runId,
}: {
  initialCommentary: ResultCommentary | null;
  runId: string;
}) {
  const { playSound } = useTrolleySound();
  const [commentary, setCommentary] = useState(initialCommentary);
  const [state, setState] = useState<"loading" | "ready" | "hidden">(initialCommentary ? "ready" : "loading");

  useEffect(() => {
    if (initialCommentary) return;
    let active = true;
    let attempts = 0;
    let retryTimer: number | undefined;

    const load = async () => {
      if (!active) return;
      try {
        const result = await generateResultCommentaryAction(runId);
        if (!active) return;
        if (result.status === "ready") {
          playSound("ai-commentary-arrival");
          setCommentary(result.commentary);
          setState("ready");
          return;
        }
        if (result.status === "generating" && attempts < 10) {
          attempts += 1;
          retryTimer = window.setTimeout(load, 1_500);
          return;
        }
      } catch {
        // Commentary is an optional payoff; the factual result remains complete.
      }
      if (active) setState("hidden");
    };

    void load();
    return () => {
      active = false;
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
    };
  }, [initialCommentary, playSound, runId]);

  if (state === "hidden") return null;
  if (state === "loading" || !commentary) {
    return (
      <section className={styles.resultCommentaryLoading} role="status" aria-live="polite">
        <span className={styles.resultCommentaryIcon}><Sparkle aria-hidden="true" weight="fill" /></span>
        <div>
          <h2>AI comments on your choices</h2>
          <p>Looking back at the choices you just made.</p>
          <span className={styles.resultCommentaryTrack} aria-hidden="true"><span /></span>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.resultCommentary} aria-labelledby="result-commentary-title">
      <header>
        <span className={styles.resultCommentaryIcon}><Sparkle aria-hidden="true" weight="fill" /></span>
        <div>
          <p>AI comments on your choices</p>
          <h2 id="result-commentary-title">{commentary.headline}</h2>
          <div className={styles.resultCommentaryOpening}>{commentary.opening}</div>
        </div>
      </header>
      <div className={styles.resultCommentaryCallouts}>
        {commentary.callouts.map((callout) => (
          <article key={callout.title}>
            <h3>{callout.title}</h3>
            <p>{callout.commentary}</p>
          </article>
        ))}
      </div>
      <p className={styles.resultCommentaryParting}>{commentary.parting_shot}</p>
    </section>
  );
}
