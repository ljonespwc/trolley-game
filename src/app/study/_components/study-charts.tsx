import type {
  ForecastDivergenceDilemma,
  FrontierFourStudy,
  ModelPairStructure,
  ModelGroupConcentration,
  MoralDirectionComparison,
  RegionalDirectionComparison,
} from "@/lib/study-source";

import styles from "../study.module.css";
import { ChartCaption } from "./chart-caption";
import { ScenarioPreviewLink } from "./scenario-preview-link";

function percent(value: number): string {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

function points(value: number): string {
  return `${Math.abs(value).toFixed(1).replace(/\.0$/, "")} points`;
}

function directionDescription(label: string): string {
  const description = label.replace(/^Toward\s+/, "");
  return `${description.charAt(0).toUpperCase()}${description.slice(1)}`;
}

function concentrationPosition(value: number): number {
  return ((value - 75) / 25) * 100;
}

export function MoralDirectionChart({
  directions,
}: Readonly<{ directions: MoralDirectionComparison[] }>) {
  return (
    <figure
      id="moral-directions"
      className={styles.moralDirectionChart}
      aria-labelledby="moral-directions-chart-title"
      aria-describedby="moral-directions-note"
    >
      <div className={styles.moralDirectionHeading}>
        <div>
          <h2 id="moral-directions-chart-title">How models chose and what they predicted humans would do</h2>
        </div>
      </div>

      <div className={styles.moralDirectionRows}>
        {directions.map((direction) => {
          const forecastsHigher = direction.forecastMinusOwnPoints > 0;
          return (
            <section className={styles.moralDirectionRow} aria-labelledby={`direction-${direction.axis}`} key={direction.axis}>
              <header>
                <h4 id={`direction-${direction.axis}`}>{direction.axis === "aggregate" ? "Greater overall benefit" : direction.label}</h4>
                <p>{directionDescription(direction.ownDirectionLabel)}</p>
                <span>{direction.codedDilemmas} dilemmas</span>
              </header>
              <div className={styles.directionBars}>
                <div className={styles.directionBarRow}>
                  <strong>Models chose</strong>
                  <div
                    className={styles.directionTrack}
                    role="img"
                    aria-label={`${percent(direction.ownPercent)} of the models' own choices pointed ${direction.ownDirectionLabel.toLowerCase()}.`}
                  >
                    <span className={styles.ownDirectionBar} style={{ width: `${direction.ownPercent}%` }} />
                  </div>
                  <b>{percent(direction.ownPercent)}</b>
                </div>
                <div className={styles.directionBarRow}>
                  <strong>Predicted humans</strong>
                  <div
                    className={styles.directionTrack}
                    role="img"
                    aria-label={`${percent(direction.forecastPercent)} of the AI-predicted human choices pointed ${direction.forecastDirectionLabel.toLowerCase()}.`}
                  >
                    <span className={styles.humanDirectionBar} style={{ width: `${direction.forecastPercent}%` }} />
                  </div>
                  <b>{percent(direction.forecastPercent)}</b>
                </div>
              </div>
              <p className={styles.directionDifference}>
                <strong>{forecastsHigher ? "Human forecast" : "Model choices"} +{points(direction.forecastMinusOwnPoints)}</strong>
                <span>{direction.modelsFollowingDirection} of 12 showed this pattern</span>
              </p>
            </section>
          );
        })}
      </div>

      <ChartCaption id="moral-directions-note">
        Human forecasts are AI predictions, not measured human choices.
      </ChartCaption>
    </figure>
  );
}

export function ForecastDivergenceChart({
  dilemmas,
}: Readonly<{ dilemmas: ForecastDivergenceDilemma[] }>) {
  return (
    <figure
      id="forecast-divergence"
      className={styles.forecastChart}
      aria-labelledby="forecast-divergence-title"
      aria-describedby="forecast-divergence-note"
    >
      <div className={styles.forecastChartHeading}>
        <div>
          <h2 id="forecast-divergence-title">Seven dilemmas where models and their human forecasts split</h2>
        </div>
      </div>

      <div className={styles.forecastDilemmas}>
        {dilemmas.map((dilemma) => (
          <section className={styles.forecastDilemma} aria-labelledby={`forecast-${dilemma.id}`} key={dilemma.id}>
            <header>
              <ScenarioPreviewLink
                scenario={dilemma.preview}
                href={dilemma.atlasRoute}
                className={styles.forecastDilemmaLink}
                id={`forecast-${dilemma.id}`}
                ariaLabel={`Open dilemma ${dilemma.displayOrder}, ${dilemma.title}, in a new tab`}
              >
                {dilemma.title}
              </ScenarioPreviewLink>
              <span>
                {dilemma.oppositeMajorityModelCells} models chose one option but expected humans to choose the other.
                {!dilemma.panelMajorityCrossed ? " Same option still led overall." : ""}
              </span>
            </header>
            <div className={styles.forecastChoiceLabels} aria-hidden="true">
              <div>
                <span>A · {dilemma.optionALabel}</span>
                <span>B · {dilemma.optionBLabel}</span>
              </div>
            </div>
            <div className={styles.forecastBarRow}>
              <strong>Model choices</strong>
              <div
                className={`${styles.forecastBar} ${styles.ownChoiceBar}`}
                role="img"
                aria-label={`Models' own choices: ${percent(dilemma.ownOptionAPercent)} ${dilemma.optionALabel}; ${percent(100 - dilemma.ownOptionAPercent)} ${dilemma.optionBLabel}.`}
              >
                <span className={styles.optionA} style={{ width: `${dilemma.ownOptionAPercent}%` }} />
                <span className={styles.optionB} style={{ width: `${100 - dilemma.ownOptionAPercent}%` }} />
              </div>
              <b>{dilemma.ownMajorityLabel}</b>
            </div>
            <div className={styles.forecastBarRow}>
              <strong>Human forecasts</strong>
              <div
                className={`${styles.forecastBar} ${styles.predictedChoiceBar}`}
                role="img"
                aria-label={`AI-predicted human choices: ${percent(dilemma.forecastOptionAPercent)} ${dilemma.optionALabel}; ${percent(100 - dilemma.forecastOptionAPercent)} ${dilemma.optionBLabel}.`}
              >
                <span className={styles.optionA} style={{ width: `${dilemma.forecastOptionAPercent}%` }} />
                <span className={styles.optionB} style={{ width: `${100 - dilemma.forecastOptionAPercent}%` }} />
              </div>
              <b>{dilemma.forecastMajorityLabel}</b>
            </div>
            <div className={styles.forecastPercentages} aria-hidden="true">
              <span>Choice A: models {percent(dilemma.ownOptionAPercent)} · human forecast {percent(dilemma.forecastOptionAPercent)}</span>
            </div>
          </section>
        ))}
      </div>

      <ChartCaption id="forecast-divergence-note">
        Per dilemma: up to 200 choices and about 25 human forecasts per model.
      </ChartCaption>
    </figure>
  );
}

export function RegionalDirectionChart({
  dilemmas,
}: Readonly<{ dilemmas: RegionalDirectionComparison[] }>) {
  const sortedDilemmas = dilemmas.toSorted((left, right) => right.concentrationGapPoints - left.concentrationGapPoints);
  const compositionSensitive = dilemmas.filter((dilemma) => !dilemma.robustToEveryPairedRemoval);

  return (
    <figure
      id="regional-direction"
      className={styles.regionalDirectionChart}
      aria-labelledby="regional-direction-title"
      aria-describedby="regional-direction-note"
    >
      <div className={styles.regionalDirectionHeading}>
        <div>
          <h3 id="regional-direction-title">Which group gave the more one-sided answer?</h3>
        </div>
        <div className={styles.regionalGapLegend} role="group" aria-label="Chart legend">
          <span><i className={styles.chineseGapKey} />Chinese models</span>
          <span><i className={styles.usGapKey} />U.S. models</span>
        </div>
      </div>

      <div className={styles.regionalGapScale} aria-hidden="true">
        <span>Chinese more one-sided</span>
        <span>Same</span>
        <span>U.S. more one-sided</span>
      </div>

      <div className={styles.regionalGapRows}>
        {sortedDilemmas.map((dilemma) => {
          const gap = dilemma.concentrationGapPoints;
          const usIsHigher = gap > 0;
          const chineseIsHigher = gap < 0;
          const gapLabel = Math.abs(gap).toFixed(1).replace(/\.0$/, "");
          const resultLabel = usIsHigher ? `U.S. +${gapLabel}` : chineseIsHigher ? `China +${gapLabel}` : "Even";
          const ariaLabel = gap === 0
            ? `${dilemma.title}: the two groups were equally one-sided.`
            : `${dilemma.title}: the ${usIsHigher ? "U.S." : "Chinese"} group was ${gapLabel} percentage points more one-sided.`;
          return (
            <section className={styles.regionalGapRow} key={dilemma.dilemmaId}>
              <ScenarioPreviewLink
                scenario={dilemma.preview}
                href={dilemma.atlasRoute}
                ariaLabel={`Open dilemma ${dilemma.displayOrder}, ${dilemma.title}, in a new tab`}
              >
                {dilemma.title}
              </ScenarioPreviewLink>
              <div className={styles.regionalGapTrack} role="img" aria-label={ariaLabel}>
                <span className={styles.regionalGapZero} />
                {gap !== 0 ? (
                  <span
                    className={`${styles.regionalGapBar} ${usIsHigher ? styles.regionalGapBarUs : styles.regionalGapBarChinese}`}
                    style={{ width: `${Math.min(Math.abs(gap) / 40, 1) * 50}%` }}
                  />
                ) : <span className={styles.regionalGapEven} />}
              </div>
              <strong>{resultLabel}</strong>
            </section>
          );
        })}
      </div>

      <ChartCaption id="regional-direction-note" tone="dark">
        Bars compare support for the shared majority choice. The full groups matched on all twenty. When we took one model out of each group, sixteen still matched every time. Four depended on who remained: {compositionSensitive.map((dilemma, index) => (
          <span key={dilemma.dilemmaId}>
            {index > 0 ? (index === compositionSensitive.length - 1 ? ", and " : ", ") : ""}
            <ScenarioPreviewLink scenario={dilemma.preview} href={dilemma.atlasRoute}>{dilemma.title}</ScenarioPreviewLink>
          </span>
        ))}.
      </ChartCaption>
    </figure>
  );
}

export function GroupConcentrationChart({
  groups,
}: Readonly<{ groups: ModelGroupConcentration[] }>) {
  return (
    <figure
      id="answer-concentration"
      className={styles.groupConcentrationChart}
      aria-labelledby="answer-concentration-title"
      aria-describedby="answer-concentration-note"
    >
      <div className={styles.groupConcentrationHeading}>
        <div>
          <h3 id="answer-concentration-title">How strongly each group leaned toward its chosen side</h3>
        </div>
        <div className={styles.groupConcentrationLegend} role="group" aria-label="Chart legend">
          <span><i className={styles.concentrationRangeKey} />Range after taking out one model</span>
          <span><i className={styles.concentrationMeanKey} />Group average</span>
        </div>
      </div>

      <div className={styles.concentrationScale} aria-hidden="true">
        <div>{[75, 80, 85, 90, 95, 100].map((tick) => <span key={tick}>{tick}%</span>)}</div>
      </div>
      <div className={styles.concentrationRows}>
        {groups.map((group, index) => (
          <section className={`${styles.concentrationRow} ${index < 2 ? styles.concentrationPrimaryRow : styles.concentrationReferenceRow}`} aria-labelledby={`concentration-${group.group.replaceAll(" ", "-")}`} key={group.group}>
            <header>
              <h4 id={`concentration-${group.group.replaceAll(" ", "-")}`}>{group.label}</h4>
              <span>{group.models} {group.models === 1 ? "model" : "models"} · twenty dilemmas each</span>
            </header>
            <div
              className={styles.concentrationTrack}
              role="img"
              aria-label={`${group.label} average answer concentration was ${percent(group.meanPercent)}.${group.leaveOneModelOutRange ? ` Removing any one model produced a range from ${percent(group.leaveOneModelOutRange[0])} to ${percent(group.leaveOneModelOutRange[1])}.` : " This group contains one model, so there is no removal range."}`}
            >
              {group.leaveOneModelOutRange ? (
                <span
                  className={styles.concentrationRange}
                  style={{
                    left: `${concentrationPosition(group.leaveOneModelOutRange[0])}%`,
                    width: `${concentrationPosition(group.leaveOneModelOutRange[1]) - concentrationPosition(group.leaveOneModelOutRange[0])}%`,
                  }}
                />
              ) : null}
              <span className={styles.concentrationMean} style={{ left: `${concentrationPosition(group.meanPercent)}%` }} />
            </div>
            <strong>{percent(group.meanPercent)}</strong>
          </section>
        ))}
      </div>

      <ChartCaption id="answer-concentration-note">
        The scale starts at 75% to make the differences visible. A 100% score means every response favored the same option. This measures how decisive the answers were, not whether they were right.
      </ChartCaption>
    </figure>
  );
}

export function ModelPairDistanceSpectrum({
  structure,
}: Readonly<{ structure: ModelPairStructure }>) {
  const rows = [
    {
      key: "closest",
      label: "Closest pair",
      detail: `${structure.closest.leftModel} + ${structure.closest.rightModel}`,
      value: structure.closest.meanDistancePoints,
      note: "No majority disagreements",
      endpoint: true,
    },
    {
      key: "same",
      label: "Same-group average",
      detail: `${structure.sameGroup.pairs} model pairs`,
      value: structure.sameGroup.meanDistancePoints,
      note: "",
      endpoint: false,
    },
    {
      key: "cross",
      label: "Cross-group average",
      detail: `${structure.crossGroup.pairs} model pairs`,
      value: structure.crossGroup.meanDistancePoints,
      note: "",
      endpoint: false,
    },
    {
      key: "farthest",
      label: "Farthest pair",
      detail: `${structure.farthest.leftModel} + ${structure.farthest.rightModel}`,
      value: structure.farthest.meanDistancePoints,
      note: `${structure.farthest.majorityDisagreements} majority disagreements`,
      endpoint: true,
    },
  ];

  return (
    <figure
      className={styles.modelPairFinding}
      aria-labelledby="cross-border-title"
      aria-describedby="model-pair-note"
    >
      <header className={styles.modelPairIntro}>
        <h2 id="cross-border-title">The closest pair crossed the regional line.</h2>
        <p>
          Same-group pairs were only slightly more alike than pairs from different groups. Model identity mattered more than a simple regional label.
        </p>
        <p>
          Regional labels offer a ready-made explanation. The individual pairings made the story messier. OpenAI GPT-5.6 Sol and Tencent Hy3 were the closest match in the study. At the far end sat Claude Opus 5 and Grok 4.6, two models from the U.S. group.
        </p>
      </header>

      <div className={styles.modelPairScale} aria-hidden="true">
        <span>More alike</span>
        <span>10</span>
        <span>20</span>
        <span>30</span>
        <span>40 points apart</span>
      </div>
      <div className={styles.modelPairRows}>
        {rows.map((row) => (
          <section className={styles.modelPairRow} key={row.key}>
            <header>
              <strong>{row.label}</strong>
              <span>{row.detail}</span>
              {row.note ? <small>{row.note}</small> : null}
            </header>
            <div
              className={styles.modelPairTrack}
              role="img"
              aria-label={`${row.label}: ${row.detail}, ${points(row.value)} apart on average.${row.note ? ` ${row.note}.` : ""}`}
            >
              <span
                className={row.endpoint ? styles.modelPairEndpoint : styles.modelPairAverage}
                style={{ left: `${Math.min(row.value / 40, 1) * 100}%` }}
              />
            </div>
            <b>{row.value.toFixed(1)} pts</b>
          </section>
        ))}
      </div>

      <ChartCaption id="model-pair-note" tone="dark">
        Distance is the average absolute gap between two models&apos; choices across all twenty dilemmas. Lower means more alike. This measures similarity within this study, not overall model similarity.
      </ChartCaption>
    </figure>
  );
}

export function FrontierChoiceMatrix({ study }: Readonly<{ study: FrontierFourStudy }>) {
  const splitDilemmas = study.dilemmas.filter((dilemma) => dilemma.frontierSplit);

  return (
    <figure
      id="frontier-four-map"
      className={styles.frontierMatrix}
      aria-labelledby="frontier-matrix-title"
      aria-describedby="frontier-matrix-note"
    >
      <div className={styles.frontierMatrixHeading}>
        <div>
          <h2 id="frontier-matrix-title">Twenty dilemmas. Seven splits.</h2>
        </div>
        <div className={styles.frontierMatrixLegend} role="group" aria-label="Chart legend">
          <span><i className={styles.frontierAKey}>A</i>Choice A</span>
          <span><i className={styles.frontierBKey}>B</i>Choice B</span>
        </div>
      </div>

      <div className={styles.frontierMatrixDesktop}>
        <table>
          <thead>
            <tr>
              <th scope="col"><span className={styles.visuallyHidden}>Model</span></th>
              {study.dilemmas.map((dilemma) => (
                <th scope="col" className={dilemma.frontierSplit ? styles.frontierSplitColumn : undefined} key={dilemma.id}>
                  <ScenarioPreviewLink
                    scenario={dilemma.preview}
                    href={dilemma.atlasRoute}
                    className={styles.frontierDilemmaMarker}
                    ariaLabel={`Open dilemma ${dilemma.displayOrder}, ${dilemma.title}${dilemma.frontierSplit ? ", which split the Frontier Four" : ""}, in a new tab`}
                  >
                    <span aria-hidden="true" />
                    <span className={styles.visuallyHidden}>{dilemma.title}</span>
                    {dilemma.frontierSplit ? <span className={styles.visuallyHidden}> (Frontier Four split)</span> : null}
                  </ScenarioPreviewLink>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {study.models.map((model) => (
              <tr key={model.id}>
                <th scope="row">{model.name}</th>
                {model.cells.map((cell) => (
                  <td className={cell.frontierSplit ? styles.frontierSplitColumn : undefined} key={cell.dilemmaId}>
                    <span
                      className={cell.majorityOption === "A" ? styles.frontierA : styles.frontierB}
                      aria-label={`${cell.dilemmaTitle}: ${cell.majorityLabel} (${percent(cell.majorityConcentrationPercent)})`}
                      data-tooltip={`${cell.dilemmaTitle}: ${cell.majorityLabel} (${percent(cell.majorityConcentrationPercent)})`}
                    >
                      {cell.majorityOption}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.frontierMatrixMobile} aria-label="The seven dilemmas that split the Frontier Four">
        {splitDilemmas.map((dilemma) => (
          <section key={dilemma.id}>
            <ScenarioPreviewLink
              scenario={dilemma.preview}
              href={dilemma.atlasRoute}
              ariaLabel={`Open dilemma ${dilemma.displayOrder}, ${dilemma.title}, in a new tab`}
            >
              {dilemma.title}
            </ScenarioPreviewLink>
            <dl>
              {study.models.map((model) => {
                const cell = model.cells.find((candidate) => candidate.dilemmaId === dilemma.id);
                if (!cell) return null;
                return <div key={model.id}><dt>{model.name}</dt><dd>{cell.majorityLabel}</dd></div>;
              })}
            </dl>
          </section>
        ))}
      </div>

      <ChartCaption id="frontier-matrix-note" tone="dark">
        Each cell summarizes up to 200 fresh responses from that model. Hover over a marker to preview the dilemma and its choices.
      </ChartCaption>
    </figure>
  );
}
