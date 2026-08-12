import Image from "next/image";
import type { CSSProperties } from "react";

import styles from "./trolley.module.css";

export function Progress({
  kind,
  current,
  completed,
  total,
  modeTitle,
  animateMarker = false,
}: {
  kind: "Warm-up" | "Question";
  current: number;
  completed: number;
  total: number;
  modeTitle?: string;
  animateMarker?: boolean;
}) {
  const completedCount = Math.min(total, Math.max(0, completed));
  const value = (completedCount / total) * 100;
  const previousValue = (Math.max(0, completedCount - 1) / total) * 100;
  const label = `${kind} ${current} of ${total}`;
  const progressStyle = {
    "--progress-current": `${value}%`,
    "--progress-previous": `${previousValue}%`,
  } as CSSProperties;

  return (
    <div className={styles.progress}>
      {modeTitle ? <p className={styles.progressMode}>{modeTitle}</p> : null}
      <div className={styles.progressLine}>
        <span>{label}</span>
      </div>
      <div className={styles.progressRail} style={progressStyle}>
        <div
          aria-label={label}
          aria-valuemax={total}
          aria-valuemin={0}
          aria-valuenow={completedCount}
          aria-valuetext={`${completedCount} of ${total} completed`}
          className={styles.progressTrack}
          role="progressbar"
        >
          <div className={`${styles.progressFill} ${animateMarker && kind === "Question" ? styles.progressFillArrival : ""}`} />
        </div>
        {kind === "Question" ? (
          <span
            aria-hidden="true"
            className={`${styles.progressTrolley} ${animateMarker ? styles.progressTrolleyArrival : ""}`}
            data-progress-marker="trolley"
          >
            <Image
              alt=""
              height={192}
              src="/assets/ui/trolley-progress.png"
              width={320}
            />
          </span>
        ) : null}
      </div>
    </div>
  );
}
