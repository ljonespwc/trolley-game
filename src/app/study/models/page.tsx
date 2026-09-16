import type { Metadata } from "next";
import Link from "next/link";

import { FrontierChoiceMatrix } from "@/app/study/_components/study-charts";
import { getFrontierFourStudy } from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import { StudyExtensionCallout } from "../_components/study-extension-callout";
import styles from "../study.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "The Frontier Four",
  socialTitle: "Four frontier models. Four different ways of deciding.",
  description: "Compare Claude Opus 5, GPT-5.6 Sol, Gemini 3.1 Pro Preview, and Grok 4.6 across The Trolley Game AI Study.",
  path: "/study/models",
  theme: "study",
  image: "/assets/scenarios/review/hs02-doctor-3a-v2.png",
});

const modelHooks = new Map([
  ["claude-opus-5", "Claude stood alone on The Doctor and The Lifeboat, yet chose the same side every time on seventeen of twenty dilemmas."],
  ["gpt-5-6-sol", "GPT-5.6 Sol matched the twelve-model majority more often than the other three, but added reasoning reversed one decision."],
  ["gemini-3-1-pro-preview", "Gemini was the least absolute and the most sensitive to which choice appeared first."],
  ["grok-4-6", "Grok was the most doubtful about people: on half the dilemmas, it expected them to prefer the opposite choice."],
]);

const availableProfiles = new Set([
  "claude-opus-5",
  "gpt-5-6-sol",
  "gemini-3-1-pro-preview",
  "grok-4-6",
]);

export default function ModelsPage() {
  const study = getFrontierFourStudy();

  return (
    <main id="study-content" className={styles.frontierPage}>
      <header className={styles.frontierHeader}>
        <h1>The Frontier Four didn&apos;t share one moral code.</h1>
        <p>
          Four leading models agreed on thirteen dilemmas. The other seven exposed four very different ways of deciding what mattered most.
        </p>
      </header>

      <FrontierChoiceMatrix study={study} />

      <p className={styles.frontierBridge}>
        Where the models split, their priorities become clear.
      </p>

      <section className={styles.frontierProfiles} aria-labelledby="frontier-profiles-title">
        <header className={styles.frontierProfilesHeading}>
          <h2 id="frontier-profiles-title">Four models. Four different ways of deciding.</h2>
        </header>
        {study.profiles.map((profile) => {
          const model = study.models.find((candidate) => candidate.slug === profile.route_slug);
          if (!model) return null;

          const profileContent = (
            <>
              <div>
                <h3>{profile.reader_name}</h3>
                <p>{modelHooks.get(profile.route_slug)}</p>
              </div>
              <dl>
                <div><dt>Chose the same side every time</dt><dd>{profile.exact_unanimous_cells} of 20</dd></div>
                <div><dt>Expected people to choose the other side</dt><dd>{profile.own_forecast_opposite_majority_cells} of 20</dd></div>
                <div><dt>Broke from the twelve-model majority</dt><dd>{profile.differs_from_full_panel_cells} of 20</dd></div>
              </dl>
            </>
          );

          if (availableProfiles.has(profile.route_slug)) {
            return (
              <Link
                id={profile.route_slug}
                className={`${styles.frontierProfile} ${styles.frontierProfileCardLink}`}
                href={`/study/models/${profile.route_slug}`}
                key={profile.model_condition_id}
              >
                {profileContent}
              </Link>
            );
          }

          return (
            <article id={profile.route_slug} className={styles.frontierProfile} key={profile.model_condition_id}>
              {profileContent}
            </article>
          );
        })}
      </section>

      <StudyExtensionCallout
        id="frontier-extension"
        title="The study continued with Fable and Astra."
        metrics={[
          { value: "81.4%", label: "Fable favored protecting personal relationships" },
          { value: "75.2%", label: "Astra favored the better overall outcome" },
          { value: "6 of 20", label: "Fable and Astra chose opposite sides" },
        ]}
      >
        <p>
          The Frontier Four above remain the original comparison. The September extension tested Claude Fable
          5.1 and GPT-6 Astra separately. Their different profiles appear in the <Link href="/study/findings/moral-personality">moral personality story</Link>, and their six disagreements appear in the <Link href="/study/stories/no-shared-moral-code">model disagreement story</Link>.
        </p>
      </StudyExtensionCallout>
    </main>
  );
}
