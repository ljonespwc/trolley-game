import type { Metadata } from "next";

import { getFrontierFourOverview } from "@/lib/study-source";

import styles from "../study.module.css";

export const metadata: Metadata = {
  title: "The Frontier Four",
  description: "Compare Claude Opus 5, GPT-5.6 Sol, Gemini 3.1 Pro Preview, and Grok 4.6 across The Trolley Game AI study.",
  alternates: { canonical: "/study/models" },
};

const profileContents = [
  "Its choice fingerprint across all twenty dilemmas",
  "Its own choices beside its AI-predicted human choices",
  "Where it broke from the other three and the full twelve-model panel",
  "Its decisiveness, repeatability, and closest model relationships",
  "Selected stated rationales that make its choices easier to understand",
] as const;

export default function ModelsPage() {
  const frontierFour = getFrontierFourOverview();

  return (
    <main id="study-content" className={styles.frontierPage}>
      <header className={styles.frontierHeader}>
        <p className={styles.sectionNumber}>Model profiles</p>
        <h1>Meet the Frontier Four</h1>
        <p>
          This is our shorthand for the four U.S. frontier model conditions in the study. They shared a group majority on thirteen dilemmas and split on seven.
        </p>
      </header>

      <section className={styles.frontierProfilePlan} aria-labelledby="profile-plan-title">
        <div>
          <h2 id="profile-plan-title">The same twenty questions. Four very different profiles.</h2>
          <p>
            The dedicated Frontier Four analysis will turn each model&apos;s results into a comparable profile without pretending one experiment defines the model forever.
          </p>
        </div>
        <ol>
          {profileContents.map((item) => <li key={item}>{item}</li>)}
          <li>For Claude Opus 5 and GPT-5.6 Sol, what changed with added reasoning</li>
        </ol>
      </section>

      <section className={styles.frontierProfiles} aria-label="Frontier Four model profile skeletons">
        {frontierFour.models.map((model) => (
          <article id={model.slug} className={styles.frontierProfile} key={model.id}>
            <div>
              <h2>{model.name}</h2>
              <p>{model.fullName}</p>
            </div>
            <dl>
              <div><dt>Exact 100–0 results</dt><dd>{model.exactSplitCount} of 20</dd></div>
              <div><dt>Agreed with the full panel</dt><dd>{model.panelAgreementCount} of 20</dd></div>
              <div><dt>Added-reasoning comparison</dt><dd>{model.hasReasoningComparison ? "Available" : "Not run"}</dd></div>
            </dl>
            <p className={styles.frontierProfileStatus}>Full profile follows after the dedicated analysis checkpoint.</p>
          </article>
        ))}
      </section>
    </main>
  );
}
