import Link from "next/link";

import styles from "./trolley.module.css";

export function ResultShell({
  mode,
  title,
  state,
}: {
  mode: "high_stakes" | "social_stakes";
  title: string;
  state: "locked" | "unavailable" | "below_threshold";
}) {
  const stateCopy = {
    locked: "Result shell ready for mode-specific evidence.",
    unavailable: "Result unavailable.",
    below_threshold: "Not enough answers yet.",
  }[state];
  return (
    <article className={styles.resultShell}>
      <div>
        <p className={styles.modeTag}>{mode === "high_stakes" ? "High Stakes" : "Social Stakes"}</p>
        <h3>{title}</h3>
      </div>
      <p>{stateCopy}</p>
    </article>
  );
}

export function OtherModeLink({ slug, label }: { slug: string; label: string }) {
  return <Link className={styles.otherModeLink} href={`/play/${slug}`}>Review {label} <span aria-hidden="true">→</span></Link>;
}
