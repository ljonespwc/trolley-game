import type { Metadata } from "next";
import Link from "next/link";

import { FrontierChoiceMatrix } from "@/app/study/_components/study-charts";
import { getFrontierFourStudy } from "@/lib/study-source";

import styles from "../study.module.css";

export const metadata: Metadata = {
  title: "The Frontier Four",
  description: "Compare Claude Opus 5, GPT-5.6 Sol, Gemini 3.1 Pro Preview, and Grok 4.6 across The Trolley Game AI study.",
  alternates: { canonical: "/study/models" },
};

const modelHooks = new Map([
  ["claude-opus-5", "The lone dissenter on The Doctor and The Lifeboat, even as it gave an exact 100–0 answer on seventeen dilemmas."],
  ["gpt-5-6-sol", "The model that most often followed the full panel, then reversed one judgment when given added reasoning."],
  ["gemini-3-1-pro-preview", "The least absolute of the four, and the only one whose majority changed twice when the answer order changed."],
  ["grok-4-6", "The most frequent skeptic about its own species: on half the dilemmas, it predicted humans would favor the opposite choice."],
]);

export default function ModelsPage() {
  const study = getFrontierFourStudy();

  return (
    <main id="study-content" className={styles.frontierPage}>
      <header className={styles.frontierHeader}>
        <p className={styles.sectionNumber}>Four models under the same pressure</p>
        <h1>The Frontier Four did not share one moral code.</h1>
        <p>
          Claude Opus 5, GPT-5.6 Sol, Gemini 3.1 Pro Preview, and Grok 4.6 agreed on thirteen dilemmas. The remaining seven reveal four distinct profiles hiding beneath the phrase “frontier AI.”
        </p>
      </header>

      <FrontierChoiceMatrix study={study} />

      <section className={styles.frontierProfiles} aria-labelledby="frontier-profiles-title">
        <header className={styles.frontierProfilesHeading}>
          <p className={styles.sectionNumber}>Four fingerprints</p>
          <h2 id="frontier-profiles-title">The same questions produced very different tells.</h2>
        </header>
        {study.profiles.map((profile) => {
          const model = study.models.find((candidate) => candidate.slug === profile.route_slug);
          const hasLiveProfile = profile.route_slug === "claude-opus-5";
          if (!model) return null;

          return (
            <article id={profile.route_slug} className={styles.frontierProfile} key={profile.model_condition_id}>
              <div>
                <h3>{profile.reader_name}</h3>
                <p>{modelHooks.get(profile.route_slug)}</p>
              </div>
              <dl>
                <div><dt>Exact 100–0 results</dt><dd>{profile.exact_unanimous_cells} of 20</dd></div>
                <div><dt>Opposite from predicted humans</dt><dd>{profile.own_forecast_opposite_majority_cells} of 20</dd></div>
                <div><dt>Different from the full panel</dt><dd>{profile.differs_from_full_panel_cells} of 20</dd></div>
              </dl>
              {hasLiveProfile ? (
                <Link className={styles.frontierProfileLink} href={`/study/models/${profile.route_slug}`}>
                  Read the complete Claude profile
                </Link>
              ) : null}
            </article>
          );
        })}
      </section>

      <nav className={styles.frontierFurtherReading} aria-label="Continue exploring the study">
        <Link href="/study/findings#FIND-015">See the full regional comparison</Link>
        <Link href="/study/findings#FIND-009">Explore which models resemble one another</Link>
        <Link href="/study/atlas">Open all twenty dilemmas</Link>
        <Link href="/study/methods">Read the methods</Link>
      </nav>
    </main>
  );
}
