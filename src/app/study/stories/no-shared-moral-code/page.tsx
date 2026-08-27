import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { getModelAgreementMatrix, getPanelDilemmas } from "@/lib/study-source";

import styles from "../../study.module.css";

export const metadata: Metadata = {
  title: "How can twelve AIs be certain and still disagree?",
  description: "The models usually answered with confidence. They still divided on twelve of twenty moral dilemmas.",
  alternates: { canonical: "/study/stories/no-shared-moral-code" },
};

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

export default function NoSharedMoralCodeStory() {
  const dilemmas = getPanelDilemmas();
  const agreementMatrix = getModelAgreementMatrix();

  return (
    <main id="study-content" className={styles.reportPage}>
      <section className={styles.findingSection} aria-labelledby="no-shared-moral-code-title">
        <div className={styles.findingCopy}>
          <h1 className={styles.storyTitle} id="no-shared-moral-code-title">How can twelve AIs be certain and still disagree?</h1>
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
              <h2 id="panel-chart-title">How the twelve models divided on each dilemma</h2>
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
                    <Link href={scenarioAtlasPath(dilemma.title)} target="_blank" rel="noopener noreferrer">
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
              <h2 id="matrix-chart-title">How often each model agreed with most of the others</h2>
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
                {agreementMatrix.models[index - 1]?.group !== model.group ? <h3>{matrixGroupLabel(model.group)}</h3> : null}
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
            sizes="(max-width: 760px) 100vw, 75vw"
            alt="A surgeon stands apart from three people on the listing deck of a damaged ferry."
          />
          <span>
            <small>Open a dilemma from the chart</small>
            <strong>The Doctor</strong>
            <em>Eleven models leaned toward the surgeon. Claude Opus 5 went the other way.</em>
          </span>
        </Link>
      </section>
    </main>
  );
}
