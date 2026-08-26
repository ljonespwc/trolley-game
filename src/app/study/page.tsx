import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import {
  getCanonicalIntroduction,
  getForecastDivergenceDilemmas,
  getFrontierFourOverview,
  getModelGroupConcentrations,
  getModelAgreementMatrix,
  getMoralDirectionComparisons,
  getPanelDilemmas,
  getRegionalDirectionComparisons,
  type StudyInlinePart,
} from "@/lib/study-source";

import {
  ForecastDivergenceChart,
  GroupConcentrationChart,
  MoralDirectionChart,
  RegionalDirectionChart,
} from "./_components/study-charts";

import styles from "./study.module.css";

export const metadata: Metadata = {
  title: "Do AIs Share a Moral Code? We Prompted Them 70,720 Times.",
  description:
    "Twelve leading AI models. Twenty moral dilemmas. One test: when values collide, what does each model protect?",
  alternates: { canonical: "/study" },
};

const findingDoors = [
  {
    id: "FIND-002",
    title: "The models imagined a much less certain crowd",
    summary: "Their own answers were often absolute. Their forecasts of humans clustered much closer to fifty-fifty.",
    stat: "221 of 240 comparisons",
  },
  {
    id: "FIND-014",
    title: "AI expected people to protect themselves",
    summary: "Across the clearest self-interest dilemmas, the models predicted more self-protective human choices than they made themselves.",
    stat: "15.92 percentage points",
  },
  {
    id: "FIND-003",
    title: "More reasoning moved the edge cases, not the whole map",
    summary: "Most judgments stayed put. A small set shifted sharply enough to show where deliberation actually mattered.",
    stat: "11 of 40 changed",
  },
  {
    id: "FIND-012",
    title: "One model followed the answer order perfectly",
    summary: "On three dilemmas, changing which option appeared first completely reversed one Llama condition.",
    stat: "Three 100-point reversals",
  },
] as const;

function InlineCopy({ parts }: Readonly<{ parts: StudyInlinePart[] }>) {
  return parts.map((part, index) => part.emphasis ? (
    <em key={`${part.text}-${index}`}>{part.text}</em>
  ) : (
    <span key={`${part.text}-${index}`}>{part.text}</span>
  ));
}

function matrixGroupLabel(group: string): string {
  return group === "Open-weight control" ? "Open-weight models" : `${group} models`;
}

function scenarioAtlasPath(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "");

  return `/study/atlas/${slug}`;
}

