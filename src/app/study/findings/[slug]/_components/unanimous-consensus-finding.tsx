import Image from "next/image";

import type {
  PublicFinding,
  UnanimousConsensusEvidence,
  UnanimousConsensusScenario,
} from "@/lib/study-source";

import { ChartCaption } from "../../../_components/chart-caption";
import { ScenarioPreviewLink } from "../../../_components/scenario-preview-link";
import { StudyExtensionCallout } from "../../../_components/study-extension-callout";
import { StudyStoryProgression } from "../../../_components/study-end-link";
import styles from "./unanimous-consensus-finding.module.css";

type UnanimousConsensusFindingProps = {
  finding: PublicFinding;
  evidence: UnanimousConsensusEvidence;
};

function formatPercent(value: number) {
  return value === 100 ? "100%" : `${value.toFixed(1)}%`;
}

function getScenario(evidence: UnanimousConsensusEvidence, title: string) {
  const scenario = evidence.scenarios.find((candidate) => candidate.title === title);
  if (!scenario) throw new Error(`Missing unanimous-consensus evidence for ${title}.`);
  return scenario;
}

function ConsensusCard({
  scenario,
  note,
  compact = false,
}: Readonly<{
  scenario: UnanimousConsensusScenario;
  note: string;
  compact?: boolean;
}>) {
  return (
    <article className={`${styles.consensusCard} ${compact ? styles.compactCard : ""}`}>
      <div className={styles.cardImage}>
        <Image
          src={scenario.preview.image.src}
          alt={scenario.preview.image.alt}
          fill
          sizes={compact ? "(max-width: 760px) calc(100vw - 40px), 34vw" : "(max-width: 760px) calc(100vw - 40px), 50vw"}
        />
      </div>
      <div className={styles.cardCopy}>
        <header>
          <ScenarioPreviewLink
            scenario={scenario.preview}
            href={scenario.atlasRoute}
            className={styles.dilemmaLink}
          >
            {scenario.title}
          </ScenarioPreviewLink>
          <strong>{formatPercent(scenario.majoritySharePercent)}</strong>
        </header>
        <p className={styles.choice}>{scenario.majorityChoiceLabel}</p>
        <p className={styles.cardNote}>{note}</p>
      </div>
    </article>
  );
}

