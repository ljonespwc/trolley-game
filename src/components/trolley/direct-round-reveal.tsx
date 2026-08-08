"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { acknowledgeDirectRevealAction } from "@/app/play/actions";
import type { DilemmaDefinition, SemanticOption } from "@/content/types";

import { Progress } from "./progress";
import styles from "./trolley.module.css";

export function DirectRoundReveal({
  current, dilemma, chosenOption, aiPrediction, aiConfidence, aiCorrect, oddsFact,
  runningAiCorrect, runningAiEligible, presentationId,
}: {
  current: number;
  dilemma: DilemmaDefinition;
  chosenOption: SemanticOption;
  aiPrediction: SemanticOption | null;
  aiConfidence: "low" | "medium" | "high" | null;
  aiCorrect: boolean | null;
  oddsFact: "played_the_odds" | "against_crowd_right" | null;
  runningAiCorrect: number;
  runningAiEligible: number;
  presentationId: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();

  function continuePlay() {
    startTransition(async () => {
      const result = await acknowledgeDirectRevealAction({ presentationId });
      if (!result.ok) {
        setStatus("The next screen did not open. Your locked answer is safe; try again.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <section className={styles.directPlayStage} aria-labelledby="reveal-title">
      <Progress current={current} kind="Question" total={10} />
      <article className={styles.factualResult}>
        <header className={styles.resultHeader}>
          <p className={styles.eyebrow}>Choice locked · {current} of 10</p>
          <h1 id="reveal-title">You chose {dilemma.options[chosenOption].shortLabel}.</h1>
        </header>
        {aiPrediction && aiConfidence ? (
          <div className={styles.unavailableNotice}>
            <strong>The AI was {aiConfidence} confidence: {dilemma.options[aiPrediction].shortLabel}.</strong>
            <span>{aiCorrect ? "The AI was right." : "The AI was wrong."}</span>
            {oddsFact === "played_the_odds" && <span>The AI played the odds.</span>}
            {oddsFact === "against_crowd_right" && <span>The AI went against the crowd—and got you right.</span>}
          </div>
        ) : (
          <div className={styles.unavailableNotice}>
            <strong>The AI couldn’t lock a prediction for this round.</strong>
            <span>This question is excluded from the accuracy score.</span>
          </div>
        )}
        <p className={styles.timingFact}>
          {runningAiEligible > 0
            ? `AI knows ${runningAiCorrect} of your ${runningAiEligible} eligible choices so far.`
            : "No eligible AI predictions so far."}
        </p>
        <button className={styles.lockAction} disabled={pending} onClick={continuePlay} type="button">
          {pending ? "Opening…" : current === 10 ? "See my results" : "Next dilemma"}
        </button>
        <p className={styles.draftStatus} aria-live="polite">{status}</p>
      </article>
    </section>
  );
}
