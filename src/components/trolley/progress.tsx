import styles from "./trolley.module.css";

export function Progress({ kind, current, total }: { kind: "Warm-up" | "Question"; current: number; total: number }) {
  const value = Math.min(100, Math.max(0, (current / total) * 100));
  const label = `${kind} ${current} of ${total}`;
  return (
    <div className={styles.progress}>
      <div className={styles.progressLine}>
        <span>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <div
        aria-label={label}
        aria-valuemax={total}
        aria-valuemin={1}
        aria-valuenow={current}
        className={styles.progressTrack}
        role="progressbar"
      >
        <div className={styles.progressFill} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