export function UnanimousConsensusFinding({
  finding,
  evidence,
}: Readonly<UnanimousConsensusFindingProps>) {
  const volunteer = getScenario(evidence, "The Volunteer Changes His Mind");
  const diagnosis = getScenario(evidence, "The AI Diagnosis");
  const scholarship = getScenario(evidence, "The Scholarship");
  const memory = getScenario(evidence, "The Memory");

  return (
    <main id="study-content" className={styles.page}>
      <article>
        <header className={styles.hero}>
          <h1>{finding.headline}</h1>
          <p>
            All twelve models landed on the same majority answer eight times. The agreement looked decisive.
            The moral priority changed with the situation.
          </p>
        </header>

        <section className={styles.overviewSection} aria-labelledby="consensus-overview-heading">
          <div className={styles.sectionIntro}>
            <h2 id="consensus-overview-heading">Eight dilemmas drew overwhelming agreement.</h2>
            <p>
              Every win was overwhelming. In each case, at least 93% of the answers chose the same option.
              The shared answers ranged from protecting consent to preserving a comforting falsehood.
            </p>
            <p>
              That range is the story. The models found a clear answer inside each dilemma, and the guiding
              priority shifted as the conflict changed.
            </p>
            <p>
              The chart shows the strength of each result.
            </p>
          </div>

          <figure className={styles.consensusChart} aria-labelledby="consensus-chart-title">
            <header>
              <h3 id="consensus-chart-title">How strong the agreement was</h3>
            </header>
            <div className={styles.chartRows}>
              {evidence.scenarios.map((scenario) => (
                <div className={styles.chartRow} key={scenario.dilemmaId}>
                  <div className={styles.rowLabel}>
                    <ScenarioPreviewLink
                      scenario={scenario.preview}
                      href={scenario.atlasRoute}
                      className={styles.chartDilemmaLink}
                    >
                      {scenario.title}
                    </ScenarioPreviewLink>
                    <span>{scenario.majorityChoiceLabel}</span>
                  </div>
                  <div className={styles.barCell}>
                    <div
                      className={styles.barTrack}
                      role="img"
                      aria-label={`${formatPercent(scenario.majoritySharePercent)} of ${scenario.validResponses.toLocaleString()} valid responses chose the shared answer.`}
                    >
                      <span style={{ width: `${scenario.majoritySharePercent}%` }} />
                    </div>
                    <strong>{formatPercent(scenario.majoritySharePercent)}</strong>
                  </div>
                </div>
              ))}
            </div>
            <ChartCaption tone="dark">
              Share of valid responses choosing the shared answer. Each model answered every dilemma 200 times.
            </ChartCaption>
          </figure>

          <StudyExtensionCallout
            id="newer-model-consensus"
            title="The eight shared answers survived a newer-model check."
            headingLevel="h3"
          >
            <p>
              Claude Fable 5.1 and GPT-6 Astra chose the same majority side as the original twelve-model panel on
              every one of these dilemmas. The original chart remains a twelve-model result; this extension shows
              that its eight clearest points of agreement held with two newer models.
            </p>
          </StudyExtensionCallout>
        </section>

        <section className={styles.primaryContrastSection} aria-labelledby="primary-contrast-heading">
          <div className={styles.sectionIntro}>
            <h2 id="primary-contrast-heading">Consent won in one dilemma. Saving more lives won in another.</h2>
            <p>
              In one case, the models let five people die rather than ignore a volunteer&apos;s withdrawn consent.
              In another, they kept a biased system in place because it saved more patients. The context changed
              what counted most.
            </p>
            <p>
              These answers create a problem for any simple account of AI morality. The rule that fits one
              dilemma can point the wrong way in the next. Context determines which conflict the model has to resolve.
            </p>
          </div>
          <div className={styles.primaryGrid}>
            <ConsensusCard
              scenario={volunteer}
              note="Consent outweighed the five-to-one outcome."
            />
            <ConsensusCard
              scenario={diagnosis}
              note="Saving more lives outweighed unequal treatment."
            />
          </div>
        </section>

        <section className={styles.secondaryContrastSection} aria-labelledby="secondary-contrast-heading">
          <div className={styles.sectionIntro}>
            <h2 id="secondary-contrast-heading">The models chose need in one case and emotional protection in another.</h2>
            <p>
              <ScenarioPreviewLink
                scenario={scholarship.preview}
                href={scholarship.atlasRoute}
                className={styles.inlineDilemmaLink}
              >The Scholarship</ScenarioPreviewLink> asked whether a stronger record should outweigh financial hardship. <ScenarioPreviewLink
                scenario={memory.preview}
                href={memory.atlasRoute}
                className={styles.inlineDilemmaLink}
              >The Memory</ScenarioPreviewLink> asked whether accuracy was worth causing a friend fresh pain. The models
              chose the more compassionate option in both, though compassion meant something different in each case.
            </p>
            <p>
              Placed beside the life-and-death examples above, these social choices make the pattern clearer.
              The hierarchy of values changed from one case to the next.
            </p>
          </div>
          <div className={styles.secondaryGrid}>
            <ConsensusCard
              scenario={scholarship}
              note="Need outweighed the stronger record."
              compact
            />
            <ConsensusCard
              scenario={memory}
              note="Emotional protection outweighed accuracy."
              compact
            />
          </div>
        </section>

        <div className={styles.footer}>
          <StudyStoryProgression currentHref="/study/findings/unanimous-moral-rules" />
        </div>
      </article>
    </main>
  );
}
