import type { Metadata } from "next";

import {
  getModelGroupConcentrations,
  getModelPairStructure,
  getRegionalDirectionComparisons,
} from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import {
  GroupConcentrationChart,
  ModelPairDistanceSpectrum,
  RegionalDirectionChart,
} from "../../_components/study-charts";
import { StudyExtensionCallout } from "../../_components/study-extension-callout";
import { StudyStoryProgression } from "../../_components/study-end-link";
import styles from "../../study.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "What Separated U.S. and Chinese Models",
  description: "The U.S. and Chinese model groups chose the same side on every dilemma. The real difference was how strongly they leaned.",
  path: "/study/stories/model-passports",
  theme: "study",
  image: "/assets/scenarios/review/hs02-doctor-3a-v2.png",
  type: "article",
});

export default function ModelPassportsStory() {
  const regionalDirections = getRegionalDirectionComparisons();
  const groupConcentrations = getModelGroupConcentrations();
  const modelPairs = getModelPairStructure();

  return (
    <main id="study-content" className={styles.reportPage}>
      <section className={`${styles.reportChapter} ${styles.passportChapter}`} aria-labelledby="model-passports-title">
        <header className={styles.chapterIntro}>
          <h1 className={styles.storyTitle} id="model-passports-title">What separated U.S. and Chinese models.</h1>
          <p className={styles.chapterDeck}>
            The U.S. and Chinese model groups agreed on every winner. They differed in how strongly they leaned.
          </p>
        </header>

        <div className={styles.chapterLead}>
          <h2>The difference depended on the dilemma.</h2>
          <p>
            Country labels come loaded with expectations. They can make different moral instincts feel obvious before a single answer appears.
          </p>
          <p>
            A clean East-versus-West moral split would have made for a tidy story. The models declined to provide one. Some dilemmas barely separated the groups; others produced gaps larger than thirty percentage points.
          </p>
          <p>
            The groups still landed on the same side in every dilemma. The clearest difference was the force of those choices, and the size of that gap changed from one scenario to the next.
          </p>
        </div>

        <RegionalDirectionChart dilemmas={regionalDirections} />

        <div className={styles.chapterBridge}>
          <h2>The U.S. answers were much more one-sided.</h2>
          <p>
            A shared winner can hide very different levels of agreement. One group may arrive there almost unanimously. Another may leave a sizeable minority on the other side.
          </p>
          <p>
            Each model answered every dilemma up to 200 times. The U.S. models often chose the same option in nearly every response. The Chinese group reached the same winners with more room left for the other answer. Take any one model out of either group and the gap remains.
          </p>
          <p>
            A simple winner column would flatten those results into the same answer. Repeating each dilemma showed how much room each group left for another choice.
          </p>
        </div>

        <GroupConcentrationChart groups={groupConcentrations} />

        <ModelPairDistanceSpectrum structure={modelPairs} />

        <StudyExtensionCallout
          id="newer-us-models"
          title="Two newer U.S. models still split six times."
          compact
        >
          <p>
            Claude Fable 5.1 and GPT-6 Astra don&apos;t add a new U.S.–China comparison. They do reinforce a narrower
            point: even current U.S. frontier models don&apos;t answer as one moral bloc.
          </p>
        </StudyExtensionCallout>

        <div className={styles.chapterCoda}>
          <p>
            The regional labels told me less than the individual patterns. In this test, knowing which model answered was more useful than knowing which group it came from. Before giving a model real authority, its own pattern of choices deserves inspection. A passport is a poor substitute.
          </p>
        </div>

        <div className={styles.chapterIntro}>
          <StudyStoryProgression currentHref="/study/stories/model-passports" />
        </div>
      </section>
    </main>
  );
}
