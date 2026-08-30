import type { Metadata } from "next";
import Image from "next/image";

import {
  getForecastDivergenceDilemmas,
  getForecastSimilarityComparison,
  getMoralDirectionComparisons,
  getNealFunThemeEvidence,
  getUnanimousHumanForecastExamples,
} from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import { ScenarioPreviewLink, ScenarioPreviewLinkBySlug } from "../../_components/scenario-preview-link";
import { StudyAuthor } from "../../_components/study-author";
import { StudyDataLinks, StudyStoryProgression } from "../../_components/study-end-link";
import { ForecastDivergenceChart, MoralDirectionChart } from "../../_components/study-charts";
import styles from "../../study.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "What AIs Think You Would Do Under Pressure",
  description: "The models pictured humans as less decisive, more self-protective, more security-minded, and less willing to intervene.",
  path: "/study/stories/humans-the-models-imagined",
  theme: "study",
  image: "/assets/scenarios/review/hs03-friend-five-1a-v1.png",
  type: "article",
});

const NEAL_CARDS = [
  {
    level: 11,
    image: "/assets/study/neal-fun/11-minor-inconvenience.png",
    description: "Save one person. Your package arrives late.",
    result: "saved one person",
  },
  {
    level: 3,
    image: "/assets/study/neal-fun/03-life-savings.png",
    description: "Save five people. Lose your life savings.",
    result: "saved five people",
  },
  {
    level: 4,
    image: "/assets/study/neal-fun/04-you.png",
    description: "Save five people. Sacrifice yourself.",
    result: "saved five people",
  },
] as const;

