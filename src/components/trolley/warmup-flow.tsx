"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { submitWarmupAction } from "@/app/play/actions";
import type { SemanticOption, WarmupQuestion } from "@/content/types";

import { Progress } from "./progress";
import styles from "./trolley.module.css";

export function WarmupFlow({
  current,
  optionOrder,
  question,
  runId,
}: {
  current: number;
  optionOrder: readonly [SemanticOption, SemanticOption];
  question: WarmupQuestion;
  runId: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [acknowledged, setAcknowledged] = useState<SemanticOption | null>(null);
  const [error, setError] = useState<string | null>(null);

  function answer(semanticOption: SemanticOption) {
    setError(null);
    startTransition(async () => {
      const result = await submitWarmupAction({
        runId,
        questionId: question.id,
        questionVersion: question.version,
        semanticOption,
        idempotencyKey: crypto.randomUUID(),
      });
      if (!result.ok) {
        setError(result.code === "SESSION_EXPIRED" ? "This guest session expired. Start again." : "That answer was not saved. Try again.");
        return;
      }
      setAcknowledged(semanticOption);
      await new Promise((resolve) => window.setTimeout(resolve, 350));
      router.refresh();
    });
  }

  return (
    <section className={styles.playStage} aria-labelledby="warmup-question">
      <Progress current={current} kind="Warm-up" total={4} />
      <div className={styles.warmupIntro}>
        <p className={styles.eyebrow}>Give the AI four clues</p>
        <h1 id="warmup-question">{question.prompt}</h1>
        <p>It will lock its predictions before you choose.</p>
      </div>
      <div className={styles.warmupActionList} aria-label={`Choices for ${question.prompt}`}>
        {optionOrder.map((option) => (
          <button
            aria-pressed={acknowledged === option}
            className={`${styles.choiceCard} ${acknowledged === option ? styles.choiceSelected : ""}`}
            disabled={pending || acknowledged !== null}
            key={option}
            onClick={() => answer(option)}
            type="button"
          >
            <span className={styles.choiceShort}>{question.options[option]}</span>
          </button>
        ))}
      </div>
      <p className={styles.previewNote} aria-live="polite">
        {error ?? (acknowledged ? "Saved." : pending ? "Saving…" : "Choose once. Submitted warm-ups stay locked.")}
      </p>
    </section>
  );
}
