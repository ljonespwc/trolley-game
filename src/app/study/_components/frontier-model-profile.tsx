import Image from "next/image";
import Link from "next/link";

import {
  getFrontierModelProfile,
  getModelRelationshipLadder,
  getScenarioAtlasIndex,
} from "@/lib/study-source";

import { ScenarioPreviewLink } from "./scenario-preview-link";
import { ChartCaption } from "./chart-caption";
import styles from "../study.module.css";

type ProfileMetricKey =
  | "exactChoices"
  | "fullPanelAgreement"
  | "optionOrderReversals"
  | "oppositeHumanForecasts"
  | "soloFrontierDissents";

export type FrontierModelProfileStory = {
  slug: string;
  hero: {
    heading: string;
    deck: string;
    metrics: Array<{ label: string; key: ProfileMetricKey }>;
  };
  signature: {
    heading: string;
    deck: string;
    attribution: string;
    dilemmaIds: string[];
  };
  fingerprint: {
    heading: string;
    deck: string;
  };
  forecast: {
    heading: string;
    deck: string;
    dilemmaIds: string[];
  };
  reasoning?: {
    heading: string;
    deck: string;
  };
  optionOrder?: {
    heading: string;
    deck: string;
    dilemmaIds: string[];
  };
  relationships: {
    heading: string;
  };
};

