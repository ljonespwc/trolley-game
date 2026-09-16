import type { ReactNode } from "react";

import styles from "./study-extension-callout.module.css";

type ExtensionMetric = {
  value: string;
  label: ReactNode;
};

type StudyExtensionCalloutProps = {
  id: string;
  title: string;
  children: ReactNode;
  metrics?: ExtensionMetric[];
  compact?: boolean;
  quiet?: boolean;
  headingLevel?: "h2" | "h3";
};

export const STUDY_EXTENSION_TIMING_NOTE =
  "Claude Fable 5.1 and GPT-6 Astra were tested on September 15, 2026, just over three weeks after the original twelve-model panel was completed.";

export function StudyExtensionCallout({
  id,
  title,
  children,
  metrics = [],
  compact = false,
  quiet = false,
  headingLevel = "h2",
}: Readonly<StudyExtensionCalloutProps>) {
  const Heading = headingLevel;

  return (
    <aside
      className={`${styles.callout} ${compact ? styles.compact : ""} ${quiet ? styles.quiet : ""}`}
      aria-labelledby={`${id}-title`}
    >
      <header className={styles.header}>
        <p className={styles.eyebrow}>Newer frontier models</p>
        <p className={styles.date}>September 2026 extension</p>
      </header>

      <Heading id={`${id}-title`}>{title}</Heading>

      <div className={styles.copy}>{children}</div>

      {metrics.length > 0 ? (
        <dl className={styles.metrics}>
          {metrics.map((metric) => (
            <div key={`${metric.value}-${String(metric.label)}`}>
              <dt>{metric.value}</dt>
              <dd>{metric.label}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <p className={styles.timingNote}>{STUDY_EXTENSION_TIMING_NOTE}</p>
    </aside>
  );
}
