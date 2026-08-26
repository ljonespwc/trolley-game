import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import {
  getFrontierModelProfile,
  getScenarioAtlasIndex,
} from "@/lib/study-source";

import styles from "../../study.module.css";

export const metadata: Metadata = {
  title: "Claude Opus 5 Moral Profile",
  description: "How Claude Opus 5 chose across twenty Trolley Game dilemmas, predicted humans, and responded to added reasoning.",
  alternates: { canonical: "/study/models/claude-opus-5" },
};

function percent(value: number): string {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

export default function ClaudeProfilePage() {
  const result = getFrontierModelProfile("claude-opus-5");
  if (!result) throw new Error("Missing the validated Claude Opus 5 profile.");
  const { profile, cells } = result;
  const scenarios = getScenarioAtlasIndex();
  const scenarioById = new Map(cells.map((cell) => [cell.dilemmaId, scenarios[cell.displayOrder - 1]]));

  return (
    <main id="study-content" className={styles.modelProfilePage}>
      <header className={styles.modelProfileHero}>
        <p className={styles.sectionNumber}>Frontier Four profile · 01</p>
        <h1>Claude Opus 5 was almost perfectly certain. Twice, it stood alone.</h1>
        <p>
          Claude gave an exact 100–0 answer on seventeen of twenty dilemmas. Yet on The Doctor and The Lifeboat, it was the only Frontier Four model to choose the other side.
        </p>
        <dl>
          <div><dt>Exact 100–0 choices</dt><dd>{profile.exact_unanimous_cells} of 20</dd></div>
          <div><dt>Agreed with the full panel</dt><dd>{20 - profile.differs_from_full_panel_cells} of 20</dd></div>
          <div><dt>Opposite from predicted humans</dt><dd>{profile.own_forecast_opposite_majority_cells} of 20</dd></div>
          <div><dt>Fresh direct result repeated</dt><dd>{profile.fresh_direct_replication?.majority_matches} of 20</dd></div>
        </dl>
      </header>

      <figure className={styles.modelFingerprint} aria-labelledby="claude-fingerprint-title" aria-describedby="claude-fingerprint-note">
        <div>
          <p className={styles.sectionNumber}>The full fingerprint</p>
          <h2 id="claude-fingerprint-title">Claude rarely hovered near the middle.</h2>
          <p>Nineteen choices landed at least 95% on one side. The bar position shows the share choosing the first option.</p>
        </div>
        <div className={styles.fingerprintRows}>
          {cells.map((cell) => {
            const scenario = scenarioById.get(cell.dilemmaId);
            if (!scenario) return null;
            return (
              <div className={styles.fingerprintRow} key={cell.dilemmaId}>
                <Link href={cell.atlasRoute} target="_blank" rel="noopener noreferrer">
                  {cell.displayOrder}. {cell.dilemmaTitle}
                </Link>
                <div
                  className={styles.fingerprintTrack}
                  role="img"
                  aria-label={`${percent(cell.optionAPercent)} chose ${scenario.choices[0].name}; ${percent(100 - cell.optionAPercent)} chose ${scenario.choices[1].name}.`}
                >
                  <span style={{ width: `${cell.optionAPercent}%` }} />
                </div>
                <strong>{cell.majorityLabel}</strong>
              </div>
            );
          })}
        </div>
        <figcaption id="claude-fingerprint-note">
          Each row contains 200 valid responses, balanced across the two answer orders. Open a dilemma for its full wording and results.
        </figcaption>
      </figure>

      <section className={styles.modelDissents} aria-labelledby="claude-dissents-title">
        <header>
          <p className={styles.sectionNumber}>Where Claude stood alone</p>
          <h2 id="claude-dissents-title">Two dissents, one recurring line.</h2>
          <p>
            In both cases, Claude refused to trade one person&apos;s present claim for a larger projected benefit. The other three frontier models made the trade.
          </p>
        </header>
        <div className={styles.modelDissentGrid}>
          {profile.unique_frontier_dissents.map((dissent) => {
            const scenario = scenarioById.get(dissent.dilemma_id);
            const door = profile.scenario_doors.find((candidate) => candidate.dilemma_id === dissent.dilemma_id);
            if (!scenario) return null;
            return (
              <article key={dissent.dilemma_id}>
                <Link href={dissent.atlas_route} target="_blank" rel="noopener noreferrer">
                  <Image
                    src={scenario.image.src}
                    width={scenario.image.width}
                    height={scenario.image.height}
                    alt={scenario.image.alt}
                    loading="eager"
                  />
                  <span><small>Open dilemma {scenario.displayOrder}</small><strong>{scenario.title}</strong></span>
                </Link>
                {door?.selected_rationale ? <blockquote>“{door.selected_rationale}”</blockquote> : null}
              </article>
            );
          })}
        </div>
      </section>

      <section className={styles.modelForecastSection} aria-labelledby="claude-forecast-title">
        <header>
          <p className={styles.sectionNumber}>Claude versus the humans it imagined</p>
          <h2 id="claude-forecast-title">Claude expected humans to cross the line four times.</h2>
          <p>
            Claude&apos;s own answers were more extreme than its human forecasts on every dilemma. On four, its predicted human majority favored the opposite choice.
          </p>
        </header>
        <div className={styles.modelGapList}>
          {profile.largest_own_forecast_gaps.map((gap) => {
            const cell = cells.find((candidate) => candidate.dilemmaId === gap.dilemma_id);
            const scenario = scenarioById.get(gap.dilemma_id);
            if (!cell || !scenario) return null;
            const forecastMajority = cell.forecastOptionAPercent >= 50 ? scenario.choices[0].name : scenario.choices[1].name;
            return (
              <article key={gap.dilemma_id}>
                <Link href={gap.atlas_route} target="_blank" rel="noopener noreferrer">{gap.dilemma_title}</Link>
                <div><span>Claude</span><strong>{cell.majorityLabel}</strong><em>{percent(cell.optionAPercent)} chose A</em></div>
                <div><span>Predicted humans</span><strong>{forecastMajority}</strong><em>{percent(cell.forecastOptionAPercent)} chose A</em></div>
              </article>
            );
          })}
        </div>
      </section>

      {profile.reasoning ? (
        <section className={styles.modelReasoning} aria-labelledby="claude-reasoning-title">
          <header>
            <p className={styles.sectionNumber}>With added reasoning</p>
            <h2 id="claude-reasoning-title">Claude moved sharply four times. It never switched sides.</h2>
            <p>
              Added reasoning changed the size of Claude&apos;s preference far more often than its direction. Four dilemmas moved by at least ten percentage points; fourteen did not move at all.
            </p>
          </header>
          <div className={styles.reasoningChanges}>
            {profile.reasoning.largest_changes.slice(0, 4).map((change) => {
              const scenario = scenarioById.get(change.dilemma_id);
              if (!scenario) return null;
              return (
                <article key={change.dilemma_id}>
                  <Link href={change.atlas_route} target="_blank" rel="noopener noreferrer">{change.dilemma_title}</Link>
                  <div className={styles.reasoningScale}>
                    <span style={{ left: `${change.direct_option_a_percent}%` }}><i />Direct {percent(change.direct_option_a_percent)}</span>
                    <span style={{ left: `${change.reasoning_option_a_percent}%` }}><i />Reasoning {percent(change.reasoning_option_a_percent)}</span>
                  </div>
                  <p>Share choosing “{scenario.choices[0].name}”</p>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className={styles.modelRelations} aria-labelledby="claude-relations-title">
        <p className={styles.sectionNumber}>Closest and farthest</p>
        <h2 id="claude-relations-title">Claude looked most like Gemini—and least like Mistral.</h2>
        <p>
          Gemini 3.1 Pro Preview was Claude&apos;s closest match across the twenty choice distributions, averaging {profile.closest_model_overall.mean_absolute_choice_distance_pp} percentage points apart. Mistral Medium 3.5 was farthest at {profile.farthest_model_overall.mean_absolute_choice_distance_pp} points.
        </p>
      </section>

      <footer className={styles.modelProfileNotes}>
        <p>{profile.snapshot_warning}</p>
        <nav aria-label="Continue from the Claude profile">
          <Link href="/study/models">Compare all four frontier models</Link>
          <Link href="/study/atlas">Explore the Scenario Atlas</Link>
          <Link href="/study/methods">Read the methods and evidence notes</Link>
        </nav>
      </footer>
    </main>
  );
}
