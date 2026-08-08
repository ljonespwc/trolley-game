import type { DilemmaDefinition, SemanticOption } from "@/content/types";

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

export function FactualResult({ answers, modeTitle }: { answers: readonly Answer[]; modeTitle: string }) {
  const validTiming = answers.filter((answer): answer is Answer & { responseMs: number } => answer.responseMs !== null);
  const fastest = validTiming.length >= 8
    ? validTiming.reduce((best, answer) => answer.responseMs < best.responseMs ? answer : best)
    : null;
  const slowest = validTiming.length >= 8
    ? validTiming.reduce((best, answer) => answer.responseMs > best.responseMs ? answer : best)
    : null;

  return (
    <section className={styles.factualResult} aria-labelledby="result-title">
      <header className={styles.resultHeader}>
        <p className={styles.eyebrow}>{modeTitle} · Complete</p>
        <h1 id="result-title">Your ten decisions.</h1>
        <p>This factual trail is saved in this browser for 30 days. Email is not required to view it.</p>
      </header>

      <aside className={styles.unavailableNotice} aria-labelledby="ai-status-title">
        <strong id="ai-status-title">AI prediction unavailable</strong>
        <span>No eligible predictions were created for this run, so there is no accuracy score to show.</span>
      </aside>

      {fastest && slowest && (
        <p className={styles.timingFact}>
          Your shortest recorded decision was <strong>{fastest.dilemma.title}</strong> at {formatDuration(fastest.responseMs)};
          your longest was <strong>{slowest.dilemma.title}</strong> at {formatDuration(slowest.responseMs)}. Timing is descriptive only.
        </p>
      )}

      <ol className={styles.decisionTrail} aria-label={`${modeTitle} decision trail`}>
        {answers.map(({ dilemma, finalOption, responseMs }) => (
          <li key={dilemma.id}>
            <span className={styles.decisionNumber}>{String(dilemma.order).padStart(2, "0")}</span>
            <span className={styles.decisionCopy}>
              <strong>{dilemma.title}</strong>
              <span>You chose {dilemma.options[finalOption].shortLabel}.</span>
            </span>
            <span className={styles.decisionTime}>{responseMs === null ? "Timing unavailable" : formatDuration(responseMs)}</span>
          </li>
        ))}
      </ol>

      <p className={styles.pendingActions}>Cross-device saving, invitations, and notifications remain unavailable until verified sign-in is built.</p>
    </section>
  );
}
