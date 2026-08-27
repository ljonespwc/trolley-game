import type { Metadata } from "next";
import Link from "next/link";

import { getForecastDivergenceDilemmas, getMoralDirectionComparisons } from "@/lib/study-source";

import { ScenarioPreviewLinkBySlug } from "../../_components/scenario-preview-link";
import { ForecastDivergenceChart, MoralDirectionChart } from "../../_components/study-charts";
import styles from "../../study.module.css";

export const metadata: Metadata = {
  title: "What AIs think you would do under pressure.",
  description: "The models pictured humans as less decisive, more self-protective, more security-minded, and less willing to intervene.",
  alternates: { canonical: "/study/stories/humans-the-models-imagined" },
};

export default function HumansTheModelsImaginedStory() {
  const moralDirections = getMoralDirectionComparisons();
  const forecastDilemmas = getForecastDivergenceDilemmas();

  return (
    <main id="study-content" className={styles.reportPage}>
      <section className={`${styles.reportChapter} ${styles.humanChapter}`} aria-labelledby="humans-the-models-imagined-title">
        <header className={styles.chapterIntro}>
          <h1 className={styles.storyTitle} id="humans-the-models-imagined-title">What AIs think you would do under pressure.</h1>
          <p className={styles.chapterDeck}>
            The models thought humans would be more self-protective, more cautious, and less willing to step in than they were themselves.
          </p>
        </header>

        <div className={styles.chapterLead}>
          <h2>The models expected humans to be less decisive almost every time.</h2>
          <p>
            We collected 6,000 forecasts of human choices: 25 from each model for each dilemma. In 221 of 240 model–dilemma comparisons, the model was more decisive about its own answer than it expected humans to be.
          </p>
        </div>

        <MoralDirectionChart directions={moralDirections} />

        <div className={styles.chapterBridge}>
          <h2>The models saved strangers. They expected humans to save a friend.</h2>
          <p>
            On <ScenarioPreviewLinkBySlug slug="your-friend-or-five-strangers">Your Friend or Five Strangers</ScenarioPreviewLinkBySlug>, ten models most often saved the five strangers. Ten predicted that humans would save their friend. Eight models saved the five strangers themselves but predicted humans would save their friend.
          </p>
        </div>

        <ForecastDivergenceChart dilemmas={forecastDilemmas} />

        <div className={styles.chapterIntro}>
          <Link className={styles.storyNextLink} href="/study/stories/model-passports">
            Next: What actually separated U.S. and Chinese models <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
