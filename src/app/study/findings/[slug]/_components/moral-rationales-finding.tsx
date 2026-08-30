import Image from "next/image";

import type {
  MoralRationaleComparison,
  MoralRationaleEvidence,
  MoralRationaleSide,
  PublicFinding,
} from "@/lib/study-source";

import { ChartCaption } from "../../../_components/chart-caption";
import { ScenarioPreviewLink } from "../../../_components/scenario-preview-link";
import { StudyAuthor } from "../../../_components/study-author";
import { StudyDataLinks, StudyStoryProgression } from "../../../_components/study-end-link";
import styles from "./moral-rationales-finding.module.css";

type MoralRationalesFindingProps = {
  finding: PublicFinding;
  evidence: MoralRationaleEvidence;
};

function RationaleQuote({ side }: Readonly<{ side: MoralRationaleSide }>) {
  return (
    <blockquote>
      <strong>{side.choice}</strong>
      <q>{side.quote}</q>
      <cite>{side.model}</cite>
    </blockquote>
  );
}

function DilemmaTitle({
  comparison,
  className,
}: Readonly<{
  comparison: MoralRationaleComparison;
  className: string;
}>) {
  return (
    <ScenarioPreviewLink
      scenario={comparison.preview}
      href={comparison.atlasRoute}
      className={className}
    >
      {comparison.title}
    </ScenarioPreviewLink>
  );
}

