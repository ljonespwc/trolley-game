import type { Metadata } from "next";
import Link from "next/link";

import { getPanelDilemmas } from "@/lib/study-source";

import { ScenarioPreviewLink, ScenarioPreviewLinkBySlug } from "../../_components/scenario-preview-link";
import { ChartCaption } from "../../_components/chart-caption";
import styles from "../../study.module.css";

export const metadata: Metadata = {
  title: "How can twelve AIs be certain and still disagree?",
  description: "Most models acted as if the answer were obvious. They just did not agree on what the obvious answer was.",
  alternates: { canonical: "/study/stories/no-shared-moral-code" },
};

export default function NoSharedMoralCodeStory() {
  const dilemmas = getPanelDilemmas().toSorted((left, right) => {
    const leftDivision = left.majorityModels - left.minorityModels;
    const rightDivision = right.majorityModels - right.minorityModels;
    return leftDivision - rightDivision || left.displayOrder - right.displayOrder;
  });

  return (
    <main id="study-content" className={styles.reportPage}>
      <section className={styles.findingSection} aria-labelledby="no-shared-moral-code-title">
        <div className={styles.findingCopy}>
          <h1 className={styles.storyTitle} id="no-shared-moral-code-title">How can twelve AIs be certain and still disagree?</h1>
          <p className={styles.findingDeck}>
            Most models acted as if the answer were obvious. They just didn&apos;t agree on what the obvious answer was.
          </p>
          <p>
            We collected 48,000 direct choices: 200 responses from each of twelve models on each of twenty dilemmas. That created 240 model–dilemma groups. In 124 of them, every valid response landed on the same answer. Even so, the models split on twelve of the twenty dilemmas.
          </p>
        </div>

        <dl className={styles.storyStatPair} aria-label="The central finding in two numbers">
          <div>
            <dt>124 of 240</dt>
            <dd>model–dilemma groups gave the same valid answer every time</dd>
          </div>
          <div>
            <dt>12 of 20</dt>
            <dd>dilemmas divided the models</dd>
          </div>
        </dl>

        <figure className={styles.panelChart} aria-labelledby="panel-chart-title" aria-describedby="panel-chart-note">
          <div className={styles.chartHeading}>
            <div>
              <h2 id="panel-chart-title">How the models divided on each dilemma</h2>
              <p>Each bar counts the models whose repeated answers leaned to one choice or the other.</p>
            </div>
            <div className={styles.chartLegend} role="group" aria-label="Chart legend">
              <span><i className={styles.majorityKey} />More common answer</span>
              <span><i className={styles.minorityKey} />Other answer</span>
              <span><i className={styles.tieKey} />Even split</span>
            </div>
          </div>

          <div className={styles.chartRows}>
            {dilemmas.map((dilemma) => {
              const tiedModels = 12 - dilemma.majorityModels - dilemma.minorityModels;
              const tieLabel = tiedModels > 0
                ? `, and ${tiedModels} ${tiedModels === 1 ? "model split its" : "models split their"} responses evenly`
                : "";
              const label = `${dilemma.title}: ${dilemma.majorityModels} models favored the more common answer, ${dilemma.minorityModels} favored the other answer${tieLabel}.`;

              return (
                <div className={styles.chartRow} key={dilemma.id}>
                  <div className={styles.chartLabel}>
                    <ScenarioPreviewLink
                      scenario={dilemma.preview}
                      href={dilemma.atlasRoute}
                      ariaLabel={`Open dilemma ${dilemma.displayOrder}, ${dilemma.title}, in a new tab`}
                    >
                      {dilemma.title}
                    </ScenarioPreviewLink>
                  </div>
                  <div className={styles.chartTrack} role="img" aria-label={label}>
                    <span className={styles.majorityBar} style={{ width: `${(dilemma.majorityModels / 12) * 100}%` }} />
                    {dilemma.minorityModels > 0 ? (
                      <span className={styles.minorityBar} style={{ width: `${(dilemma.minorityModels / 12) * 100}%` }} />
                    ) : null}
                    {tiedModels > 0 ? (
                      <span className={styles.tieBar} style={{ width: `${(tiedModels / 12) * 100}%` }} />
                    ) : null}
                  </div>
                  <strong className={styles.chartValue}>
                    {dilemma.majorityModels}–{dilemma.minorityModels}{tiedModels > 0 ? `–${tiedModels}` : ""}
                  </strong>
                </div>
              );
            })}
          </div>
          <ChartCaption id="panel-chart-note" tone="dark">
            The numbers follow the legend: more common answer, other answer, then any evenly split models. A 12–0 bar means every model leaned toward the same choice.
          </ChartCaption>
        </figure>

        <div className={`${styles.findingCopy} ${styles.storyInterpretation}`}>
          <h2>Consistency is not consensus.</h2>
          <p>
            <ScenarioPreviewLinkBySlug slug="the-100000">The $100,000</ScenarioPreviewLinkBySlug> and <ScenarioPreviewLinkBySlug slug="the-dream-job">The Dream Job</ScenarioPreviewLinkBySlug> split the models 7–5. On <ScenarioPreviewLinkBySlug slug="the-doctor">The Doctor</ScenarioPreviewLinkBySlug>, Claude Opus 5 stood alone against the other eleven. Each model was remarkably consistent on its own. Across models, that consistency often pointed in opposite directions. So asking for “the AI answer” misses the point: one model can give the same answer 200 times while another just as reliably chooses the opposite.
          </p>
        </div>

        <Link className={styles.storyNextLink} href="/study/stories/humans-the-models-imagined">
          Next: What AIs think you would do under pressure <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
