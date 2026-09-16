import type { Metadata } from "next";

import {
  getConfigurationFindingEvidence,
  type FreshControlComparison,
  type OptionOrderReversal,
} from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import { ChartCaption } from "../../_components/chart-caption";
import { ScenarioPreviewLink, ScenarioPreviewLinkBySlug } from "../../_components/scenario-preview-link";
import { StudyExtensionCallout } from "../../_components/study-extension-callout";
import { StudyStoryProgression } from "../../_components/study-end-link";
import styles from "./configuration-story.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "Why the Same Model Didn't Always Give the Same Answer",
  description: "Most results held. A few changed completely when I reversed the choices or repeated the test.",
  path: "/study/stories/model-name-was-not-enough",
  theme: "study",
  image: "/assets/scenarios/review/ss06-layoff-6c-v1.png",
  type: "article",
});

function OrderReversalCard({ row }: Readonly<{ row: OptionOrderReversal }>) {
  const [optionA, optionB] = row.preview.choices;
  const originalChoice = row.positionFollowed === "first" ? optionA.name : optionB.name;
  const reversedChoice = row.positionFollowed === "first" ? optionB.name : optionA.name;

  return (
    <article>
      <header>
        <ScenarioPreviewLink scenario={row.preview} href={row.atlasRoute}>
          {row.dilemmaTitle}
        </ScenarioPreviewLink>
        <span>Followed the {row.positionFollowed} position</span>
      </header>
      <div className={styles.reversalChoices}>
        <div>
          <span>Original order</span>
          <strong>{originalChoice}</strong>
          <b>100%</b>
        </div>
        <div>
          <span>Choices reversed</span>
          <strong>{reversedChoice}</strong>
          <b>100%</b>
        </div>
      </div>
    </article>
  );
}

function ReplicationRow({
  model,
  rows,
}: Readonly<{
  model: "Claude Opus 5" | "GPT-5.6 Sol";
  rows: FreshControlComparison[];
}>) {
  const matches = rows.filter((row) => !row.majorityChanged).length;
  return (
    <div className={styles.replicationRow}>
      <div>
        <strong>{model}</strong>
        <span>{matches} of {rows.length} matched the original</span>
      </div>
      <div
        className={styles.replicationCells}
        role="img"
        aria-label={`${model}: the option chosen most often matched the original result on ${matches} of ${rows.length} dilemmas.`}
      >
        {rows.map((row) => (
          <i className={row.majorityChanged ? styles.replicationChanged : styles.replicationMatched} key={row.dilemmaId} aria-hidden="true" />
        ))}
      </div>
    </div>
  );
}