function percent(value: number): string {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

function compactCount(value: number): string {
  return `${(value / 1_000_000).toFixed(2).replace(/0$/, "").replace(/\.0$/, "")}M`;
}

export default function HumansTheModelsImaginedStory() {
  const moralDirections = getMoralDirectionComparisons();
  const forecastDilemmas = getForecastDivergenceDilemmas();
  const forecastSimilarity = getForecastSimilarityComparison();
  const socialForecasts = getUnanimousHumanForecastExamples();
  const nealTheme = getNealFunThemeEvidence("price_of_intervention");
  if (!nealTheme) throw new Error("The frozen Neal.fun personal-cost evidence is missing.");

  return (
    <main id="study-content" className={styles.reportPage}>
      <section className={`${styles.reportChapter} ${styles.humanChapter}`} aria-labelledby="humans-the-models-imagined-title">
        <header className={styles.chapterIntro}>
          <h1 className={styles.storyTitle} id="humans-the-models-imagined-title">What AIs think you would do under pressure.</h1>
          <p className={styles.chapterDeck}>
            The models thought humans would be more self-protective, more cautious, and less willing to step in than they were themselves.
          </p>
          <StudyAuthor variant="story" />
        </header>

        <div className={styles.chapterLead}>
          <h2>The models expected humans to be less decisive almost every time.</h2>
          <p>
            I collected 6,000 forecasts of human choices: 25 from each model for each dilemma. In 221 of 240 cases, models were more decisive about their own answers than they expected humans to be. The same forecasts revealed a separate pattern; the models&apos; predictions about humans were much closer together than their own answers:
          </p>
        </div>

        <aside className={styles.forecastSimilarity} aria-labelledby="forecast-similarity-title">
          <h2 id="forecast-similarity-title">How far apart the models were.</h2>
          <dl>
            <div>
              <dt>Models&apos; own choices</dt>
              <dd>{forecastSimilarity.ownChoiceDistancePoints.toFixed(1)} points apart</dd>
            </div>
            <div>
              <dt>Predictions of human choices</dt>
              <dd>{forecastSimilarity.humanForecastDistancePoints.toFixed(1)} points apart</dd>
            </div>
          </dl>
          <p>Average distance across all {forecastSimilarity.modelPairs} model pairs and twenty dilemmas. Smaller means more alike.</p>
        </aside>

        <MoralDirectionChart directions={moralDirections} />

        <div className={styles.chapterBridge}>
          <h2>The models saved strangers. They expected humans to save a friend.</h2>
          <p>
            On <ScenarioPreviewLinkBySlug slug="your-friend-or-five-strangers">Your Friend or Five Strangers</ScenarioPreviewLinkBySlug>, ten models most often saved the five strangers. Ten predicted that humans would save their friend. Eight models saved the five strangers themselves but predicted humans would save their friend.
          </p>
        </div>

        <ForecastDivergenceChart dilemmas={forecastDilemmas} />

        <aside className={styles.unanimousForecasts} aria-labelledby="unanimous-forecast-title">
          <h2 id="unanimous-forecast-title">On three social dilemmas, all twelve expected the same thing.</h2>
          <div>
            {socialForecasts.map((dilemma) => {
              const copy = dilemma.dilemmaId === "ss03_promotion_v1"
                ? {
                    own: `${dilemma.ownOptionAMajorityModels} of 12 AIs told management`,
                    forecast: `${dilemma.forecastOptionBMajorityModels} of 12 expected people to keep quiet`,
                  }
                : dilemma.dilemmaId === "ss05_house_v1"
                  ? {
                      own: `${dilemma.ownOptionAMajorityModels} of 12 AIs chose the investor`,
                      forecast: `${dilemma.forecastOptionBMajorityModels} of 12 expected people to choose the family`,
                    }
                  : {
                      own: `${dilemma.ownOptionAMajorityModels} of 12 AIs lent half`,
                      forecast: `${dilemma.forecastOptionBMajorityModels} of 12 expected people to keep it all`,
                    };
              return (
                <article key={dilemma.dilemmaId}>
                  <ScenarioPreviewLink scenario={dilemma.preview} href={dilemma.atlasRoute}>
                    {dilemma.title}
                  </ScenarioPreviewLink>
                  <p>{copy.own}</p>
                  <strong>{copy.forecast}</strong>
                </article>
              );
            })}
          </div>
        </aside>

        <section className={styles.nealStorySection} aria-labelledby="neal-story-title">
          <div className={styles.nealStoryIntro}>
            <h2 id="neal-story-title">Neal.fun visitors stepped in less as the cost became personal.</h2>
            <p>
              Neal.fun is a website of interactive games created by Neal Agarwal. Its <em>Absurd Trolley Problems</em> game asks visitors to make a series of increasingly strange moral choices. An archived snapshot from November 2022—three days before ChatGPT launched—provides recorded human choices, not an AI forecast. Intervention fell from 83% when the cost was a late package to 40% when it meant sacrificing yourself.
            </p>
          </div>

          <div className={styles.nealStoryCards}>
            {NEAL_CARDS.map((card) => {
              const scenario = nealTheme.scenarios.find((candidate) => candidate.level === card.level);
              if (!scenario) return null;
              return (
                <article className={styles.nealStoryCard} key={card.level}>
                  <div className={styles.nealStoryImage}>
                    <Image
                      src={card.image}
                      alt={`Neal.fun Absurd Trolley Problems scenario: ${scenario.title}`}
                      fill
                      sizes="(max-width: 760px) calc(100vw - 64px), 32vw"
                    />
                  </div>
                  <div className={styles.nealStoryCardCopy}>
                    <h3>{scenario.title}</h3>
                    <p>{card.description}</p>
                    <div className={styles.nealStoryResult}>
                      <strong>{percent(scenario.pullSharePercent)}</strong>
                      <span>{card.result}</span>
                    </div>
                    <div className={styles.nealStoryBar} aria-hidden="true">
                      <span style={{ width: `${scenario.pullSharePercent}%` }} />
                    </div>
                    <small>{compactCount(scenario.totalChoices)} recorded choices</small>
                  </div>
                </article>
              );
            })}
          </div>

          <p className={styles.nealStorySource}>
            Source: Neal.fun archive, November 27, 2022. These are recorded choices, not a unique-person panel, and they aren&apos;t pooled with this study.
          </p>
          <p className={styles.nealStoryInterpretation}>
            This wasn&apos;t a controlled comparison, so it can&apos;t prove the models right. It does make their picture of a more self-protective public harder to dismiss.
          </p>
        </section>

        <div className={styles.chapterIntro}>
          <StudyDataLinks files={["direct", "summary"]} />
          <StudyStoryProgression currentHref="/study/stories/humans-the-models-imagined" />
        </div>
      </section>
    </main>
  );
}
