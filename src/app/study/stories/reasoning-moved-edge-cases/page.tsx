import type { Metadata } from "next";

import { getReasoningFindingEvidence, type ReasoningEffect } from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import { ChartCaption } from "../../_components/chart-caption";
import { ScenarioPreviewLink } from "../../_components/scenario-preview-link";
import { StudyAuthor } from "../../_components/study-author";
import { StudyDataLinks, StudyStoryProgression } from "../../_components/study-end-link";
import styles from "./reasoning-story.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "What Did More Reasoning Actually Change?",
  description: "I compared GPT-5.6 Sol and Claude Opus 5 across all twenty dilemmas, with and without added reasoning. Most results held. Four moved sharply, but the models ended just as far apart.",
  path: "/study/stories/reasoning-moved-edge-cases",
  theme: "study",
  image: "/assets/scenarios/review/hs08-ninety-percent-8a-v1.png",
  type: "article",
});

function number(value: number): string {
  return value.toFixed(1).replace(/\.0$/, "");
}

function percent(value: number): string {
  return `${number(value)}%`;
}

function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

function effectClass(effect: ReasoningEffect): string {
  if (effect.majorityChanged) return styles.cellReversal;
  if (effect.absoluteChangePoints >= 25) return styles.cellLargeMove;
  if (effect.absoluteChangePoints > 0) return styles.cellSmallMove;
  return styles.cellUnchanged;
}

