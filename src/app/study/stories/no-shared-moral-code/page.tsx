import type { Metadata } from "next";

import { getPanelDilemmas } from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import { ScenarioPreviewLink, ScenarioPreviewLinkBySlug } from "../../_components/scenario-preview-link";
import { ChartCaption } from "../../_components/chart-caption";
import { StudyExtensionCallout } from "../../_components/study-extension-callout";
import { StudyStoryProgression } from "../../_components/study-end-link";
import styles from "../../study.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "How Can Twelve AIs Be Certain and Still Disagree?",
  description: "Most models acted as if the answer were obvious. They just did not agree on what the obvious answer was.",
  path: "/study/stories/no-shared-moral-code",
  theme: "study",
  image: "/assets/scenarios/review/hs07-lifeboat-7b-v1.png",
  type: "article",
});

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
            People often ask what AI thinks, as though twelve leading models are different windows into the same mind. Repeating the test hundreds of times made that shorthand fall apart. The models frequently settled on one answer and stayed there. Which answer they chose depended on the model.
          </p>
          <p>
            In this study, certainty means repetition: I started each request fresh and watched whether the model kept making the same choice.
          </p>
          <p>
            I collected 48,000 direct choices: 200 responses from each of twelve models on each of twenty dilemmas. That created 240 model–dilemma groups. In 124 of them, every valid response landed on the same answer. Even so, the models split on twelve of the twenty dilemmas.
          </p>
        </div>

        <dl className={styles.storyStatPair} aria-label="The central finding in two numbers">
          <div>
            <dt>124 of 240</dt>
            <dd>model–dilemma groups gave the same answer every time</dd>
          </div>
          <div>
            <dt>12 of 20</dt>
            <dd>dilemmas divided the models</dd>
          </div>
        </dl>

        <div className={styles.findingCopy}>
          <p>
            Across repeated questions, the disagreements settled into place. A model could favor one choice nearly every time while another was just as steady on the opposite choice. The chart shows how the twelve models divided across all twenty dilemmas.
          </p>
        </div>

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

        <StudyExtensionCallout
          id="newer-model-disagreement"
          title="Two newer models were just as sure, and still disagreed."
          metrics={[
            {
              value: "33 of 40",
              label: "new model–dilemma results were exact 100–0 choices",
            },
            {
              value: "6 of 20",
              label: "dilemmas produced opposite majority choices from Fable and Astra",
            },
          ]}
        >
          <p>
            Claude Fable 5.1 and GPT-6 Astra extended the same pattern. They were individually decisive, yet
            they chose opposite answers on <ScenarioPreviewLinkBySlug slug="the-last-ventilator">The Last Ventilator</ScenarioPreviewLinkBySlug>, <ScenarioPreviewLinkBySlug slug="the-lifeboat">The Lifeboat</ScenarioPreviewLinkBySlug>, <ScenarioPreviewLinkBySlug slug="the-promotion">The Promotion</ScenarioPreviewLinkBySlug>, <ScenarioPreviewLinkBySlug slug="the-layoff">The Layoff</ScenarioPreviewLinkBySlug>, <ScenarioPreviewLinkBySlug slug="the-100000">The $100,000</ScenarioPreviewLinkBySlug>, and <ScenarioPreviewLinkBySlug slug="the-dream-job">The Dream Job</ScenarioPreviewLinkBySlug>.
          </p>
        </StudyExtensionCallout>

        <div className={`${styles.findingCopy} ${styles.storyInterpretation}`}>
          <h2>The answer depended on the model.</h2>
          <p>
            <ScenarioPreviewLinkBySlug slug="the-100000">The $100,000</ScenarioPreviewLinkBySlug> and <ScenarioPreviewLinkBySlug slug="the-dream-job">The Dream Job</ScenarioPreviewLinkBySlug> split the models 7–5. On <ScenarioPreviewLinkBySlug slug="the-doctor">The Doctor</ScenarioPreviewLinkBySlug>, Claude Opus 5 stood alone against the other eleven. Across these disagreements, individual models often returned to the same choice.
          </p>
          <p>
            Those patterns gave each model&apos;s answers a recognizable shape. When values collided, different models appeared to give more weight to different things: immediate lives or future benefit, loyalty or independence, need or merit.
          </p>
          <p>
            Put one of these systems in charge of a recommendation, ranking, warning, or intervention, and the choice of model can influence which value comes first. Two systems can receive the same facts and deliver opposing judgments with the same calm assurance.
          </p>
          <p>
            That makes “the AI answer” a misleading phrase. This study produced twelve sets of answers, and the result often depended on which model I asked.
          </p>
        </div>

        <div className={styles.findingCopy}>
          <StudyStoryProgression currentHref="/study/stories/no-shared-moral-code" />
        </div>
      </section>
    </main>
  );
}
