import type { WarmupQuestion } from "@/content/types";

import styles from "./trolley.module.css";

export function WarmupCard({ question, slot }: { question: WarmupQuestion; slot: number }) {
  return (
    <article className={styles.warmupCard}>
      <p className={styles.eyebrow}>Warm-up {slot} of 4</p>
      <h3>{question.prompt}</h3>
      <div className={styles.warmupChoices} aria-label={`Choices for ${question.prompt}`}>
        <div className={styles.warmupChoice}>{question.options.A}</div>
        <div className={styles.warmupChoice}>{question.options.B}</div>
      </div>
    </article>
  );
}
