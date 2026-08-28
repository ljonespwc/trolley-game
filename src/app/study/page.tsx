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
          <h2 id="study-doorways-title">Explore AI morality from every angle.</h2>
        </header>

        <div className={styles.studyDoorwayList}>
          <Link className={`${styles.studyDoorway} ${styles.findingsDoorway}`} href="/study/findings">
            <div className={styles.studyDoorwayCopy}>
              <h3>The biggest surprises in AI morality.</h3>
              <p>Follow the sharpest disagreements, reversals, and strange alliances in the data.</p>
              <strong>Explore the findings <span aria-hidden="true">→</span></strong>
            </div>
            <div className={styles.findingsDoorwayGraphic} aria-hidden="true">
              <span>Certain, yet divided</span>
              <span>The humans AIs imagined</span>
              <span>What changed with reasoning</span>
            </div>
          </Link>

          <Link className={`${styles.studyDoorway} ${styles.frontierDoorway}`} href="/study/models">
            <div className={styles.studyDoorwayCopy}>
              <h3>Meet the Frontier Four.</h3>
              <p>Compare four leading U.S. models to see where their moral choices align and where they split.</p>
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
              <h3>Follow every choice back to the dilemma.</h3>
              <p>Compare each model’s answer, what it expected people to choose, and the rationale it gave.</p>
              <strong>Explore the dilemmas <span aria-hidden="true">→</span></strong>
            </div>
          </Link>
        </div>
      </section>
    </main>
  );
}
