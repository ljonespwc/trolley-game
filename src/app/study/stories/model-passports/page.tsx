import type { Metadata } from "next";

import {
  getModelGroupConcentrations,
  getModelPairStructure,
  getRegionalDirectionComparisons,
} from "@/lib/study-source";

import {
  GroupConcentrationChart,
  ModelPairDistanceSpectrum,
  RegionalDirectionChart,
} from "../../_components/study-charts";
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
  const modelPairs = getModelPairStructure();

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

        <ModelPairDistanceSpectrum structure={modelPairs} />

        <div className={styles.chapterIntro}>
          <StudyEndLink href="/study/findings">Explore all findings</StudyEndLink>
        </div>
      </section>
    </main>
  );
}
