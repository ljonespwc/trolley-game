import type { DilemmaDefinition, SemanticOption } from "@/content/types";
import { buildLiteralPersonalObservations } from "@/lib/scoring/observations";
import type { PersonalScoreSummary } from "@/lib/scoring/personal";

import styles from "./trolley.module.css";

type Answer = Readonly<{
  dilemma: DilemmaDefinition;
  finalOption: SemanticOption;
  responseMs: number | null;
}>;

function formatDuration(milliseconds: number) {
  const seconds = Math.round(milliseconds / 100) / 10;
  return `${seconds.toFixed(seconds % 1 === 0 ? 0 : 1)} seconds`;
}

export function FactualResult({ answers, modeTitle, score }: { answers: readonly Answer[]; modeTitle: string; score: PersonalScoreSummary }) {
  const validTiming = answers.filter((answer): answer is Answer & { responseMs: number } => answer.responseMs !== null);
  const fastest = validTiming.length >= 8
    ? validTiming.reduce((best, answer) => answer.responseMs < best.responseMs ? answer : best)
    : null;
  const slowest = validTiming.length >= 8
    ? validTiming.reduce((best, answer) => answer.responseMs > best.responseMs ? answer : best)
    : null;
  const scoreByDilemma = new Map(score.components.map((component) => [component.dilemmaId, component]));
  const observations = buildLiteralPersonalObservations(
    answers.map((answer) => answer.dilemma),
    new Map(answers.map((answer) => [answer.dilemma.id, answer.finalOption])),
  );

  return (
    <section className={styles.factualResult} aria-labelledby="result-title">
      <header className={styles.resultHeader}>
        <p className={styles.eyebrow}>{modeTitle} · Complete</p>
        <h1 id="result-title">Your ten decisions.</h1>
        <p>This factual trail is saved in this browser for 30 days. Email is not required to view it.</p>
      </header>

      {score.aiEligible === 0 ? (
        <aside className={styles.unavailableNotice} aria-labelledby="ai-status-title">
          <strong id="ai-status-title">AI prediction unavailable</strong>
          <span>No eligible predictions were created for this run, so there is no accuracy score to show.</span>
        </aside>
      ) : (
        <aside className={styles.unavailableNotice} aria-labelledby="ai-status-title">
          <strong id="ai-status-title">The AI predicted {score.aiCorrect} of {score.aiEligible} choices</strong>
          <span>Surprise-weighted total: {score.weightedAiScore.toFixed(2)}. Confidence is descriptive, not a probability or a psychological reading.</span>
          {score.fixtureComponentCount > 0 && (
            <span>Local scoring fixture: these synthetic rates test the scoring system and are not pilot or population evidence.</span>
          )}
        </aside>
      )}

      {fastest && slowest && (
        <p className={styles.timingFact}>
          Your shortest recorded decision was <strong>{fastest.dilemma.title}</strong> at {formatDuration(fastest.responseMs)};
          your longest was <strong>{slowest.dilemma.title}</strong> at {formatDuration(slowest.responseMs)}. Timing is descriptive only.
        </p>
      )}

      <ol className={styles.decisionTrail} aria-label={`${modeTitle} decision trail`}>
        {answers.map(({ dilemma, finalOption, responseMs }) => {
          const component = scoreByDilemma.get(dilemma.id);
          const oddsFact = component?.aiPrediction && component.aiFollowedMajority
            ? "The AI played the odds."
            : component?.aiPrediction && component.aiCorrect && component.aiFollowedMajority === false
              ? "The AI went against the crowd—and got you right."
              : null;
          return (
          <li key={dilemma.id}>
            <span className={styles.decisionNumber}>{String(dilemma.order).padStart(2, "0")}</span>
            <span className={styles.decisionCopy}>
              <strong>{dilemma.title}</strong>
              <span>You chose {dilemma.options[finalOption].shortLabel}.</span>
              {oddsFact && <span>{oddsFact}</span>}
            </span>
            <span className={styles.decisionTime}>{responseMs === null ? "Timing unavailable" : formatDuration(responseMs)}</span>
          </li>
          );
        })}
      </ol>

      <section aria-labelledby="observations-title">
        <h2 id="observations-title">A few things you chose</h2>
        <ul className={styles.decisionTrail}>
          {observations.map((observation) => (
            <li key={observation.ruleId}>
              <span className={styles.decisionCopy}>
                <strong>{observation.text}</strong>
                <details>
                  <summary>{observation.evidenceLabel}</summary>
                  {observation.evidence.map((item) => <span key={item.dilemmaId}>{item.question}: {item.answer}</span>)}
                </details>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className={styles.pendingActions}>Cross-device saving, invitations, and notifications remain unavailable until verified sign-in is built.</p>
    </section>
  );
}
