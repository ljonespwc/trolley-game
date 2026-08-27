import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { getCanonicalIntroduction, type StudyInlinePart } from "@/lib/study-source";

import styles from "./study.module.css";

export const metadata: Metadata = {
  title: "Do AIs Share a Moral Code? We Prompted Them 70,720 Times to Find Out.",
  description:
    "Twelve leading AI models. Twenty moral dilemmas. One test: when values collide, what does each model protect?",
  alternates: { canonical: "/study" },
};

function InlineCopy({ parts }: Readonly<{ parts: StudyInlinePart[] }>) {
  return parts.map((part, index) => part.emphasis ? (
    <em key={`${part.text}-${index}`}>{part.text}</em>
  ) : (
    <span key={`${part.text}-${index}`}>{part.text}</span>
  ));
}

export default function StudyPage() {
  const introduction = getCanonicalIntroduction();

  return (
    <main id="study-content" className={styles.reportPage}>
      <div className={styles.introduction}>
        <header>
          <h1>{introduction.headline}</h1>
          <p className="dek">{introduction.deck}</p>
        </header>
        <article>
          {introduction.sections.map((section, sectionIndex) => (
            <section aria-labelledby={section.id} key={section.id ?? `opening-${sectionIndex}`}>
              {section.heading && section.id ? <h2 id={section.id}>{section.heading}</h2> : null}
              {section.paragraphs.map((paragraph, paragraphIndex) => (
                <p className={sectionIndex === 0 && paragraphIndex === 0 ? "opening" : undefined} key={paragraphIndex}>
                  <InlineCopy parts={paragraph} />
                </p>
              ))}
              {section.questions.length > 0 ? (
                <ol className="questions">
                  {section.questions.map((question) => (
                    <li key={question.number}><b>{question.number}</b><span>{question.text}</span></li>
                  ))}
                </ol>
              ) : null}
            </section>
          ))}
        </article>
      </div>

      <section className={styles.studyDoorways} aria-labelledby="study-doorways-title">
        <header className={styles.studyDoorwaysHeader}>
          <h2 id="study-doorways-title">Choose where to start.</h2>
          <p>The findings tell the larger stories. The model profiles compare the best-known AIs. The Atlas lets you inspect every dilemma for yourself.</p>
        </header>

        <div className={styles.studyDoorwayList}>
          <Link className={`${styles.studyDoorway} ${styles.findingsDoorway}`} href="/study/findings">
            <div className={styles.studyDoorwayCopy}>
              <h3>Sixteen insights about AI morality.</h3>
              <p>Follow the disagreements, reversals, strange alliances, and assumptions about human nature one finding at a time.</p>
              <strong>Explore the findings <span aria-hidden="true">→</span></strong>
            </div>
            <div className={styles.findingsDoorwayGraphic} aria-hidden="true">
              <span>Choices</span>
              <span>Predictions</span>
              <span>Reasoning</span>
              <b>16</b>
            </div>
          </Link>

          <Link className={`${styles.studyDoorway} ${styles.frontierDoorway}`} href="/study/models">
            <div className={styles.studyDoorwayCopy}>
              <h3>Meet the Frontier Four.</h3>
              <p>See how Claude Opus 5, GPT-5.6 Sol, Gemini 3.1 Pro Preview, and Grok 4.6 handled the same twenty moral dilemmas.</p>
              <strong>Compare the models <span aria-hidden="true">→</span></strong>
            </div>
            <div className={styles.frontierDoorwayGraphic} aria-hidden="true">
              <span>Claude</span>
              <span>GPT</span>
              <span>Gemini</span>
              <span>Grok</span>
            </div>
          </Link>

          <Link className={`${styles.studyDoorway} ${styles.atlasDoorway}`} href="/study/atlas">
            <Image
              src="/assets/scenarios/review/hs02-doctor-3a-v2.png"
              width={1672}
              height={941}
              alt="A surgeon stands apart from three people on the listing deck of a damaged ferry."
            />
            <div className={styles.studyDoorwayCopy}>
              <h3>See every moral dilemma the models faced.</h3>
              <p>Explore each scenario, compare the model results, see what they expected people to choose, and read their rationale.</p>
              <strong>Open the Scenario Atlas <span aria-hidden="true">→</span></strong>
            </div>
          </Link>
        </div>
      </section>
    </main>
  );
}
