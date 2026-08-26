import Link from "next/link";

import type {
  ForecastDivergenceDilemma,
  FrontierFourStudy,
  ModelGroupConcentration,
  MoralDirectionComparison,
  RegionalDirectionComparison,
} from "@/lib/study-source";

import styles from "../study.module.css";

function percent(value: number): string {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

function points(value: number): string {
  return `${Math.abs(value).toFixed(1).replace(/\.0$/, "")} points`;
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
          <h3 id="moral-directions-chart-title">Own choices and AI-predicted human choices</h3>
          <p>Average share toward each direction across the dilemmas coded for that theme.</p>
        </div>
        <div className={styles.moralDirectionLegend} role="group" aria-label="Chart legend">
          <span><i className={styles.ownDirectionKey} />Models&apos; own choices</span>
          <span><i className={styles.humanDirectionKey} />AI-predicted human choices</span>
        </div>
      </div>

      <div className={styles.moralDirectionRows}>
        {directions.map((direction) => {
          const forecastsHigher = direction.forecastMinusOwnPoints > 0;
          return (
            <section className={styles.moralDirectionRow} aria-labelledby={`direction-${direction.axis}`} key={direction.axis}>
              <header>
                <h4 id={`direction-${direction.axis}`}>{direction.label}</h4>
                <p>{direction.ownDirectionLabel}</p>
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
                <strong>{forecastsHigher ? "Predicted humans" : "Models"} +{points(direction.forecastMinusOwnPoints)}</strong>
                <span>{direction.modelsFollowingDirection} of 12 models moved this way</span>
              </p>
            </section>
          );
        })}
      </div>

      <figcaption id="moral-directions-note">
        The four directions were defined before this comparison. Every gap keeps the same direction when any one model or any one coded dilemma is removed. These are AI predictions about humans, not measured human choices.
      </figcaption>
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
          <p className={styles.sectionNumber}>Seven dilemmas, up close</p>
          <h3 id="forecast-divergence-title">Where choice and forecast parted company</h3>
          <p>
            These dilemmas show the clearest breaks between what the models chose and what they predicted humans would choose.
          </p>
        </div>
        <div className={styles.forecastLayerKey} role="group" aria-label="Chart row labels">
          <span><i className={styles.ownChoiceKey} />Models&apos; own choices</span>
          <span><i className={styles.forecastChoiceKey} />AI-predicted human choices</span>
        </div>
      </div>

      <div className={styles.forecastDilemmas}>
        {dilemmas.map((dilemma) => (
          <section className={styles.forecastDilemma} aria-labelledby={`forecast-${dilemma.id}`} key={dilemma.id}>
            <header>
              <Link
                id={`forecast-${dilemma.id}`}
                href={dilemma.atlasRoute}
                target="_blank"
                rel="noopener noreferrer"
              >
                {dilemma.title}
              </Link>
              <span>
                {dilemma.panelMajorityCrossed
                  ? "The panel crossed the 50% line"
                  : `${dilemma.oppositeMajorityModelCells} models predicted the opposite majority`}
              </span>
            </header>
            <div className={styles.forecastChoiceLabels} aria-hidden="true">
              <span>A · {dilemma.optionALabel}</span>
              <span>B · {dilemma.optionBLabel}</span>
            </div>
            <div className={styles.forecastBarRow}>
              <strong>Models chose</strong>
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
              <strong>Predicted humans</strong>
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
              <span>Own A {percent(dilemma.ownOptionAPercent)}</span>
              <span>Predicted A {percent(dilemma.forecastOptionAPercent)}</span>
            </div>
          </section>
        ))}
      </div>

      <figcaption id="forecast-divergence-note">
        Each own-choice bar averages up to 200 valid responses from each of twelve model setups. Each forecast bar averages about 25 human-choice forecasts from each model. A and B match the choice labels shown above each pair.
      </figcaption>
    </figure>
  );
}