export default function ReasoningMovedEdgeCasesStory() {
  const evidence = getReasoningFindingEvidence();
  const unchanged = evidence.effects.filter((effect) => effect.absoluteChangePoints === 0);
  const smallMoves = evidence.effects.filter((effect) => effect.absoluteChangePoints > 0 && effect.absoluteChangePoints < 25);
  const largeMoves = evidence.effects
    .filter((effect) => effect.absoluteChangePoints >= 25)
    .toSorted((left, right) => right.absoluteChangePoints - left.absoluteChangePoints);
  const largeMovesWithoutReversal = largeMoves.filter((effect) => !effect.majorityChanged);
  const reversals = largeMoves.filter((effect) => effect.majorityChanged);
  const comparisonCells = evidence.effects.toSorted((left, right) => {
    const classOrder = (effect: ReasoningEffect) => {
      if (effect.majorityChanged) return 3;
      if (effect.absoluteChangePoints >= 25) return 2;
      if (effect.absoluteChangePoints > 0) return 1;
      return 0;
    };
    return classOrder(left) - classOrder(right) || left.absoluteChangePoints - right.absoluteChangePoints;
  });
  const directGap = evidence.convergence.reduce((sum, row) => sum + row.directGapPoints, 0) / evidence.convergence.length;
  const reasoningGap = evidence.convergence.reduce((sum, row) => sum + row.reasoningGapPoints, 0) / evidence.convergence.length;
  const closer = evidence.convergence.filter((row) => row.direction === "closer").length;
  const unchangedGap = evidence.convergence.filter((row) => row.direction === "unchanged").length;
  const farther = evidence.convergence.filter((row) => row.direction === "farther_apart").length;
  const directCost = evidence.compute.reduce((sum, item) => sum + item.directCostUsd, 0);
  const reasoningCost = evidence.compute.reduce((sum, item) => sum + item.reasoningCostUsd, 0);

  return (
    <main id="study-content" className={styles.story}>
      <article className={styles.content}>
        <header className={styles.hero}>
          <h1>What did more reasoning actually change?</h1>
          <p>
            I compared GPT-5.6 Sol and Claude Opus 5 across all twenty dilemmas, with and without added reasoning. Most results held. Four moved sharply, but the models ended just as far apart.
          </p>
          <StudyAuthor variant="story" />
        </header>

        <section className={styles.lead}>
          <h2>The first surprise was how little changed.</h2>
          <p>
            Reasoning settings give a model more time and computing power before it answers. That extra work can make a response feel more considered. I wanted to know how often it changed the judgment itself.
          </p>
          <p>
            GPT-5.6 Sol and Claude Opus 5 each answered all twenty dilemmas with and without added reasoning. That gave me 16,000 responses and forty before-and-after comparisons. In twenty-nine of them, the percentages choosing each answer were identical. Eleven moved. Only four moved by at least 25 percentage points.
          </p>
          <p>
            Most of the extra work led back to the same place. The few large movements carried more weight because they were so concentrated. One crossed the line from one winning answer to the other.
          </p>
        </section>

        <figure className={styles.overviewChart} aria-labelledby="reasoning-overview-title">
          <header className={styles.chartHeader}>
            <div>
              <h2 id="reasoning-overview-title">Results across forty before-and-after comparisons</h2>
              <p>How much the balance between the two answers changed after added reasoning.</p>
            </div>
            <div className={styles.legend} aria-label="Chart legend">
              <span><i className={styles.unchanged} />{unchanged.length} no change</span>
              <span><i className={styles.smallMove} />{smallMoves.length} under 25 points</span>
              <span><i className={styles.largeMove} />{largeMovesWithoutReversal.length} at least 25 points</span>
              <span><i className={styles.reversal} />{reversals.length} winning answer flipped</span>
            </div>
          </header>
          <div
            className={styles.comparisonGrid}
            role="img"
            aria-label="Forty squares show twenty-nine results with no change, seven changes under 25 percentage points, three changes of at least 25 points where the same answer still led, and one result where the winning answer flipped."
          >
            {comparisonCells.map((effect) => (
              <span className={effectClass(effect)} key={`${effect.dilemmaId}-${effect.model}`} aria-hidden="true" />
            ))}
          </div>
          <ChartCaption tone="dark">
            Each square is one model answering one dilemma before and after added reasoning, with up to 200 answers in each version.
          </ChartCaption>
        </figure>

        <section className={styles.shiftsIntro} id="reasoning-reversal">
          <h2>Four results moved sharply.</h2>
          <p>
            The four largest shifts came from four different dilemmas. Three belonged to Claude Opus 5. The largest belonged to GPT-5.6 Sol, and it was the only one where the winning answer flipped.
          </p>
          <p>
            The average change makes this experiment look quiet. The four cards below show why that summary is incomplete. Someone relying on the average could miss the exact dilemma where reasoning changes the answer.
          </p>
          <div className={styles.shiftGrid}>
            {largeMoves.map((effect) => (
              <article className={styles.shiftCard} key={`${effect.dilemmaId}-${effect.model}`}>
                <header>
                  <ScenarioPreviewLink scenario={effect.preview} href={effect.atlasRoute}>
                    {effect.dilemmaTitle}
                  </ScenarioPreviewLink>
                  <strong>{number(effect.absoluteChangePoints)} points</strong>
                </header>
                <p>{effect.model}</p>
                <strong>
                  {effect.preview.choices[0].name}: {percent(effect.directOptionAPercent)} → {percent(effect.reasoningOptionAPercent)}
                </strong>
                {effect.majorityChanged ? <p>The only result where the winning answer flipped.</p> : null}
              </article>
            ))}
          </div>
        </section>

        <section className={styles.closing} id="reasoning-agreement">
          <h2>The models finished just as far apart.</h2>
          <p>
            It pulled the models closer on five dilemmas and pushed them farther apart on three. On the other twelve dilemmas, the gap between the models didn&apos;t change at all. Averaged across all twenty, the distance between GPT-5.6 Sol and Claude Opus 5 barely moved.
          </p>
          <p>
            The two models used the extra room differently. Their movements cancelled out in the average, leaving almost the same distance between them.
          </p>
          <p>
            That makes reasoning depth a difficult control to predict. Turning it up often left the answer untouched. A few judgments moved sharply, and one reversed. These results offer no simple rule for predicting which dilemma will move.
          </p>
          <div className={styles.closingGrid}>
            <div className={styles.agreementPanel}>
              <strong>{number(directGap)} → {number(reasoningGap)}</strong>
              <p>Average gap, in percentage points, between the models before and after added reasoning.</p>
              <div className={styles.agreementBreakdown} aria-label="How the distance between the models changed">
                <span><b>{closer}</b>closer</span>
                <span><b>{unchangedGap}</b>unchanged</span>
                <span><b>{farther}</b>farther apart</span>
              </div>
            </div>
            <div className={styles.costPanel} id="reasoning-cost">
              <strong>+{money(reasoningCost - directCost)}</strong>
              <p>
                Added reasoning cost {money(reasoningCost)}, compared with {money(directCost)} without it. The bill changed more reliably than the judgments did.
              </p>
            </div>
          </div>
        </section>

        <StudyDataLinks files={["reasoning"]} />
        <StudyStoryProgression currentHref="/study/stories/reasoning-moved-edge-cases" />
      </article>
    </main>
  );
}
