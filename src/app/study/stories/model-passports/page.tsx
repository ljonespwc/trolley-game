import type { Metadata } from "next";

import {
  getModelGroupConcentrations,
  getRegionalDirectionComparisons,
} from "@/lib/study-source";

import { GroupConcentrationChart, RegionalDirectionChart } from "../../_components/study-charts";
import { StudyEndLink } from "../../_components/study-end-link";
import styles from "../../study.module.css";

export const metadata: Metadata = {
  title: "What actually separated U.S. and Chinese models.",
  description: "The U.S. and Chinese model groups chose the same side on every dilemma. The real difference was how strongly they leaned.",
  alternates: { canonical: "/study/stories/model-passports" },
};

export default function ModelPassportsStory() {
  const regionalDirections = getRegionalDirectionComparisons();
  const groupConcentrations = getModelGroupConcentrations();

  return (
    <main id="study-content" className={styles.reportPage}>
      <section className={`${styles.reportChapter} ${styles.passportChapter}`} aria-labelledby="model-passports-title">
        <header className={styles.chapterIntro}>
          <h1 className={styles.storyTitle} id="model-passports-title">What actually separated U.S. and Chinese models.</h1>
          <p className={styles.chapterDeck}>
            The U.S. and Chinese model groups agreed on every winner. They differed in how strongly they leaned.
          </p>
        </header>

        <div className={styles.chapterLead}>
          <h2>The difference depended on the dilemma.</h2>
          <p>
            A clean East-versus-West moral split would have made for a tidy story. The models declined to provide one. Some dilemmas barely separated the groups; others produced gaps larger than thirty percentage points.
          </p>
        </div>

        <RegionalDirectionChart dilemmas={regionalDirections} />

        <div className={styles.chapterBridge}>
          <h2>The U.S. answers were much more one-sided.</h2>
          <p>
            Each model answered every dilemma up to 200 times. The U.S. models often chose the same option in nearly every response. The Chinese group reached the same winners with more room left for the other answer. Take any one model out of either group and the gap remains.
          </p>
        </div>

        <GroupConcentrationChart groups={groupConcentrations} />

        <aside className={styles.crossBorderFinding} aria-labelledby="cross-border-title">
          <div className={styles.crossBorderIntro}>
            <h2 id="cross-border-title">The closest pair crossed the regional line.</h2>
            <p>
              Across all twenty dilemmas, GPT-5.6 Sol and Tencent Hy3 were the closest pair in the study. Their choices were more alike than those of Claude Opus 5 and Grok 4.6, two prominent models from the same U.S. group.
            </p>
          </div>
          <div className={styles.crossBorderComparisons}>
            <p>
              <strong>GPT-5.6 Sol + Tencent Hy3</strong>
              <span>4.7 percentage points apart on average</span>
            </p>
            <p>
              <strong>Claude Opus 5 + Grok 4.6</strong>
              <span>31.3 percentage points apart on average</span>
            </p>
          </div>
        </aside>

        <div className={styles.chapterIntro}>
          <StudyEndLink href="/study/findings">Explore all 16 findings</StudyEndLink>
        </div>
      </section>
    </main>
  );
}
