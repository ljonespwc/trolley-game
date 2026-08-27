import type { Metadata } from "next";
import Link from "next/link";

import { getForecastDivergenceDilemmas, getMoralDirectionComparisons } from "@/lib/study-source";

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
            When the models pictured a human crowd, they did not merely soften the split. They pictured people protecting themselves, choosing security, and intervening less.
          </p>
          <p>
            In 221 of 240 model-and-dilemma comparisons, a model&apos;s own answers sat farther from fifty-fifty than its forecast of humans. The models expected more human disagreement. Then a second pattern emerged: the imagined crowd also leaned toward a different set of choices.
          </p>
        </header>

        <MoralDirectionChart directions={moralDirections} />

        <div className={styles.chapterBridge}>
          <h2>The gap was not abstract. It changed who lived.</h2>
          <p>
            On <Link href="/study/atlas/your-friend-or-five-strangers" target="_blank" rel="noopener noreferrer">Your Friend or Five Strangers</Link>, ten models most often saved the five strangers. Ten also predicted that humans would save their friend. Eight individual models chose one side while forecasting a human majority on the other.
          </p>
        </div>

        <ForecastDivergenceChart dilemmas={forecastDilemmas} />
      </section>
    </main>
  );
}
