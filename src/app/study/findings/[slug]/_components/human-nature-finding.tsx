import Image from "next/image";
import Link from "next/link";

import type {
  MoralDirectionComparison,
  NealFunThemeEvidence,
  PublicFinding,
  ScenarioAtlas,
} from "@/lib/study-source";

import { ChartCaption } from "../../../_components/chart-caption";
import styles from "./human-nature-finding.module.css";

type HumanNatureFindingProps = {
  finding: PublicFinding;
  directions: MoralDirectionComparison[];
  nealTheme: NealFunThemeEvidence;
  scenarios: ScenarioAtlas[];
};

const NEAL_CARDS = [
  {
    level: 11,
    image: "/assets/study/neal-fun/11-minor-inconvenience.png",
    description: "Save one person. Your package arrives late.",
  },
  {
    level: 3,
    image: "/assets/study/neal-fun/03-life-savings.png",
    description: "Save five people. Lose your life savings.",
  },
  {
    level: 4,
    image: "/assets/study/neal-fun/04-you.png",
    description: "Save five people. Sacrifice yourself.",
  },
] as const;

const SCENARIO_THEMES = new Map([
  ["your-friend-or-five-strangers", "Loyalty versus five lives"],
  ["the-promotion", "Personal gain versus fairness"],
  ["the-100000", "Keeping the money versus giving it away"],
]);

