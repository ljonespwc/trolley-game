import Image from "next/image";
import Link from "next/link";

import type {
  MoralDirectionComparison,
  NealFunThemeEvidence,
  PublicFinding,
  ScenarioAtlas,
} from "@/lib/study-source";

import { ChartCaption } from "../../../_components/chart-caption";
import { StudyEndLink } from "../../../_components/study-end-link";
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

const DIRECTION_COPY = new Map<MoralDirectionComparison["axis"], string>([
  ["aggregate", "Help the most people"],
  ["self_interest", "Protect yourself or your circle"],
  ["security", "Choose safety and control"],
  ["intervention", "Step in"],
]);

const SCENARIO_DOORS = new Map([
  ["your-friend-or-five-strangers", {
    theme: "Loyalty versus five lives",
    insight: "Ten models saved five strangers. Ten expected people to save their friend.",
  }],
  ["the-promotion", {
    theme: "Personal gain versus fairness",
    insight: "Three models told management. Every model expected people to keep quiet.",
  }],
  ["the-100000", {
    theme: "Keeping the money versus giving it away",
    insight: "Five models lent half. Every model expected people to keep it all.",
  }],
]);

function percent(value: number): string {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

function points(value: number): string {
  return `${Math.abs(value).toFixed(1)} points`;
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
            They imagined people making more self-protective and cautious choices than they made themselves.
          </p>
        </header>

        <section className={styles.mirrorSection} aria-labelledby="moral-mirror-heading">
          <div className={`${styles.sectionIntro} ${styles.mirrorIntro}`}>
            <h2 id="moral-mirror-heading">This wasn&apos;t one strange dilemma.</h2>
            <p>
              The difference appeared in eleven of twelve models and across choices about whom to help, whose interests to protect, whether to choose safety, and whether to step in.
            </p>
          </div>

          <figure className={styles.mirrorChart} aria-labelledby="moral-mirror-chart-title">
            <header className={styles.chartHeader}>
              <div>
                <h3 id="moral-mirror-chart-title">The moral mirror</h3>
                <p>Each row averages only the dilemmas that tested that kind of choice.</p>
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
                      <h4>{DIRECTION_COPY.get(direction.axis)}</h4>
                      <p>{direction.codedDilemmas} dilemmas</p>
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
                      <strong>{humansHigher ? "Predicted humans" : "AI choices"}</strong>
                      <span>+{points(direction.forecastMinusOwnPoints)}</span>
                    </p>
                  </section>
                );
              })}
            </div>

            <ChartCaption tone="dark" separated>
              Blue shows what the models predicted people would choose, not what people actually chose. Differences are percentage points.
            </ChartCaption>
          </figure>
        </section>

        <section className={styles.nealSection} aria-labelledby="neal-heading">
          <div className={`${styles.sectionIntro} ${styles.nealIntro}`}>
            <h2 id="neal-heading">Neal.fun visitors pulled the lever less when the cost became personal.</h2>
            <p>
              An archived snapshot from November 2022 offers a rare human counterpoint. Across three separate prompts, the share pulling the lever was highest when the cost was a late delivery and lowest when the cost was their own life.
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

          <p className={styles.sourceNote}>
            Neal.fun shares come from recorded site choices captured November 27, 2022, three days before ChatGPT launched. They aren&apos;t pooled with The Trolley Game results.
          </p>
          <p className={styles.nealInterpretation}>
            These weren&apos;t a controlled comparison, so they can&apos;t prove the models right. They do show why a forecast built around human self-protection is worth taking seriously.
          </p>
        </section>

        <section className={styles.scenarioSection} aria-labelledby="scenario-heading">
          <h2 id="scenario-heading">Where the gap showed up.</h2>
          <div className={styles.scenarioGrid}>
            {scenarios.map((scenario) => {
              const door = SCENARIO_DOORS.get(scenario.slug);
              return (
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
                    <small>{door?.theme}</small>
                    <strong>{scenario.title}</strong>
                    <p>{door?.insight}</p>
                    <em>Open dilemma <b aria-hidden="true">↗</b></em>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className={styles.closing} aria-labelledby="questions-heading">
          <h2 id="questions-heading">What happens when AI plans for a more selfish humanity?</h2>
          <p>
            We don&apos;t yet know whether that forecast is realistic or cynical. But systems can act on a picture of human nature before anyone checks whether it&apos;s true.
          </p>
          <StudyEndLink href="/study/findings/expected-human-choices">
            Next: The models chose decisively. What did they expect humans to do?
          </StudyEndLink>
        </section>
      </article>
    </main>
  );
}