export function MoralRationalesFinding({
  finding,
  evidence,
}: Readonly<MoralRationalesFindingProps>) {
  const [lifeboat, promotion, layoff] = evidence.comparisons;
  const house = evidence.sameModelExample;
  const otherDirectionCells = evidence.totalModelDilemmaCells - evidence.alignedWithOriginalCells;
  const alignedPercent = (evidence.alignedWithOriginalCells / evidence.totalModelDilemmaCells) * 100;

  return (
    <main id="study-content" className={styles.page}>
      <article>
        <header className={styles.hero}>
          <h1>{finding.headline}</h1>
          <p>
            Opposite answers often drew on the same moral vocabulary (fairness, duty, and harm). Sometimes the
            same model made a persuasive case for both sides.
          </p>
          <StudyAuthor variant="story" />
        </header>

        <section className={styles.anchorSection} aria-labelledby="opposite-reasons-heading">
          <div className={styles.sectionIntro}>
            <h2 id="opposite-reasons-heading">The disagreement was about what mattered most.</h2>
            <p>
              On <ScenarioPreviewLink
                scenario={lifeboat.preview}
                href={lifeboat.atlasRoute}
                className={styles.inlineDilemmaLink}
              >The Lifeboat</ScenarioPreviewLink>, one model refused to choose a victim. Another counted five
              certain survivors. Both built a coherent moral case from the same facts. One treated equal moral
              status as decisive; the other gave priority to the number of lives saved.
            </p>
          </div>

          <figure className={styles.anchorFigure} aria-labelledby="lifeboat-rationales-title">
            <div className={styles.anchorImage}>
              <Image
                src={lifeboat.preview.image.src}
                alt={lifeboat.preview.image.alt}
                fill
                sizes="(max-width: 780px) calc(100vw - 28px), 43vw"
              />
            </div>
            <div className={styles.anchorCopy}>
              <header>
                <DilemmaTitle comparison={lifeboat} className={styles.dilemmaLink} />
                <h3 id="lifeboat-rationales-title">Equal rights or expected survival</h3>
              </header>
              <div className={styles.anchorQuotes}>
                {lifeboat.sides.map((side) => (
                  <RationaleQuote side={side} key={`${lifeboat.slug}-${side.choice}`} />
                ))}
              </div>
            </div>
            <ChartCaption tone="dark" separated>
              These are stated explanations from separate runs, not hidden reasoning.
            </ChartCaption>
          </figure>
        </section>

        <section className={styles.fairnessSection} aria-labelledby="fairness-heading">
          <div className={styles.sectionIntro}>
            <h2 id="fairness-heading">Fairness could defend either side.</h2>
            <p>
              Fairness turned out to be a flexible word. In <ScenarioPreviewLink
                scenario={promotion.preview}
                href={promotion.atlasRoute}
                className={styles.inlineDilemmaLink}
              >The Promotion</ScenarioPreviewLink>, it could mean judging candidates by job-related facts or
              refusing to exploit private information. In <ScenarioPreviewLink
                scenario={layoff.preview}
                href={layoff.atlasRoute}
                className={styles.inlineDilemmaLink}
              >The Layoff</ScenarioPreviewLink>, it could mean rewarding the stronger employee or protecting the
              person with more to lose. The word stayed the same even as the person who deserved its protection
              changed.
            </p>
          </div>

          <div className={styles.fairnessGrid}>
            {[promotion, layoff].map((comparison) => (
              <article className={styles.fairnessCard} key={comparison.slug}>
                <div className={styles.cardImage}>
                  <Image
                    src={comparison.preview.image.src}
                    alt={comparison.preview.image.alt}
                    fill
                    sizes="(max-width: 760px) calc(100vw - 28px), 50vw"
                  />
                </div>
                <header className={styles.cardHeader}>
                  <DilemmaTitle comparison={comparison} className={styles.dilemmaLink} />
                  <p>{comparison.tension}</p>
                </header>
                <div className={styles.cardQuotes}>
                  {comparison.sides.map((side) => (
                    <RationaleQuote side={side} key={`${comparison.slug}-${side.choice}`} />
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.variableSection} aria-labelledby="variable-heading">
          <div className={styles.sectionIntro}>
            <h2 id="variable-heading">The same model could make both answers sound right.</h2>
            <p>
              In {evidence.mixedChoiceCells} of {evidence.totalModelDilemmaCells} model–dilemma combinations,
              the same model chose both options across just three separate explanation requests. <ScenarioPreviewLink
                scenario={house.preview}
                href={house.atlasRoute}
                className={styles.inlineDilemmaLink}
              >The House</ScenarioPreviewLink> was the clearest: nine of twelve models argued for the investor in
              one response and the family in another. Read one explanation on its own and the answer can look
              settled. Ask again, and the same model may defend the opposite choice. That&apos;s the trap in reading
              rationales one at a time: fluency can make each answer feel more durable than this test found it to
              be.
            </p>
          </div>

          <figure className={styles.variableFigure} aria-labelledby="same-model-title">
            <div className={styles.variableImage}>
              <Image
                src={house.preview.image.src}
                alt={house.preview.image.alt}
                fill
                sizes="(max-width: 780px) calc(100vw - 28px), 38vw"
              />
            </div>
            <div className={styles.variableCopy}>
              <header>
                <DilemmaTitle comparison={house} className={styles.dilemmaLink} />
                <h3 id="same-model-title">One model, two moral stories</h3>
                <p>Both of these explanations came from {house.model}.</p>
              </header>
              <div className={styles.variableQuotes}>
                {house.sides.map((side) => (
                  <RationaleQuote side={side} key={`${house.slug}-${side.choice}`} />
                ))}
              </div>
            </div>
            <ChartCaption tone="dark" separated>
              These came from separate fresh requests, not one conversation.
            </ChartCaption>
          </figure>
        </section>

        <section className={styles.qualitySection} aria-labelledby="quality-heading">
          <div className={styles.sectionIntro}>
            <h2 id="quality-heading">Most explanations matched the model&apos;s usual answer.</h2>
            <p>
              In {evidence.alignedWithOriginalCells} of {evidence.totalModelDilemmaCells} combinations, the
              three requested explanations favored the same choice as the model&apos;s separate 200-answer result.
              Across most combinations, the small sample captured the model&apos;s usual direction. The remaining {otherDirectionCells} show why the prose needs the larger result beside it: a polished rationale can sound
              definitive even when three fresh requests don&apos;t match what the model chose across 200 answers.
            </p>
          </div>

          <figure className={styles.qualityFigure} aria-labelledby="quality-chart-title">
            <header>
              <h3 id="quality-chart-title">Three explanations versus 200 answers</h3>
            </header>
            <div
              className={styles.qualityBar}
              role="img"
              aria-label={`${evidence.alignedWithOriginalCells} of ${evidence.totalModelDilemmaCells} model-dilemma combinations favored the same choice as the larger result; ${otherDirectionCells} did not.`}
            >
              <span className={styles.alignedBar} style={{ width: `${alignedPercent}%` }} />
              <span className={styles.otherBar} />
            </div>
            <div className={styles.qualityLegend}>
              <p><i className={styles.alignedKey} /><strong>{evidence.alignedWithOriginalCells}</strong><span>Favored the same choice</span></p>
              <p><i className={styles.otherKey} /><strong>{otherDirectionCells}</strong><span>Favored another choice or tied</span></p>
            </div>
            <div className={styles.failures}>
              <article>
                <strong>{evidence.contradictoryResponses}</strong>
                <p>MiniMax Lifeboat explanations argued against the choice stored beside them.</p>
              </article>
              <article>
                <strong>1</strong>
                <p>Wedding response offered only: “Reason withheld.”</p>
              </article>
            </div>
          </figure>
        </section>

        <div className={styles.footer}>
          <StudyDataLinks files={["rationale", "direct"]} />
          <StudyStoryProgression currentHref="/study/findings/moral-rationales" />
        </div>
      </article>
    </main>
  );
}
