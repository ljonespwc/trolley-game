import styles from "./trolley.module.css";

export const SCENARIO_ENTRANCE_VARIANT = "split-stage" as const;
export const SCENARIO_ENTRANCE_DURATION_MS = 1_875;

function scenarioNumber(questionNumber: number) {
  return String(questionNumber).padStart(2, "0");
}

export function ScenarioEntrance({ questionNumber }: { questionNumber: number }) {
  return (
    <div
      aria-hidden="true"
      className={`${styles.scenarioEntrance} ${styles.scenarioEntranceSplit}`}
      data-entrance-variant={SCENARIO_ENTRANCE_VARIANT}
    >
      <div className={styles.scenarioEntranceSplitLeft}>
        <span>{scenarioNumber(questionNumber)}</span>
      </div>
      <div className={styles.scenarioEntranceSplitRight} />
    </div>
  );
}
