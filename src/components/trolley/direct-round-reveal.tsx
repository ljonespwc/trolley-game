"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { acknowledgeDirectRevealAction } from "@/app/play/actions";
import type { DilemmaDefinition, SemanticOption } from "@/content/types";

import { Progress } from "./progress";
import { ScenarioHeader } from "./scenario-header";
import styles from "./trolley.module.css";

export function DirectRoundReveal({
  current, dilemma, chosenOption, aiPrediction, aiConfidence, aiCorrect, oddsFact,
  presentationId,
}: {
  current: number;
  dilemma: DilemmaDefinition;
  chosenOption: SemanticOption;
  aiPrediction: SemanticOption | null;
  aiConfidence: "low" | "medium" | "high" | null;
  aiCorrect: boolean | null;
  oddsFact: "played_the_odds" | "against_crowd_right" | null;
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
      <article className={styles.directReveal}>
        <div className={styles.directRevealHero}>
          <header className={styles.directRevealChoice}>
            <h1 aria-label={`You chose ${dilemma.options[chosenOption].shortLabel}.`} id="reveal-title">
              <span className={styles.directRevealPrefix}>You chose</span>
              <span className={styles.directRevealAnswer}>{dilemma.options[chosenOption].shortLabel}</span>
            </h1>
            <p className={styles.directRevealOutcome}>{dilemma.options[chosenOption].fullLabel}</p>
          </header>

          <div className={styles.directRevealMedia}>
            {/* Reveal art deliberately shares the scenario screen's single dilemma.asset source. */}
            <ScenarioHeader asset={dilemma.asset} />
          </div>
        </div>

        <div className={styles.directRevealLower}>
          <section className={styles.directRevealPrediction} aria-labelledby="ai-prediction-title">
            <p className={styles.directRevealPredictionLabel}>AI prediction</p>
            {aiPrediction && aiConfidence ? (
              <>
                <h2 id="ai-prediction-title">{dilemma.options[aiPrediction].shortLabel}</h2>
                <div className={styles.directRevealPredictionFacts}>
                  <span>The AI was {aiConfidence} confidence.</span>
                  <strong>{aiCorrect ? "The AI was right." : "The AI was wrong."}</strong>
                </div>
                {oddsFact === "played_the_odds" && <p>The AI played the odds.</p>}
                {oddsFact === "against_crowd_right" && <p>The AI went against the crowd—and got you right.</p>}
              </>
            ) : (
              <>
                <h2 id="ai-prediction-title">Prediction unavailable</h2>
                <p>The AI couldn’t lock a prediction for this round.</p>
                <p>This question is excluded from the accuracy score.</p>
              </>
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
    </section>
  );
}