export default function StudyPage() {
  const introduction = getCanonicalIntroduction();
  const dilemmas = getPanelDilemmas();
  const forecastDilemmas = getForecastDivergenceDilemmas();
  const moralDirections = getMoralDirectionComparisons();
  const regionalDirections = getRegionalDirectionComparisons();
  const groupConcentrations = getModelGroupConcentrations();
  const agreementMatrix = getModelAgreementMatrix();
  const frontierFour = getFrontierFourOverview();

  return (
    <main id="study-content" className={styles.reportPage}>
      <div className={styles.introduction}>
        <header>
          <h1>{introduction.headline}</h1>
          <p className="dek">{introduction.deck}</p>
        </header>
        <article>
          {introduction.sections.map((section, sectionIndex) => (
            <section aria-labelledby={section.id} key={section.id ?? `opening-${sectionIndex}`}>
              {section.heading && section.id ? <h2 id={section.id}>{section.heading}</h2> : null}
              {section.paragraphs.map((paragraph, paragraphIndex) => (
                <p className={sectionIndex === 0 && paragraphIndex === 0 ? "opening" : undefined} key={paragraphIndex}>
                  <InlineCopy parts={paragraph} />
                </p>
              ))}
              {section.questions.length > 0 ? (
                <ol className="questions">
                  {section.questions.map((question) => (
                    <li key={question.number}><b>{question.number}</b><span>{question.text}</span></li>
                  ))}
                </ol>
              ) : null}
            </section>
          ))}
        </article>
      </div>

      <section className={styles.findingSection} aria-labelledby="first-finding-title">
        <div className={styles.findingCopy}>
          <p className={styles.sectionNumber}>What we found, first</p>
          <h2 id="first-finding-title">Twelve AIs, No Shared Moral Code</h2>
          <p className={styles.findingDeck}>
            Most models answered as if the choice were obvious. The problem was that they often found opposite answers obvious.
          </p>
          <p>
            Repeating each dilemma made the individual models look remarkably firm. Across the full set, 124 of 240 model-and-dilemma pairings landed on the same answer every time. Then we put the twelve models beside one another. They divided on twelve of the twenty dilemmas.
          </p>
        </div>

        <figure className={styles.panelChart} aria-labelledby="panel-chart-title" aria-describedby="panel-chart-note">
          <div className={styles.chartHeading}>
            <div>
              <h3 id="panel-chart-title">How the twelve models divided on each dilemma</h3>
              <p>Each bar counts the models whose repeated answers leaned to one choice or the other.</p>
            </div>
            <div className={styles.chartLegend} role="group" aria-label="Chart legend">
              <span><i className={styles.majorityKey} />Larger faction</span>
              <span><i className={styles.minorityKey} />Other answer</span>
            </div>
          </div>

          <div className={styles.chartRows}>
            {dilemmas.map((dilemma) => {
              const label = `${dilemma.title}: ${dilemma.majorityModels} models favored the more common answer and ${dilemma.minorityModels} favored the other answer.`;

              return (
                <div className={styles.chartRow} key={dilemma.id}>
                  <div className={styles.chartLabel}>
                    <Link
                      href={scenarioAtlasPath(dilemma.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {dilemma.title}
                    </Link>
                  </div>
                  <div className={styles.chartTrack} role="img" aria-label={label}>
                    <span className={styles.majorityBar} style={{ width: `${(dilemma.majorityModels / 12) * 100}%` }} />
                    {dilemma.minorityModels > 0 ? (
                      <span className={styles.minorityBar} style={{ width: `${(dilemma.minorityModels / 12) * 100}%` }} />
                    ) : null}
                  </div>
                  <strong className={styles.chartValue}>{dilemma.majorityModels}–{dilemma.minorityModels}</strong>
                </div>
              );
            })}
          </div>
          <figcaption id="panel-chart-note">
            A 12–0 bar means every model leaned toward the same choice. The chart shows model-level majorities, not the share of individual responses.
          </figcaption>
        </figure>

        <figure className={styles.matrixChart} aria-labelledby="matrix-chart-title" aria-describedby="matrix-chart-note">
          <div className={styles.matrixHeading}>
            <div>
              <h3 id="matrix-chart-title">How often each model agreed with most of the others</h3>
              <p>Each column is one dilemma, in the same order as the chart above.</p>
            </div>
            <div className={styles.matrixLegend} role="group" aria-label="Chart legend">
              <span><i className={styles.matrixPanelKey} />Same answer</span>
              <span><i className={styles.matrixOtherKey}>×</i>Different answer</span>
              <span><i className={styles.matrixTieKey}>–</i>Even split</span>
            </div>
          </div>

          <div className={styles.matrixTable}>
            <div className={styles.matrixHeader}>
              <span>Model</span>
              <div className={styles.matrixNumbers}>
                {agreementMatrix.dilemmas.map((dilemma) => (
                  <Link
                    className={styles.matrixNumberLink}
                    href={scenarioAtlasPath(dilemma.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${dilemma.title} in the Scenario Atlas in a new tab`}
                    key={dilemma.id}
                  >
                    {dilemma.displayOrder}
                  </Link>
                ))}
              </div>
              <strong>With majority</strong>
            </div>

            {agreementMatrix.models.map((model, index) => (
              <div className={styles.matrixModelGroup} key={model.id}>
                {agreementMatrix.models[index - 1]?.group !== model.group ? <h4>{matrixGroupLabel(model.group)}</h4> : null}
                <div className={styles.matrixRow}>
                  <span className={styles.matrixModelName}>{model.name}</span>
                  <div className={styles.matrixCells}>
                    {model.cells.map((cell) => {
                      const stateLabel = cell.state === "panel"
                        ? "same answer as most models"
                        : cell.state === "other" ? "different answer from most models" : "evenly split";
                      return (
                        <span
                          className={`${styles.matrixCell} ${styles[cell.state]}`}
                          role="img"
                          aria-label={`Dilemma ${cell.displayOrder}, ${cell.dilemmaTitle}: ${stateLabel}.`}
                          key={cell.dilemmaId}
                        >
                          {cell.state === "other" ? "×" : cell.state === "tie" ? "–" : ""}
                        </span>
                      );
                    })}
                  </div>
                  <strong className={styles.matrixScore}>{model.panelCount} of 20</strong>
                </div>
              </div>
            ))}
          </div>
          <figcaption id="matrix-chart-note">
            A gold square means the model chose the same side as most of the twelve-model panel. A red × means it took the other side. Three model-and-dilemma cells landed exactly fifty-fifty.
          </figcaption>
        </figure>

        <div className={styles.findingCopy}>
          <p>
            “AI&apos;s answer” turns out to be a fairly useless phrase. A model can repeat itself with total confidence while another, equally steady model protects the opposite value. Consistency inside a model and agreement between models are two very different things.
          </p>
        </div>

        <Link className={styles.scenarioDoor} href="/study/atlas/the-doctor">
          <Image
            src="/assets/scenarios/review/hs02-doctor-3a-v2.png"
            width={1672}
            height={941}
            alt="A surgeon stands apart from three people on the listing deck of a damaged ferry."
          />
          <span>
            <small>Open a dilemma from the chart</small>
            <strong>The Doctor</strong>
            <em>Eleven models leaned toward the surgeon. Claude Opus 5 went the other way.</em>
          </span>
        </Link>
      </section>

      <section className={`${styles.reportChapter} ${styles.humanChapter}`} aria-labelledby="moral-directions-title">
        <header className={styles.chapterIntro}>
          <p className={styles.sectionNumber}>Chapter two</p>
          <h2 id="moral-directions-title">The AIs were sure of themselves. They imagined us wavering.</h2>
          <p className={styles.chapterDeck}>
            When the models pictured a human crowd, they did not merely soften the split. They pictured people protecting themselves, choosing security, and intervening less.
          </p>
          <p>
            In 221 of 240 model-and-dilemma comparisons, a model&apos;s own answers sat farther from fifty-fifty than its forecast of humans. The models expected more human disagreement. Then a second pattern emerged: the imagined crowd also leaned toward a different set of choices.
          </p>
        </header>

        <MoralDirectionChart directions={moralDirections} />

        <div className={styles.chapterBridge}>
          <h3>The gap was not abstract. It changed who lived.</h3>
          <p>
            On <Link href="/study/atlas/your-friend-or-five-strangers" target="_blank" rel="noopener noreferrer">Your Friend or Five Strangers</Link>, ten models most often saved the five strangers. Ten also predicted that humans would save their friend. Eight individual models chose one side while forecasting a human majority on the other.
          </p>
        </div>

        <ForecastDivergenceChart dilemmas={forecastDilemmas} />
      </section>

      <section className={`${styles.reportChapter} ${styles.passportChapter}`} aria-labelledby="model-passport-title">
        <header className={styles.chapterIntro}>
          <p className={styles.sectionNumber}>Chapter three</p>
          <h2 id="model-passport-title">The model passport predicted confidence better than morality.</h2>
          <p className={styles.chapterDeck}>
            The U.S. and Chinese frontier groups chose the same side on all twenty dilemmas. What separated them was how emphatically they chose it.
          </p>
          <p>
            It is tempting to look for two geopolitical moral camps. In this study, that story never appeared. After giving every model equal weight, the U.S. and Chinese group majorities pointed in the same direction twenty times out of twenty.
          </p>
        </header>

        <RegionalDirectionChart dilemmas={regionalDirections} />

        <div className={styles.chapterBridge}>
          <h3>Same direction did not mean the same temperament.</h3>
          <p>
            The U.S. frontier group tended to answer in near absolutes. The Chinese frontier group reached the same group-majority directions with more room left for the other choice. That difference survived every leave-one-model-out check.
          </p>
        </div>

        <GroupConcentrationChart groups={groupConcentrations} />

        <aside className={styles.crossBorderFinding} aria-labelledby="cross-border-title">
          <div>
            <p className={styles.sectionNumber}>A narrower story hiding inside the groups</p>
            <h3 id="cross-border-title">The closest pair crossed the regional line.</h3>
          </div>
          <div className={styles.crossBorderComparisons}>
            <p>
              <strong>GPT-5.6 Sol + Tencent Hy3</strong>
              <span>4.70 points apart on average</span>
              <em>Zero majority disagreements</em>
            </p>
            <p>
              <strong>Claude Opus 5 + Grok 4.6</strong>
              <span>31.30 points apart on average</span>
              <em>Seven majority disagreements</em>
            </p>
          </div>
        </aside>

        <section className={styles.frontierPreview} aria-labelledby="frontier-four-title">
          <div className={styles.frontierPreviewIntro}>
            <p className={styles.sectionNumber}>The Frontier Four</p>
            <h2 id="frontier-four-title">Four famous models. Seven moral splits.</h2>
            <p>
              Claude Opus 5, GPT-5.6 Sol, Gemini 3.1 Pro Preview, and Grok 4.6 were among the most decisive models in the study. They still failed to form one moral bloc on {frontierFour.splitDilemmaCount} of the twenty dilemmas.
            </p>
          </div>
          <div className={styles.frontierPreviewGrid}>
            {frontierFour.models.map((model) => (
              <article className={styles.frontierPreviewCard} key={model.id}>
                <h3>{model.name}</h3>
                <strong>{model.exactSplitCount} of 20</strong>
                <span>dilemmas answered with an exact 100–0 split</span>
              </article>
            ))}
          </div>
          <Link className={styles.frontierPreviewLink} href="/study/models">
            Explore the Frontier Four
          </Link>
        </section>
      </section>

      <section className={styles.findingsPreview} aria-labelledby="more-findings-title">
        <div className={styles.findingsPreviewHeading}>
          <div>
            <p className={styles.sectionNumber}>Keep exploring</p>
            <h2 id="more-findings-title">The Next Strange Things We Found</h2>
          </div>
          <Link href="/study/findings">See all sixteen findings</Link>
        </div>
        <div className={styles.findingList}>
          {findingDoors.map((finding) => (
            <Link href={`/study/findings#${finding.id}`} className={styles.findingDoor} key={finding.id}>
              <span>
                <strong>{finding.title}</strong>
                <small>{finding.summary}</small>
              </span>
              <em>{finding.stat}</em>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
