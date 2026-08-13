"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { submitWarmupAction } from "@/app/play/actions";
import type { SemanticOption, WarmupQuestion } from "@/content/types";

import { Progress } from "./progress";
import {
  AI_LOCK_COMPLETION_HOLD_MS,
  AI_LOCK_MINIMUM_MS,
  AI_LOCK_UNAVAILABLE_HOLD_MS,
  AiPredictionLockOverlay,
  type AiPredictionLockState,
} from "./ai-prediction-lock-overlay";
import { useTrolleySound } from "./sound-controller";
import { refreshRouteFromTop, resetRouteScroll } from "./refresh-route-from-top";
import { preparePredictionCheckpointUntilTerminal } from "./prepare-prediction-checkpoint";
import styles from "./trolley.module.css";

export function WarmupFlow({
  current,
  modeTitle,
  optionOrder,
  question,
  runId,
  total,
}: {
  current: number;
  modeTitle: string;
  optionOrder: readonly [SemanticOption, SemanticOption];
  question: WarmupQuestion;
  runId: string;
  total: 4 | 6;
}) {
  const router = useRouter();
  const { playSound } = useTrolleySound();
  const [pending, startTransition] = useTransition();
  const [acknowledged, setAcknowledged] = useState<SemanticOption | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiLockState, setAiLockState] = useState<AiPredictionLockState | null>(null);

  function answer(semanticOption: SemanticOption) {
    playSound("warmup-answer");
    setError(null);
    setAcknowledged(semanticOption);
    const isFinalWarmup = current === total;
    const minimumLockingTime = isFinalWarmup ? wait(AI_LOCK_MINIMUM_MS) : null;
    if (isFinalWarmup) setAiLockState("locking");
    startTransition(async () => {
      const result = await submitWarmupAction({
        runId,
        questionId: question.id,
        questionVersion: question.version,
        semanticOption,
        idempotencyKey: crypto.randomUUID(),
      });
      if (!result.ok) {
        setAcknowledged(null);
        setAiLockState(null);
        setError(result.code === "SESSION_EXPIRED" ? "This guest session expired. Start again." : "That answer was not saved. Try again.");
        return;
      }
      if (result.completed && minimumLockingTime) {
        const checkpointResult = await preparePredictionCheckpointUntilTerminal(runId, "A");
        await minimumLockingTime;
        if (!checkpointResult.ok && checkpointResult.code === "SESSION_EXPIRED") {
          setAiLockState(null);
          setError("This guest session expired. Start again.");
          return;
        }
        const nextState = checkpointResult.ok && checkpointResult.status === "succeeded" ? "locked" : "unavailable";
        setAiLockState(nextState);
        await wait(nextState === "locked" ? AI_LOCK_COMPLETION_HOLD_MS : AI_LOCK_UNAVAILABLE_HOLD_MS);
        refreshRouteFromTop(() => router.refresh());
      } else {
        resetRouteScroll();
      }
    });
  }

  return (
    <section className={styles.playStage} aria-labelledby="warmup-question">
      <Progress completed={current - 1} current={current} kind="Warm-up" modeTitle={modeTitle} total={total} />
      <div className={styles.warmupIntro}>
        <p className={styles.eyebrow}>{total === 6 ? "Six" : "Four"} clues for the AI</p>
        <h1 id="warmup-question">{question.prompt}</h1>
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
      {error ? <p className={styles.previewNote} aria-live="polite">{error}</p> : null}
      {aiLockState ? <AiPredictionLockOverlay checkpoint="A" state={aiLockState} /> : null}
    </section>
  );
}

function wait(durationMs: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, durationMs));
}
