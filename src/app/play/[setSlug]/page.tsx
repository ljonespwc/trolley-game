import { notFound } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { DilemmaRenderer } from "@/components/trolley/dilemma-renderer";
import { OtherModeLink, ResultShell } from "@/components/trolley/result-shell";
import { WarmupCard } from "@/components/trolley/warmup-card";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return CONTENT_CATALOG.questionSets.map((set) => ({ setSlug: set.slug }));
}

export default async function RendererReviewPage({ params }: { params: Promise<{ setSlug: string }> }) {
  const { setSlug } = await params;
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) notFound();
  const other = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug !== set.slug)!;
  const warmups = CONTENT_CATALOG.warmupBank.questions.slice(0, 4);

  return (
    <AppShell minimal statusLabel="Mode review">
      <main className={styles.page}>
        <header className={styles.reviewHeader}>
          <p className={styles.eyebrow}>Local renderer review · no answers are saved</p>
          <h1>{set.title}</h1>
          <p className={styles.reviewNotice}>{set.framing} This milestone review renders the exact versioned copy, shared placeholder system, and complete choice-label pairs without starting a gameplay run.</p>
          <ProgressPreview />
        </header>

        <section className={styles.warmupSection} aria-labelledby="warmup-heading">
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>Shared profile</p><h2 className={styles.sectionTitle} id="warmup-heading">Four warm-up slots</h2></div>
            <p className={styles.sectionMeta}>Bank {CONTENT_CATALOG.warmupBank.version}</p>
          </div>
          <div className={styles.warmupGrid}>
            {warmups.map((question, index) => <WarmupCard key={question.id} question={question} slot={index + 1} />)}
          </div>
        </section>

        <section className={styles.dilemmaSection} aria-labelledby="dilemma-heading">
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>Exact draft catalog</p><h2 className={styles.sectionTitle} id="dilemma-heading">All ten dilemmas</h2></div>
            <p className={styles.sectionMeta}>Placeholder {set.dilemmas[0].asset.kind === "placeholder" ? set.dilemmas[0].asset.placeholderVersion : "approved"}</p>
          </div>
          <div className={styles.dilemmaList}>
            {set.dilemmas.map((dilemma, index) => (
              <DilemmaRenderer
                dilemma={dilemma}
                key={dilemma.id}
                mode={set.mode}
                optionOrder={index % 2 === 0 ? ["A", "B"] : ["B", "A"]}
              />
            ))}
          </div>
        </section>

        <section className={styles.resultPrimitives} aria-labelledby="results-heading">
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>Mode-isolated primitives</p><h2 className={styles.sectionTitle} id="results-heading">Result shells</h2></div>
          </div>
          <div className={styles.resultGrid}>
            <ResultShell mode={set.mode} state="locked" title="Your ten choices" />
            <ResultShell mode={set.mode} state="below_threshold" title="Humanity" />
          </div>
          <OtherModeLink label={other.title} slug={other.slug} />
        </section>
      </main>
    </AppShell>
  );
}

function ProgressPreview() {
  return (
    <div className={styles.progress}>
      <div className={styles.progressLine}><span>Question 6 of 10</span><span>60%</span></div>
      <div aria-label="Question 6 of 10" aria-valuemax={10} aria-valuemin={1} aria-valuenow={6} className={styles.progressTrack} role="progressbar">
        <div className={styles.progressFill} style={{ width: "60%" }} />
      </div>
    </div>
  );
}
