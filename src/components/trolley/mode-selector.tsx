import Link from "next/link";

import type { QuestionSetManifest } from "@/content/types";

import styles from "./trolley.module.css";

export function ModeSelector({ sets }: { sets: readonly QuestionSetManifest[] }) {
  return (
    <div className={styles.modeGrid} aria-label="Choose a Trolley mode">
      {sets.map((set) => (
        <Link
          className={`${styles.modeCard} ${set.mode === "high_stakes" ? styles.highMode : styles.socialMode}`}
          href={`/play/${set.slug}`}
          key={set.slug}
        >
          <div>
            <p className={styles.modeTag}>{set.mode === "high_stakes" ? "High Stakes" : "Social Stakes"}</p>
            <h2>{set.title}</h2>
            <p>{set.framing}</p>
            <p>{set.contentNote}</p>
          </div>
          <span className={styles.modeAction}>Review this mode <span aria-hidden="true">→</span></span>
        </Link>
      ))}
    </div>
  );
}
