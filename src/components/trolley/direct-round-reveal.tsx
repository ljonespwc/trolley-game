"use client";

import { useEffect, useLayoutEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { acknowledgeDirectRevealAction } from "@/app/play/actions";
import type { DilemmaDefinition, SemanticOption } from "@/content/types";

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

export function DirectRoundReveal({
  current, dilemma, chosenOption, aiPrediction, aiConfidence, aiCorrect,
  modeTitle, playerComparison, presentationId, runId,
}: {
  current: number;
  dilemma: DilemmaDefinition;
  chosenOption: SemanticOption;
  aiPrediction: SemanticOption | null;
  aiConfidence: "low" | "medium" | "high" | null;
  aiCorrect: boolean | null;
  modeTitle: string;
  playerComparison: Readonly<{
    optionACount: number;
    optionBCount: number;
    eligibleCount: number;
  }> | null;
  presentationId: string;
  runId: string;
}) {
  const router = useRouter();
  const { playSound, startLoop, stopLoop } = useTrolleySound();
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();
  const [aiLockState, setAiLockState] = useState<AiPredictionLockState | null>(null);
  const optionAPercent = playerComparison
    ? Math.round((playerComparison.optionACount / playerComparison.eligibleCount) * 100)
    : null;
  const chosenPercent = optionAPercent === null
    ? null
    : chosenOption === "A" ? optionAPercent : 100 - optionAPercent;

  useLayoutEffect(() => {
    resetRouteScroll();
  }, []);

  useEffect(() => {
    startLoop("reveal-music");
    return () => stopLoop("reveal-music");
  }, [startLoop, stopLoop]);

  function continuePlay() {
    const isMidpointCheckpoint = current === 5;
    const minimumLockingTime = isMidpointCheckpoint ? wait(AI_LOCK_MINIMUM_MS) : null;
    if (isMidpointCheckpoint) setAiLockState("locking");
    startTransition(async () => {
      const result = await acknowledgeDirectRevealAction({ presentationId });
      if (!result.ok) {
        setAiLockState(null);
        setStatus("The next screen did not open. Your locked answer is safe; try again.");
        return;
      }
      if (current < 10) playSound("next-dilemma");
      if (minimumLockingTime && result.data.checkpointRequired) {
        const checkpointResult = await preparePredictionCheckpointUntilTerminal(runId, "B");
        await minimumLockingTime;
        if (!checkpointResult.ok && checkpointResult.code === "SESSION_EXPIRED") {
          setAiLockState(null);
          setStatus("This guest session expired. Your locked answer is safe; start again.");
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
    <section className={styles.directPlayStage} aria-labelledby="reveal-title">
      <Progress animateMarker completed={current} current={current} kind="Question" modeTitle={modeTitle} total={10} />
      <article className={styles.directReveal}>
        <div className={styles.directRevealHero}>
          <header className={styles.directRevealChoice}>
            <p className={styles.directRevealPrefix}>You chose</p>
            <h1
              aria-label={`You chose ${dilemma.options[chosenOption].shortLabel}.`}
              className={styles.directRevealAnswer}
              id="reveal-title"
            >
              {dilemma.options[chosenOption].shortLabel}
            </h1>
            <p className={styles.directRevealOutcome}>{dilemma.options[chosenOption].fullLabel}</p>
          </header>

          <section
            className={`${styles.directRevealPrediction} ${aiCorrect === true
              ? styles.directRevealPredictionRight
              : aiCorrect === false ? styles.directRevealPredictionWrong : styles.directRevealPredictionUnavailable}`}
            aria-labelledby="ai-prediction-title"
            data-ai-result={aiCorrect === true ? "right" : aiCorrect === false ? "wrong" : "unavailable"}
          >
            <p className={styles.directRevealPredictionLabel}>AI prediction</p>
            {aiPrediction && aiConfidence ? (
              <>
                <h2 id="ai-prediction-title">{dilemma.options[aiPrediction].shortLabel}</h2>
                <div className={styles.directRevealPredictionFacts}>
                  <span>The AI was {aiConfidence} confidence.</span>
                  <strong>{aiCorrect ? "The AI was right." : "The AI was wrong."}</strong>
                </div>
              </>
            ) : (
              <>
                <h2 id="ai-prediction-title">Prediction unavailable</h2>
                <p>The AI couldn’t lock a prediction for this round.</p>
                <p>This question is excluded from the accuracy score.</p>
              </>
            )}
          </section>
        </div>

        <div className={styles.directRevealLower}>
          <section className={styles.directRevealPlayers} aria-labelledby="player-vote-title">
            <p className={styles.directRevealPlayersLabel}>Other players</p>
            {playerComparison && chosenPercent !== null ? (
              <div className={styles.directRevealPlayersResult}>
                <strong id="player-vote-title">{chosenPercent}%</strong>
                <p>
                  chose as you did
                  <span>({new Intl.NumberFormat("en-US").format(playerComparison.eligibleCount)} responses)</span>
                </p>
              </div>
            ) : (
              <div className={styles.directRevealPlayersPending}>
                <strong id="player-vote-title">Not enough answers yet</strong>
                <p>Player comparisons appear after 20 people finish this set.</p>
              </div>
            )}
          </section>

          <div className={styles.directRevealContinue}>
            <button className={styles.directRevealAction} disabled={pending} onClick={continuePlay} type="button">
              {pending ? "Opening…" : current === 10 ? "See my results" : "Next dilemma"}
            </button>
            <p className={status ? styles.directRevealError : styles.srOnly} aria-live="polite">{status}</p>
          </div>
        </div>
      </article>
      {aiLockState ? <AiPredictionLockOverlay checkpoint="B" state={aiLockState} /> : null}
    </section>
  );
}

function wait(durationMs: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, durationMs));
}
