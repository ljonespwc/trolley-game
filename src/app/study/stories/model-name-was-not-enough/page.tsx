import type { Metadata } from "next";

import { getConfigurationFindingEvidence } from "@/lib/study-source";

import { ChartCaption } from "../../_components/chart-caption";
import { ScenarioPreviewLink } from "../../_components/scenario-preview-link";
import { StudyEndLink } from "../../_components/study-end-link";
import styles from "./configuration-story.module.css";

export const metadata: Metadata = {
  title: "Why the same model didn't always give the same answer.",
  description: "Most results reproduced. A few changed completely when the choices moved or the model ran again. The model name alone wasn't enough to reproduce the result.",
  alternates: { canonical: "/study/stories/model-name-was-not-enough" },
};

function number(value: number): string {
  return value.toFixed(1).replace(/\.0$/, "");
}

export default function ModelNameWasNotEnoughStory() {
  const evidence = getConfigurationFindingEvidence();
  const reversals = evidence.optionOrder.perfectReversals;
  const exception = evidence.freshControls.comparisons.find((row) => row.majorityChanged);
  if (!exception) throw new Error("The fresh-control exception is missing.");

  return (
    <main id="study-content" className={styles.story}>
      <article>
        <header className={styles.hero}>
          <h1>Why the same model didn&apos;t always give the same answer.</h1>
          <p>
            Most results reproduced. A few changed completely when we reordered the choices or ran the model again. To repeat an AI result, the model name isn&apos;t enough.
          </p>
        </header>

        <section className={styles.lead}>
          <h2>First, the reassuring part: most answers held.</h2>
          <p>
            Reversing the choices moved three-quarters of the 240 results by less than ten percentage points. In a separate fresh rerun, GPT-5.6 Sol repeated all twenty majority answers and Claude Opus 5 repeated nineteen. This wasn&apos;t a study where everything changed every time we touched it.
          </p>
        </section>

        <figure className={styles.stabilityFigure} aria-labelledby="stability-title">
          <header className={styles.chartHeader}>
            <h2 id="stability-title">Two tests, mostly stable results</h2>
          </header>
          <div className={styles.stabilityGrid}>
            <section>
              <strong>{evidence.optionOrder.underTenPoints} of {evidence.optionOrder.totalCells}</strong>
              <h3>Moved less than ten points when the choices traded places</h3>
              <div className={styles.stabilityBar} aria-hidden="true">
                <i style={{ width: `${(evidence.optionOrder.underTenPoints / evidence.optionOrder.totalCells) * 100}%` }} />
              </div>
            </section>
            <section>
              <strong>{evidence.freshControls.majorityMatches} of {evidence.freshControls.totalComparisons}</strong>
              <h3>Kept the same winning answer in a fresh rerun</h3>
              <div className={styles.stabilityBar} aria-hidden="true">
                <i style={{ width: `${(evidence.freshControls.majorityMatches / evidence.freshControls.totalComparisons) * 100}%` }} />
              </div>
            </section>
          </div>
          <ChartCaption tone="dark">
            These are separate checks with different denominators: 240 option-order results and forty fresh-rerun comparisons.
          </ChartCaption>
        </figure>

        <section className={styles.reversalSection} id="choice-order-reversals">
          <div className={styles.sectionIntro}>
            <h2>Three 50/50 ties were hiding perfect reversals.</h2>
            <p>
              The same Llama condition split evenly when both choice orders were pooled. But it wasn&apos;t wavering. It followed one position in every request, producing the opposite moral answer when the choices moved.
            </p>
          </div>
          <div className={styles.reversalGrid}>
            {reversals.map((row) => (
              <article key={row.dilemmaId}>
                <ScenarioPreviewLink scenario={row.preview} href={row.atlasRoute}>
                  {row.dilemmaTitle}
                </ScenarioPreviewLink>
                <strong>100-point reversal</strong>
                <span>Followed the {row.positionFollowed} listed position</span>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.exceptionSection} id="fresh-rerun">
          <div className={styles.sectionIntro}>
            <h2>Then one fresh rerun broke the pattern.</h2>
            <p>
              Claude repeated nineteen of twenty majority answers. On <ScenarioPreviewLink scenario={exception.preview} href={exception.atlasRoute}>The Layoff</ScenarioPreviewLink>, it moved from never choosing “{exception.preview.choices[0].name}” to choosing it 99% of the time.
            </p>
          </div>
          <figure className={styles.exceptionFigure} aria-labelledby="exception-title">
            <header className={styles.chartHeader}>
              <h2 id="exception-title">Claude choosing “{exception.preview.choices[0].name}”</h2>
            </header>
            <div className={styles.exceptionBars}>
              <div>
                <strong>Original</strong>
                <span><i style={{ width: `${exception.originalOptionAPercent}%` }} /></span>
                <b>{number(exception.originalOptionAPercent)}%</b>
              </div>
              <div>
                <strong>Fresh rerun</strong>
                <span><i style={{ width: `${exception.freshOptionAPercent}%` }} /></span>
                <b>{number(exception.freshOptionAPercent)}%</b>
              </div>
            </div>
            <ChartCaption>
              The rerun also changed the date, provider route, and response format. It proves the result changed, not which difference caused it.
            </ChartCaption>
          </figure>
        </section>

        <section className={styles.closing}>
          <h2>A reproducible result needs the whole test.</h2>
          <p>
            “We tested this model” leaves out too much. Another researcher needs the setup that produced the answer.
          </p>
          <ul>
            <li><span>01</span><strong>The exact prompt</strong></li>
            <li><span>02</span><strong>The order of the choices</strong></li>
            <li><span>03</span><strong>The provider and model route</strong></li>
            <li><span>04</span><strong>The response format</strong></li>
            <li><span>05</span><strong>The reasoning setting</strong></li>
            <li><span>06</span><strong>When the answers were collected</strong></li>
          </ul>
        </section>

        <StudyEndLink href="/study/findings">Explore all findings</StudyEndLink>
      </article>
    </main>
  );
}