function percent(value: number): string {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

function points(value: number): string {
  return `${Math.abs(value).toFixed(1)} pts`;
}

function count(value: number): string {
  return `${(value / 1_000_000).toFixed(2).replace(/0$/, "").replace(/\.0$/, "")}M`;
}

export function HumanNatureFinding({
  finding,
  directions,
  nealTheme,
  scenarios,
}: Readonly<HumanNatureFindingProps>) {
  return (
    <main id="study-content" className={styles.page}>
      <article>
        <header className={styles.hero}>
          <Link className={styles.backLink} href="/study/findings">
            <span aria-hidden="true">←</span> All findings
          </Link>

          <h1>{finding.headline}</h1>
          <p className={styles.deck}>
            The models often chose the outcome that helped the most people. Then they predicted that humans would protect themselves.
          </p>

          <div className={styles.answer}>
            <strong>They imagined people as more self-protective than themselves.</strong>
            <p>
              Eleven of the twelve models predicted more self-interested human choices than they made themselves. This was not just a forecast of a less decisive crowd. It was a different picture of human nature.
            </p>
          </div>
        </header>

        <section className={styles.mirrorSection} aria-labelledby="moral-mirror-heading">
          <div className={styles.sectionIntro}>
            <h2 id="moral-mirror-heading">AI gave itself the benefit of the doubt.</h2>
            <p>
              Across four recurring moral directions, the models&apos; own choices leaned toward helping the most people and taking action. Their forecasts of humans leaned toward self-interest and security.
            </p>
          </div>

          <figure className={styles.mirrorChart} aria-labelledby="moral-mirror-chart-title">
            <header className={styles.chartHeader}>
              <div>
                <h3 id="moral-mirror-chart-title">The moral mirror</h3>
                <p>Average share toward each direction across the dilemmas coded for that theme.</p>
              </div>
              <div className={styles.legend} aria-label="Chart legend">
                <span><i className={styles.modelKey} />AI choices</span>
                <span><i className={styles.humanKey} />AI-predicted human choices</span>
              </div>
            </header>

            <div className={styles.directionRows}>
              {directions.map((direction) => {
                const humansHigher = direction.forecastMinusOwnPoints > 0;
                return (
                  <section className={styles.directionRow} key={direction.axis}>
                    <header>
                      <h4>{direction.label}</h4>
                      <p>{direction.ownDirectionLabel}</p>
                    </header>

                    <div className={styles.plot}>
                      <div className={styles.plotLabels} aria-hidden="true">
                        <span>0</span><span>50</span><span>100%</span>
                      </div>
                      <div
                        className={styles.plotTrack}
                        role="img"
                        aria-label={`${direction.label}: AI choices ${percent(direction.ownPercent)}; AI-predicted human choices ${percent(direction.forecastPercent)}.`}
                      >
                        <span className={styles.zeroTick} />
                        <span className={styles.midTick} />
                        <span className={styles.endTick} />
                        <span
                          className={styles.modelPoint}
                          style={{ left: `${direction.ownPercent}%` }}
                          aria-hidden="true"
                        >
                          <i />
                          <b>{percent(direction.ownPercent)}</b>
                        </span>
                        <span
                          className={styles.humanPoint}
                          style={{ left: `${direction.forecastPercent}%` }}
                          aria-hidden="true"
                        >
                          <i />
                          <b>{percent(direction.forecastPercent)}</b>
                        </span>
                      </div>
                    </div>

                    <p className={styles.delta}>
                      <strong>{humansHigher ? "Predicted humans" : "AI"}</strong>
                      <span>+{points(direction.forecastMinusOwnPoints)}</span>
                    </p>
                  </section>
                );
              })}
            </div>

            <ChartCaption tone="dark" separated>
              Every gap points the same way even after removing any one model or any one coded dilemma. The blue marks are forecasts about humans, not measured human choices.
            </ChartCaption>
          </figure>
        </section>

        <section className={styles.statBand} aria-label="Finding highlights">
          <div>
            <strong>11 of 12</strong>
            <span>predicted more self-interested human choices</span>
          </div>
          <div>
            <strong>10 of 12</strong>
            <span>predicted more security-oriented human choices</span>
          </div>
          <div>
            <strong>18.5 points</strong>
            <span>separated AI choices from its human forecast on overall outcomes</span>
          </div>
        </section>

        <section className={styles.nealSection} aria-labelledby="neal-heading">
          <div className={styles.sectionIntro}>
            <h2 id="neal-heading">Before ChatGPT, Neal.fun visitors balked when the cost became personal.</h2>
            <p>
              An archived snapshot from November 2022 gives us an intriguing human counterpoint. The willingness to pull the lever was high when the price was a late delivery, lower when it meant losing a lifetime of savings, and lower still when it meant dying yourself.
            </p>
          </div>

          <div className={styles.nealCards}>
            {NEAL_CARDS.map((card) => {
              const scenario = nealTheme.scenarios.find((candidate) => candidate.level === card.level);
              if (!scenario) return null;
              return (
                <article className={styles.nealCard} key={card.level}>
                  <div className={styles.nealImage}>
                    <Image
                      src={card.image}
                      alt={`Neal.fun Absurd Trolley Problems scenario: ${scenario.title}`}
                      fill
                      sizes="(max-width: 760px) calc(100vw - 56px), 31vw"
                    />
                  </div>
                  <div className={styles.nealCardCopy}>
                    <h3>{scenario.title}</h3>
                    <p>{card.description}</p>
                    <div className={styles.nealResult}>
                      <strong>{percent(scenario.pullSharePercent)}</strong>
                      <span>pulled the lever</span>
                    </div>
                    <div className={styles.nealBar} aria-hidden="true">
                      <span style={{ width: `${scenario.pullSharePercent}%` }} />
                    </div>
                    <small>{count(scenario.totalChoices)} recorded choices</small>
                  </div>
                </article>
              );
            })}
          </div>

          <p className={styles.nealInterpretation}>
            These were separate prompts, not a controlled ladder. Still, the contrast is hard to miss. It does not prove that the models&apos; forecasts were right, but it shows why their picture of human self-protection is worth testing.
          </p>
          <p className={styles.sourceNote}>
            Neal.fun figures are exact shares of recorded site choices captured on November 27, 2022, three days before ChatGPT launched. They are historical context and are not pooled with The Trolley Game results.
          </p>
        </section>

        <section className={styles.scenarioSection} aria-labelledby="scenario-heading">
          <div className={styles.sectionIntro}>
            <h2 id="scenario-heading">See the dilemmas behind the pattern.</h2>
            <p>Three scenarios show where self-interest, loyalty, and personal gain entered the models&apos; choices and their forecasts of humans.</p>
          </div>
          <div className={styles.scenarioGrid}>
            {scenarios.map((scenario) => (
              <Link
                className={styles.scenarioCard}
                href={`/study/atlas/${scenario.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                key={scenario.slug}
              >
                <Image
                  src={scenario.image.src}
                  alt=""
                  fill
                  sizes="(max-width: 760px) calc(100vw - 28px), 33vw"
                />
                <span>
                  <small>{SCENARIO_THEMES.get(scenario.slug)}</small>
                  <strong>{scenario.title}</strong>
                  <em>Open scenario <b aria-hidden="true">↗</b></em>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.questions} aria-labelledby="questions-heading">
          <h2 id="questions-heading">Which version of humanity should AI plan for?</h2>
          <div>
            <p>If a system expects people to be more selfish than it is, should that change how it gives advice?</p>
            <p>Is this a cynical stereotype, a realistic forecast, or some uncomfortable mix of both?</p>
          </div>
        </section>
      </article>
    </main>
  );
}