export function RegionalDirectionChart({
  dilemmas,
}: Readonly<{ dilemmas: RegionalDirectionComparison[] }>) {
  return (
    <figure
      id="regional-direction"
      className={styles.regionalDirectionChart}
      aria-labelledby="regional-direction-title"
      aria-describedby="regional-direction-note"
    >
      <div className={styles.regionalDirectionHeading}>
        <div>
          <h3 id="regional-direction-title">U.S. and Chinese group-majority direction</h3>
          <p>Twenty dilemmas, with each group giving every model equal weight.</p>
        </div>
        <div className={styles.regionalDirectionLegend} role="group" aria-label="Sensitivity legend">
          <span><i className={styles.robustDirectionKey} />Survived every paired removal</span>
          <span><i className={styles.sensitiveDirectionKey} />Sensitive to group makeup</span>
        </div>
      </div>

      <div className={styles.regionalDirectionDesktop}>
        <div className={styles.regionalDirectionHeader}>
          <span>Dilemma</span>
          <div>
            {dilemmas.map((dilemma) => (
              <Link
                href={dilemma.atlasRoute}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open dilemma ${dilemma.displayOrder}, ${dilemma.title}, in a new tab`}
                key={dilemma.dilemmaId}
              >
                {dilemma.displayOrder}
              </Link>
            ))}
          </div>
        </div>
        {["U.S. group", "Chinese group"].map((group) => (
          <div className={styles.regionalDirectionRow} key={group}>
            <strong>{group}</strong>
            <div>
              {dilemmas.map((dilemma) => (
                <span
                  className={`${styles.regionalDirectionCell} ${dilemma.majorityOption === "A" ? styles.regionalOptionA : styles.regionalOptionB} ${dilemma.robustToEveryPairedRemoval ? styles.regionalRobust : styles.regionalSensitive}`}
                  role="img"
                  aria-label={`${group} chose ${dilemma.majorityLabel} most often on ${dilemma.title}. ${dilemma.robustToEveryPairedRemoval ? "The match survived every paired one-model removal." : "The match was sensitive to group makeup."}`}
                  key={dilemma.dilemmaId}
                >
                  {dilemma.majorityOption}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.regionalDirectionMobile}>
        {dilemmas.map((dilemma) => (
          <article key={dilemma.dilemmaId}>
            <Link href={dilemma.atlasRoute} target="_blank" rel="noopener noreferrer">
              {dilemma.displayOrder}. {dilemma.title}
            </Link>
            <strong>{dilemma.majorityLabel}</strong>
            <span>{dilemma.robustToEveryPairedRemoval ? "Same side after every paired removal" : "Same side, but sensitive to group makeup"}</span>
          </article>
        ))}
      </div>

      <figcaption id="regional-direction-note">
        A and B mean the first and second choices on each linked dilemma page. The groups matched on all twenty majority directions. Sixteen matches survived every comparison after removing one model from each group; four were more sensitive to which models were included.
      </figcaption>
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
          <h3 id="answer-concentration-title">How concentrated each group&apos;s answers were</h3>
          <p>The dot is the average. The line shows what happens when any one model is removed.</p>
        </div>
        <div className={styles.groupConcentrationLegend} role="group" aria-label="Chart legend">
          <span><i className={styles.concentrationRangeKey} />Leave-one-model-out range</span>
          <span><i className={styles.concentrationMeanKey} />Group average</span>
        </div>
      </div>

      <div className={styles.concentrationScale} aria-hidden="true">
        <div>{[75, 80, 85, 90, 95, 100].map((tick) => <span key={tick}>{tick}%</span>)}</div>
      </div>
      <div className={styles.concentrationRows}>
        {groups.map((group) => (
          <section className={styles.concentrationRow} aria-labelledby={`concentration-${group.group.replaceAll(" ", "-")}`} key={group.group}>
            <header>
              <h4 id={`concentration-${group.group.replaceAll(" ", "-")}`}>{group.label}</h4>
              <span>{group.models} {group.models === 1 ? "model" : "models"} · {group.cells} model-dilemma results</span>
            </header>
            <div
              className={styles.concentrationTrack}
              role="img"
              aria-label={`${group.label} average answer concentration was ${percent(group.meanPercent)}.${group.leaveOneModelOutRange ? ` Removing any one model produced a range from ${percent(group.leaveOneModelOutRange[0])} to ${percent(group.leaveOneModelOutRange[1])}.` : " A leave-one-model-out range is not available for this one-model group."}`}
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

      <figcaption id="answer-concentration-note">
        The scale runs from 75% to 100% so the group differences remain visible. Concentration measures how heavily a group leaned toward its more common answer, averaged across all twenty dilemmas. It measures decisiveness, not moral quality. The European group contains one model, so it has no leave-one-model-out range.
      </figcaption>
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
          <p>Each letter marks the choice that model made most often. Split columns are outlined.</p>
        </div>
        <div className={styles.frontierMatrixLegend} role="group" aria-label="Chart legend">
          <span><i className={styles.frontierAKey}>A</i>First choice</span>
          <span><i className={styles.frontierBKey}>B</i>Second choice</span>
        </div>
      </div>

      <div className={styles.frontierMatrixDesktop}>
        <table>
          <thead>
            <tr>
              <th scope="col">Model</th>
              {study.dilemmas.map((dilemma) => (
                <th scope="col" className={dilemma.frontierSplit ? styles.frontierSplitColumn : undefined} key={dilemma.id}>
                  <Link
                    href={dilemma.atlasRoute}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open dilemma ${dilemma.displayOrder}, ${dilemma.title}, in a new tab`}
                  >
                    {dilemma.displayOrder}
                  </Link>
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
                      title={`${cell.dilemmaTitle}: ${cell.majorityLabel} (${percent(cell.majorityConcentrationPercent)})`}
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
            <Link href={dilemma.atlasRoute} target="_blank" rel="noopener noreferrer">
              {dilemma.displayOrder}. {dilemma.title}
            </Link>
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

      <figcaption id="frontier-matrix-note">
        The letters show each model&apos;s majority choice across repeated fresh responses, not a single answer. Open any numbered dilemma to see the full wording, image, and model-level percentages.
      </figcaption>
    </figure>
  );
}
