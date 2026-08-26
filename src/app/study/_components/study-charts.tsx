import Link from "next/link";

import type {
  ForecastDivergenceDilemma,
  FrontierFourStudy,
} from "@/lib/study-source";

import styles from "../study.module.css";

function percent(value: number): string {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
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
          <p className={styles.sectionNumber}>What the AIs expected from us</p>
          <h2 id="forecast-divergence-title">The models often expected humans to choose differently.</h2>
          <p>
            These seven dilemmas show the clearest breaks between what the models chose and what they predicted humans would choose.
          </p>
        </div>
        <div className={styles.forecastLayerKey} aria-label="Chart row labels">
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
        <div className={styles.frontierMatrixLegend} aria-label="Chart legend">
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