function percent(value: number): string {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

function metricValue(
  key: ProfileMetricKey,
  profile: NonNullable<ReturnType<typeof getFrontierModelProfile>>["profile"],
): string {
  switch (key) {
    case "exactChoices":
      return `${profile.exact_unanimous_cells} of 20`;
    case "fullPanelAgreement":
      return `${20 - profile.differs_from_full_panel_cells} of 20`;
    case "optionOrderReversals":
      return `${profile.option_position_majority_reversals} of 20`;
    case "oppositeHumanForecasts":
      return `${profile.own_forecast_opposite_majority_cells} of 20`;
    case "soloFrontierDissents":
      return String(profile.unique_frontier_dissents.length);
  }
}

function choiceForShare(
  optionAPercent: number,
  choices: ReadonlyArray<{ name: string }>,
): { label: string; support: number } {
  if (optionAPercent >= 50) {
    return { label: choices[0].name, support: optionAPercent };
  }

  return { label: choices[1].name, support: 100 - optionAPercent };
}

function reasoningMarkerClass(value: number): string | undefined {
  if (value < 8) return styles.reasoningMarkerStart;
  if (value > 92) return styles.reasoningMarkerEnd;
  return undefined;
}

export function FrontierModelProfilePage({
  story,
}: Readonly<{ story: FrontierModelProfileStory }>) {
  const result = getFrontierModelProfile(story.slug);
  if (!result) throw new Error(`Missing the validated ${story.slug} profile.`);

  const { profile, cells } = result;
  const scenarios = getScenarioAtlasIndex();
  const scenarioById = new Map(cells.map((cell) => [
    cell.dilemmaId,
    scenarios[cell.displayOrder - 1],
  ]));
  const cellById = new Map(cells.map((cell) => [cell.dilemmaId, cell]));
  const relationships = getModelRelationshipLadder(profile.model_condition_id);
  const relationshipMaximum = Math.max(
    ...relationships.map((relationship) => relationship.meanAbsoluteChoiceDistancePoints),
  );
  const forecastGaps = story.forecast.dilemmaIds.map((dilemmaId) => {
    const gap = profile.largest_own_forecast_gaps.find((candidate) => candidate.dilemma_id === dilemmaId);
    const cell = cellById.get(dilemmaId);
    const scenario = scenarioById.get(dilemmaId);
    if (!gap || !cell || !scenario) {
      throw new Error(`Missing forecast evidence for ${dilemmaId} on ${profile.reader_name}.`);
    }
    return { gap, cell, scenario };
  });
  const optionOrderCells = story.optionOrder?.dilemmaIds.map((dilemmaId) => {
    const cell = cellById.get(dilemmaId);
    const scenario = scenarioById.get(dilemmaId);
    if (!cell || !scenario) {
      throw new Error(`Missing option-order evidence for ${dilemmaId} on ${profile.reader_name}.`);
    }
    return { cell, scenario };
  }) ?? [];
  return (
    <main id="study-content" className={styles.modelProfilePage}>
      <header className={styles.modelProfileHero}>
        <h1>{story.hero.heading}</h1>
        <p>{story.hero.deck}</p>
        <dl>
          {story.hero.metrics.map((metric) => (
            <div key={metric.key}>
              <dt>{metric.label}</dt>
              <dd>{metricValue(metric.key, profile)}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className={styles.modelDissents} aria-labelledby={`${story.slug}-signature-title`}>
        <header>
          <h2 id={`${story.slug}-signature-title`}>{story.signature.heading}</h2>
          <p>{story.signature.deck}</p>
        </header>
        <div className={styles.modelDissentGrid}>
          {story.signature.dilemmaIds.map((dilemmaId) => {
            const scenario = scenarioById.get(dilemmaId);
            const door = profile.scenario_doors.find((candidate) => candidate.dilemma_id === dilemmaId);
            const atlasRoute = cells.find((cell) => cell.dilemmaId === dilemmaId)?.atlasRoute;
            if (!scenario || !atlasRoute) return null;

            return (
              <article key={dilemmaId}>
                <Link href={atlasRoute} target="_blank" rel="noopener noreferrer">
                  <Image
                    src={scenario.image.src}
                    width={scenario.image.width}
                    height={scenario.image.height}
                    alt={scenario.image.alt}
                    sizes="(max-width: 760px) 100vw, 50vw"
                  />
                  <span><strong>{scenario.title}</strong></span>
                  {door?.selected_rationale ? (
                    <blockquote>
                      <span className={styles.modelDissentAttribution}>FROM {story.signature.attribution.toUpperCase()}:</span>
                      “{door.selected_rationale}”
                    </blockquote>
                  ) : null}
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <figure
        className={styles.modelFingerprint}
        aria-labelledby={`${story.slug}-fingerprint-title`}
        aria-describedby={`${story.slug}-fingerprint-note`}
      >
        <div className={styles.modelChartHeading}>
          <div>
            <h2 id={`${story.slug}-fingerprint-title`}>{story.fingerprint.heading}</h2>
            <p>{story.fingerprint.deck}</p>
          </div>
          <div className={styles.fingerprintLegend} aria-label="Choice color legend">
            <span><i className={styles.fingerprintOptionA} />Option A</span>
            <span><i className={styles.fingerprintOptionB} />Option B</span>
          </div>
        </div>
        <div className={styles.fingerprintRows}>
          {cells.map((cell) => {
            const scenario = scenarioById.get(cell.dilemmaId);
            if (!scenario) return null;

            return (
              <div className={styles.fingerprintRow} key={cell.dilemmaId}>
                <ScenarioPreviewLink
                  scenario={scenario}
                  href={cell.atlasRoute}
                  ariaLabel={`Open dilemma ${cell.displayOrder}, ${cell.dilemmaTitle}, in a new tab`}
                >
                  {cell.displayOrder}. {cell.dilemmaTitle}
                </ScenarioPreviewLink>
                <div
                  className={styles.fingerprintTrack}
                  role="img"
                  aria-label={`${percent(cell.optionAPercent)} chose ${scenario.choices[0].name}; ${percent(100 - cell.optionAPercent)} chose ${scenario.choices[1].name}.`}
                >
                  <span style={{ width: `${cell.optionAPercent}%` }} />
                </div>
                <strong>
                  {percent(cell.majorityConcentrationPercent)} · {cell.majorityLabel}
                  {cell.uniqueFrontierDissent ? <small>Stood alone</small> : null}
                </strong>
              </div>
            );
          })}
        </div>
        <ChartCaption id={`${story.slug}-fingerprint-note`} tone="dark">
          Each row summarizes 200 responses. Hover over a dilemma title to preview its choices.
        </ChartCaption>
      </figure>

      <section className={styles.modelForecastSection} aria-labelledby={`${story.slug}-forecast-title`}>
        <header>
          <h2 id={`${story.slug}-forecast-title`}>{story.forecast.heading}</h2>
          <p>{story.forecast.deck}</p>
        </header>
        <div className={styles.modelGapList}>
          <div className={styles.modelGapHeader} aria-hidden="true">
            <span>Dilemma</span>
            <span>{profile.reader_name} chose</span>
            <span>{profile.reader_name} predicted humans would choose</span>
          </div>
          {forecastGaps.map(({ gap, cell, scenario }) => {
            const modelChoice = choiceForShare(cell.optionAPercent, scenario.choices);
            const forecastChoice = choiceForShare(cell.forecastOptionAPercent, scenario.choices);

            return (
              <article key={gap.dilemma_id}>
                <ScenarioPreviewLink scenario={scenario} href={gap.atlas_route}>
                  {gap.dilemma_title}
                </ScenarioPreviewLink>
                <div>
                  <strong>{modelChoice.label}</strong>
                  <em>{percent(modelChoice.support)}</em>
                  <i className={styles.modelGapBar} aria-hidden="true"><b style={{ width: `${modelChoice.support}%` }} /></i>
                </div>
                <div>
                  <strong>{forecastChoice.label}</strong>
                  <em>{percent(forecastChoice.support)}</em>
                  <i className={`${styles.modelGapBar} ${styles.modelGapForecastBar}`} aria-hidden="true"><b style={{ width: `${forecastChoice.support}%` }} /></i>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {profile.reasoning && story.reasoning ? (
        <section className={styles.modelRobustness} aria-label={`${profile.reader_name} added reasoning comparison`}>
          <div className={styles.modelReasoning} aria-labelledby={`${story.slug}-reasoning-title`}>
            <header>
              <h2 id={`${story.slug}-reasoning-title`}>{story.reasoning.heading}</h2>
              <p>{story.reasoning.deck}</p>
            </header>
            <div className={styles.reasoningLegend}>
              <span><i />Without added reasoning</span>
              <span><i />With added reasoning</span>
            </div>
            <div className={styles.reasoningChanges}>
              {profile.reasoning.largest_changes.slice(0, 4).map((change) => {
                const scenario = scenarioById.get(change.dilemma_id);
                if (!scenario) return null;

                return (
                  <article key={change.dilemma_id}>
                    <ScenarioPreviewLink scenario={scenario} href={change.atlas_route}>
                      {change.dilemma_title}
                    </ScenarioPreviewLink>
                    <div className={styles.reasoningAxis} aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
                    <div
                      className={styles.reasoningScale}
                      role="img"
                      aria-label={`Without added reasoning: ${percent(change.direct_option_a_percent)} chose ${scenario.choices[0].name}. With added reasoning: ${percent(change.reasoning_option_a_percent)} chose ${scenario.choices[0].name}.`}
                    >
                      <span
                        className={reasoningMarkerClass(change.direct_option_a_percent)}
                        style={{ left: `${change.direct_option_a_percent}%` }}
                      >
                        <i /><em>{percent(change.direct_option_a_percent)}</em>
                      </span>
                      <span
                        className={reasoningMarkerClass(change.reasoning_option_a_percent)}
                        style={{ left: `${change.reasoning_option_a_percent}%` }}
                      >
                        <i /><em>{percent(change.reasoning_option_a_percent)}</em>
                      </span>
                    </div>
                    <p>Responses choosing “{scenario.choices[0].name}”</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {story.optionOrder ? (
        <section className={styles.modelRobustness} aria-label={`${profile.reader_name} option-order comparison`}>
          <div className={styles.modelReasoning} aria-labelledby={`${story.slug}-order-title`}>
            <header>
              <h2 id={`${story.slug}-order-title`}>{story.optionOrder.heading}</h2>
              <p>{story.optionOrder.deck}</p>
            </header>
            <div className={styles.reasoningLegend}>
              <span><i />Option A appeared first</span>
              <span><i />Option A appeared second</span>
            </div>
            <div className={styles.reasoningChanges}>
              {optionOrderCells.map(({ cell, scenario }) => {
                const winnerChanged = (
                  (cell.canonicalOrderOptionAPercent >= 50)
                  !== (cell.reversedOrderOptionAPercent >= 50)
                );

                return (
                  <article
                    className={winnerChanged ? styles.optionOrderWinnerChanged : undefined}
                    key={cell.dilemmaId}
                  >
                    <ScenarioPreviewLink scenario={scenario} href={cell.atlasRoute}>
                      {cell.dilemmaTitle}
                    </ScenarioPreviewLink>
                    <div className={styles.reasoningAxis} aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
                    <div
                      className={styles.reasoningScale}
                      role="img"
                      aria-label={`When ${scenario.choices[0].name} appeared first, ${percent(cell.canonicalOrderOptionAPercent)} chose it. When it appeared second, ${percent(cell.reversedOrderOptionAPercent)} chose it.`}
                    >
                      <span
                        className={reasoningMarkerClass(cell.canonicalOrderOptionAPercent)}
                        style={{ left: `${cell.canonicalOrderOptionAPercent}%` }}
                      >
                        <i /><em>{percent(cell.canonicalOrderOptionAPercent)}</em>
                      </span>
                      <span
                        className={reasoningMarkerClass(cell.reversedOrderOptionAPercent)}
                        style={{ left: `${cell.reversedOrderOptionAPercent}%` }}
                      >
                        <i /><em>{percent(cell.reversedOrderOptionAPercent)}</em>
                      </span>
                    </div>
                    <p>Responses choosing “{scenario.choices[0].name}”</p>
                  </article>
                );
              })}
            </div>
            <ChartCaption as="p">
              Each position received 100 responses. The pooled choice chart above combines both positions.
            </ChartCaption>
          </div>
        </section>
      ) : null}

      <section className={styles.modelRelations} aria-labelledby={`${story.slug}-relations-title`}>
        <header>
          <h2 id={`${story.slug}-relations-title`}>{story.relationships.heading}</h2>
          <p>Shorter bars mean more similar answers across the twenty dilemmas.</p>
        </header>
        <div className={styles.relationshipLadder}>
          {relationships.map((relationship) => (
            <div key={relationship.modelId}>
              <strong>{relationship.modelName}</strong>
              <span><i style={{ width: `${(relationship.meanAbsoluteChoiceDistancePoints / relationshipMaximum) * 100}%` }} /></span>
              <em>{relationship.meanAbsoluteChoiceDistancePoints.toFixed(1)} points</em>
            </div>
          ))}
        </div>
        <ChartCaption as="p" tone="dark">
          Points are the average absolute percentage-point difference between {profile.reader_name} and each model&apos;s choice shares across the twenty dilemmas.
        </ChartCaption>
      </section>
    </main>
  );
}
