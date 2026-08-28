import type { Metadata } from "next";
import Link from "next/link";

import { getStandalonePublicFindingIndex } from "@/lib/study-source";

import styles from "../study.module.css";

export const metadata: Metadata = {
  title: "Findings",
  description: "Explore the primary and narrower findings from The Trolley Game AI study.",
  alternates: { canonical: "/study/findings" },
};

const bigStories = [
  {
    href: "/study/stories/no-shared-moral-code",
    title: "How can twelve AIs be certain and still disagree?",
    className: styles.bigStoryDark,
  },
  {
    href: "/study/stories/humans-the-models-imagined",
    title: "What AIs think you would do under pressure.",
    className: styles.bigStoryRust,
  },
  {
    href: "/study/stories/model-passports",
    title: "What actually separated U.S. and Chinese models.",
    className: styles.bigStoryBlue,
  },
  {
    href: "/study/stories/reasoning-moved-edge-cases",
    title: "What did more reasoning actually change?",
    className: styles.bigStoryGold,
  },
  {
    href: "/study/stories/model-name-was-not-enough",
    title: "Why the same model didn't always give the same answer.",
    className: styles.bigStoryOlive,
  },
] as const;

export default function FindingsPage() {
  const findings = getStandalonePublicFindingIndex();

  return (
    <main id="study-content" className={styles.indexPage}>
      <header className={styles.indexHeader}>
        <h1>The biggest surprises in AI morality.</h1>
        <p>We found models that disagreed, judgments that flipped, unexpected allies, and a dim view of humanity.</p>
      </header>
      <section className={styles.bigStories} aria-labelledby="big-stories-title">
        <h2 id="big-stories-title">Start with the big stories…</h2>
        <div className={styles.bigStoryGrid}>
          {bigStories.map((story) => (
            <Link className={`${styles.bigStoryCard} ${story.className}`} href={story.href} key={story.href}>
              <h3>{story.title}</h3>
              <strong>Read the story <span aria-hidden="true">→</span></strong>
            </Link>
          ))}
        </div>
      </section>
      <h2 className={styles.individualFindingsHeading}>Explore more findings…</h2>
      <ul className={styles.fullFindingList}>
        {findings.map((finding) => {
          return (
            <li id={finding.id} key={finding.id}>
              {finding.available ? (
                <Link className={`${styles.findingRow} ${styles.findingRowActive}`} href={`/study/findings/${finding.slug}`}>
                  <h2>{finding.headline}</h2>
                  <span className={styles.findingCta}>See details</span>
                </Link>
              ) : (
                <div className={styles.findingRow}>
                  <h2>{finding.headline}</h2>
                  <span aria-disabled="true" className={`${styles.findingCta} ${styles.findingCtaDisabled}`}>Coming soon</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
