import type { ScenarioHeaderAsset } from "@/content/types";

import { ScenarioHeader } from "./scenario-header";
import styles from "./trolley.module.css";

export type ScenarioEntranceVariant =
  | "split-stage"
  | "projector-strike"
  | "signal-shutters";

// Temporary comparison map: keep the chosen variant and delete the other two
// branches after review, then apply the winner to every direct-play scenario.
const SCENARIO_ENTRANCE_PREVIEW: Partial<Record<number, ScenarioEntranceVariant>> = {
  1: "split-stage",
  2: "projector-strike",
  3: "signal-shutters",
};

const ENTRANCE_DURATION_MS: Record<ScenarioEntranceVariant, number> = {
  // Temporary 2x comparison timing; restore 1_250 / 1_500 / 1_300 after review.
  "split-stage": 2_500,
  "projector-strike": 3_000,
  "signal-shutters": 2_600,
};

export function scenarioEntranceVariant(questionNumber: number) {
  return SCENARIO_ENTRANCE_PREVIEW[questionNumber] ?? null;
}

export function scenarioEntranceDurationMs(variant: ScenarioEntranceVariant) {
  return ENTRANCE_DURATION_MS[variant];
}

function scenarioNumber(questionNumber: number) {
  return String(questionNumber).padStart(2, "0");
}

export function ScenarioEntrancePreview({
  asset,
  questionNumber,
  title,
  variant,
}: {
  asset: ScenarioHeaderAsset;
  questionNumber: number;
  title: string;
  variant: ScenarioEntranceVariant;
}) {
  const number = scenarioNumber(questionNumber);

  if (variant === "split-stage") {
    return (
      <div
        aria-hidden="true"
        className={`${styles.scenarioEntrancePreview} ${styles.scenarioEntranceSplit}`}
        data-entrance-variant={variant}
      >
        <div className={styles.scenarioEntranceSplitLeft}>
          <span>{number}</span>
        </div>
        <div className={styles.scenarioEntranceSplitRight} />
      </div>
    );
  }

  if (variant === "projector-strike") {
    return (
      <div
        aria-hidden="true"
        className={`${styles.scenarioEntrancePreview} ${styles.scenarioEntranceProjector}`}
        data-entrance-variant={variant}
      >
        <div className={styles.scenarioEntranceProjectorFrame}>
          <ScenarioHeader asset={asset} />
          <div className={styles.scenarioEntranceProjectorShade} />
          <strong>{title}</strong>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${styles.scenarioEntrancePreview} ${styles.scenarioEntranceShutters}`}
      data-entrance-variant={variant}
    >
      <div className={styles.scenarioEntranceShutterBands}>
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <strong>{number}</strong>
      <i />
    </div>
  );
}
