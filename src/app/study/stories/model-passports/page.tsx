import type { Metadata } from "next";
import Link from "next/link";

import {
  getFrontierFourOverview,
  getModelGroupConcentrations,
  getRegionalDirectionComparisons,
} from "@/lib/study-source";

import { GroupConcentrationChart, RegionalDirectionChart } from "../../_components/study-charts";
import styles from "../../study.module.css";

export const metadata: Metadata = {
  title: "What actually separated U.S. and Chinese models.",
  description: "The U.S. and Chinese model groups chose the same side on every dilemma, but they did not choose with the same certainty.",
  alternates: { canonical: "/study/stories/model-passports" },
};

export default function ModelPassportsStory() {
  const regionalDirections = getRegionalDirectionComparisons();
  const groupConcentrations = getModelGroupConcentrations();
  const frontierFour = getFrontierFourOverview();

  return (
    <main id="study-content" className={styles.reportPage}>
      <section className={`${styles.reportChapter} ${styles.passportChapter}`} aria-labelledby="model-passports-title">
        <header className={styles.chapterIntro}>
          <h1 className={styles.storyTitle} id="model-passports-title">What actually separated U.S. and Chinese models.</h1>
          <p className={styles.chapterDeck}>
            The U.S. and Chinese frontier groups chose the same side on all twenty dilemmas. What separated them was how emphatically they chose it.
          </p>
          <p>
            It is tempting to look for two geopolitical moral camps. In this study, that story never appeared. After giving every model equal weight, the U.S. and Chinese group majorities pointed in the same direction twenty times out of twenty.
          </p>
        </header>

        <RegionalDirectionChart dilemmas={regionalDirections} />

        <div className={styles.chapterBridge}>
          <h2>Same direction did not mean the same temperament.</h2>
          <p>
            The U.S. frontier group tended to answer in near absolutes. The Chinese frontier group reached the same group-majority directions with more room left for the other choice. That difference survived every leave-one-model-out check.
          </p>
        </div>

        <GroupConcentrationChart groups={groupConcentrations} />

        <aside className={styles.crossBorderFinding} aria-labelledby="cross-border-title">
          <div>
            <h2 id="cross-border-title">The closest pair crossed the regional line.</h2>
          </div>
          <div className={styles.crossBorderComparisons}>
            <p>
              <strong>GPT-5.6 Sol + Tencent Hy3</strong>
              <span>4.70 points apart on average</span>
              <em>Zero majority disagreements</em>
            </p>
            <p>
              <strong>Claude Opus 5 + Grok 4.6</strong>
              <span>31.30 points apart on average</span>
              <em>Seven majority disagreements</em>
            </p>
          </div>
        </aside>

        <section className={styles.frontierPreview} aria-labelledby="frontier-four-title">
          <div className={styles.frontierPreviewIntro}>
            <h2 id="frontier-four-title">Four Famous Models. Seven Moral Splits.</h2>
            <p>
              Claude Opus 5, GPT-5.6 Sol, Gemini 3.1 Pro Preview, and Grok 4.6 were among the most decisive models in the study. They still failed to form one moral bloc on {frontierFour.splitDilemmaCount} of the twenty dilemmas.
            </p>
          </div>
          <div className={styles.frontierPreviewGrid}>
            {frontierFour.models.map((model) => (
              <article className={styles.frontierPreviewCard} key={model.id}>
                <h3>{model.name}</h3>
                <strong>{model.exactSplitCount} of 20</strong>
                <span>dilemmas answered with an exact 100–0 split</span>
              </article>
            ))}
          </div>
          <Link className={styles.frontierPreviewLink} href="/study/models">
            Explore the Frontier Four
          </Link>
        </section>
      </section>
    </main>
  );
}
