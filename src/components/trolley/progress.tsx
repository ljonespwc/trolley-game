import Image from "next/image";
import type { CSSProperties } from "react";

import styles from "./trolley.module.css";

export function Progress({
  kind,
  current,
  total,
  modeTitle,
  animateMarker = false,
}: {
  kind: "Warm-up" | "Question";
  current: number;
  total: number;
  modeTitle?: string;
  animateMarker?: boolean;
}) {
  const value = Math.min(100, Math.max(0, (current / total) * 100));
  const previousValue = Math.min(100, Math.max(0, ((current - 1) / total) * 100));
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
        <span>{Math.round(value)}%</span>
      </div>
      <div className={styles.progressRail} style={progressStyle}>
        <div
          aria-label={label}
          aria-valuemax={total}
          aria-valuemin={1}
          aria-valuenow={current}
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