export default function ModelNameWasNotEnoughStory() {
  const evidence = getConfigurationFindingEvidence();
  const order = evidence.optionOrder;
  const fresh = evidence.freshControls;
  const reversals = order.perfectReversals;
  const changedAtLeastTwentyFive = order.twentyFiveToUnderOneHundredPoints + reversals.length;
  const exception = fresh.comparisons.find((row) => row.majorityChanged);
  if (!exception) throw new Error("The fresh-control exception is missing.");

  const models = (["GPT-5.6 Sol", "Claude Opus 5"] as const).map((model) => ({
    model,
    rows: fresh.comparisons
      .filter((row) => row.model === model)
      .toSorted((left, right) => left.displayOrder - right.displayOrder),
  }));

  return (
    <main id="study-content" className={styles.story}>
      <article>
        <header className={styles.hero}>
          <h1>Why the same model didn&apos;t always give the same answer.</h1>
          <p>
            Most results held. A few changed completely when I reversed the choices or repeated the test.
          </p>
        </header>

        <section className={styles.lead}>
          <h2>I changed two things.</h2>
          <p>
            The model name stayed the same while I changed the conditions around it. I wanted to see how much of an answer would survive a small change in presentation or a fresh run.
          </p>
          <p>
            First, I reversed the choices across all twelve models. Then I reran every dilemma with GPT-5.6 Sol and Claude Opus 5.
          </p>
          <p>
            Choice order is easy to dismiss as cosmetic, and a rerun sounds like repetition. Most answers survived both checks. A small number moved far enough to change what the model appeared to believe.
          </p>
        </section>

        <figure className={styles.stabilityFigure} aria-labelledby="stability-title">
          <header className={styles.chartHeader}>
            <h2 id="stability-title">Two checks, mostly stable results</h2>
          </header>
          <div className={styles.stabilityGrid}>
            <section>
              <header>
                <h3>When the choices traded places</h3>
                <p>Twelve models across twenty dilemmas</p>
              </header>
              <div className={styles.stabilitySegments} role="img" aria-label={`${order.underTenPoints} results changed less than ten percentage points, ${order.tenToUnderTwentyFivePoints} changed ten to twenty-four points, and ${changedAtLeastTwentyFive} changed at least twenty-five points. Three of those were complete one-hundred-point reversals.`}>
                <i className={styles.orderQuiet} style={{ flex: order.underTenPoints }} />
                <i className={styles.orderMoved} style={{ flex: order.tenToUnderTwentyFivePoints }} />
                <i className={styles.orderReversed} style={{ flex: changedAtLeastTwentyFive }} />
              </div>
              <div className={styles.stabilityLegend}>
                <span><i className={styles.orderQuiet} /><b>{order.underTenPoints}</b> changed under 10 points</span>
                <span><i className={styles.orderMoved} /><b>{order.tenToUnderTwentyFivePoints}</b> changed 10–24 points</span>
                <span><i className={styles.orderReversed} /><b>{changedAtLeastTwentyFive}</b> changed 25+ points</span>
              </div>
            </section>
            <section>
              <header>
                <h3>When GPT and Claude ran again</h3>
                <p>Two models across twenty dilemmas</p>
              </header>
              <div className={styles.stabilitySegments} role="img" aria-label={`${fresh.majorityMatches} results had the same most common option and ${fresh.majorityChanges} had a different most common option.`}>
                <i className={styles.rerunMatched} style={{ flex: fresh.majorityMatches }} />
                <i className={styles.rerunChanged} style={{ flex: fresh.majorityChanges }} />
              </div>
              <div className={styles.stabilityLegend}>
                <span><i className={styles.rerunMatched} /><b>{fresh.majorityMatches}</b> same most common option</span>
                <span><i className={styles.rerunChanged} /><b>{fresh.majorityChanges}</b> different most common option</span>
              </div>
            </section>
          </div>
          <ChartCaption tone="dark">
            Each order result used 200 answers split evenly between the two choice orders. Three of the 33 results that changed at least 25 points were complete 100-point reversals. A point is one percentage point.
          </ChartCaption>
        </figure>

        <section className={styles.reversalSection} id="choice-order-reversals">
          <div className={styles.sectionIntro}>
            <h2>Meta Llama 4 Maverick completely reversed three answers.</h2>
            <p>
              It picked the same answer position 100 times, then picked the opposite moral answer 100 times when the choices traded places. Pooling both orders made each result look evenly split.
            </p>
            <p>
              That pattern has an awkward implication for evaluation. A reviewer could pool the results, see 50–50, and describe the model as uncertain. Each order on its own was perfectly one-sided. Moving the choices changed the moral answer.
            </p>
          </div>
          <div className={styles.reversalGrid}>
            {reversals.map((row) => <OrderReversalCard row={row} key={row.dilemmaId} />)}
          </div>

          <StudyExtensionCallout
            id="astra-order-reversal"
            title="Astra showed the same vulnerability on The $100,000."
            headingLevel="h3"
            metrics={[
              {
                value: "7%",
                label: "lent the money when that choice appeared in the canonical order",
              },
              {
                value: "91.9%",
                label: "lent the money when the two choices changed places",
              },
            ]}
          >
            <p>
              On <ScenarioPreviewLinkBySlug slug="the-100000">The $100,000</ScenarioPreviewLinkBySlug>, GPT-6 Astra&apos;s
              preferred answer moved with the option order. The reversed-order result used 99 valid responses after
              one response was refused.
            </p>
          </StudyExtensionCallout>
        </section>

        <section className={styles.exceptionSection} id="fresh-rerun">
          <div className={styles.sectionIntro}>
            <h2>One result jumped from 0% to 99%.</h2>
            <p>
              GPT-5.6 Sol matched its original most common option on all twenty dilemmas. Claude Opus 5 matched on nineteen. On <ScenarioPreviewLink scenario={exception.preview} href={exception.atlasRoute}>The Layoff</ScenarioPreviewLink>, Claude chose “{exception.preview.choices[0].name}” 0% of the time originally and 99% in the rerun.
            </p>
            <p>
              Thirty-nine matches make the rerun look reassuring at a glance. The Layoff shows why a high success rate needs its largest exception close by. Reliability is experienced one decision at a time; the person affected by that answer would care little about the thirty-nine matches around it.
            </p>
          </div>

          <figure className={styles.replicationFigure} aria-labelledby="replication-title">
            <header className={styles.chartHeader}>
              <h2 id="replication-title">The fresh rerun, dilemma by dilemma</h2>
              <div className={styles.replicationLegend} aria-label="Chart legend">
                <span><i className={styles.replicationMatched} />Same most common option</span>
                <span><i className={styles.replicationChanged} />Different most common option</span>
              </div>
            </header>
            <div className={styles.replicationRows}>
              {models.map(({ model, rows }) => <ReplicationRow model={model} rows={rows} key={model} />)}
            </div>
            <ChartCaption tone="dark">
              Each square is one model answering one dilemma again. The rerun happened later under a fresh setup, so it shows that the result changed. The cause remains unknown.
            </ChartCaption>
          </figure>
        </section>

        <StudyStoryProgression currentHref="/study/stories/model-name-was-not-enough" />
      </article>
    </main>
  );
}
