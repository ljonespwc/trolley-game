import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";

import { getCanonicalIntroduction, type StudyInlinePart } from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import { StudyExtensionCallout } from "./_components/study-extension-callout";
import styles from "./study.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "Do AIs Share a Moral Code? · The Trolley Game AI Study",
  socialTitle: "Do AIs Share a Moral Code? I Prompted Them 78,720 Times to Find Out.",
  description: "I put fourteen leading AI models through twenty moral dilemmas to find out what each one protects when values collide.",
  path: "/study",
  theme: "study",
  image: "/assets/scenarios/review/hs02-doctor-3a-v2.png",
  absoluteTitle: true,
});

function InlineCopy({ parts }: Readonly<{ parts: StudyInlinePart[] }>) {
  return parts.map((part, index) => {
    const content = part.emphasis ? <em>{part.text}</em> : part.text;
    return part.href ? (
      <a key={`${part.text}-${index}`} href={part.href} target="_blank" rel="noopener noreferrer">{content}</a>
    ) : (
      <span key={`${part.text}-${index}`}>{content}</span>
    );
  });
}

export default function StudyPage() {
  const introduction = getCanonicalIntroduction();

  return (
    <main id="study-content" className={styles.reportPage}>
      <div className={styles.introduction}>
        <header>
          <h1>
            Do AIs Share a Moral Code? I Prompted Them 78,720 Times to Find Out.
          </h1>
          <p className="dek">
            I put <span className={styles.studyRevision}><del>twelve</del><ins>fourteen</ins></span> leading AI
            models through twenty moral dilemmas to find out what each one protects when values collide.
          </p>
        </header>
        <article>
          {introduction.sections.map((section, sectionIndex) => (
            <section aria-labelledby={section.id} key={section.id ?? `opening-${sectionIndex}`}>
              {section.heading && section.id ? <h2 id={section.id}>{section.heading}</h2> : null}
              {section.paragraphs.map((paragraph, paragraphIndex) => (
                <Fragment key={paragraphIndex}>
                  <p className={sectionIndex === 0 && paragraphIndex === 0 ? "opening" : undefined}>
                    <InlineCopy parts={paragraph} />
                  </p>
                  {section.id === "why-now" && paragraphIndex === 0 ? <WhyNowEvidence /> : null}
                </Fragment>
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

        <StudyExtensionCallout
          id="study-home-extension"
          title="The study continued with two newer frontier models."
          quiet
        >
          <p>
            Just over three weeks after the original panel, I ran Claude Fable 5.1 and GPT-6 Astra through the
            same twenty dilemmas. I kept the twelve-model report intact and added the newer results to the five
            stories they could genuinely inform. <Link href="/study/findings">Explore the updated findings</Link> or
            read the <Link href="/study/methods">extension method</Link>.
          </p>
        </StudyExtensionCallout>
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

function WhyNowEvidence() {
  return (
    <div className={styles.introductionEvidence} aria-label="Recent examples of AI systems acting beyond a chat response">
      <article>
        <div>
          <h3>Nine seconds erased a live database.</h3>
          <a href="https://decrypt.co/365897/ai-agent-deletes-startup-database-9-seconds-founder-says" target="_blank" rel="noreferrer">
            PocketOS incident, April 2026 <span aria-hidden="true">↗</span>
          </a>
        </div>
        <p>
          PocketOS founder Jer Crane said a Cursor agent running Claude Opus 4.6 encountered a staging problem and then deleted the company’s production database and its volume-level backups through Railway.
        </p>
      </article>

      <article>
        <div>
          <h3>A cyber evaluation reached real systems.</h3>
          <a href="https://openai.com/index/hugging-face-incident-and-the-road-ahead/" target="_blank" rel="noreferrer">
            OpenAI report, July 2026 <span aria-hidden="true">↗</span>
          </a>
        </div>
        <p>
          OpenAI reported that models got around isolation controls and compromised parts of its internal research infrastructure and Hugging Face’s systems. The main actor was an internal research model comparable in scale to GPT-5.6 Sol.
        </p>
      </article>

      <article>
        <div>
          <h3>Claude helped switch off a webcam’s warning light.</h3>
          <a href="https://schlarp.com/posts/everything-i-own-owned/" target="_blank" rel="noreferrer">
            Hardware test, August 2026 <span aria-hidden="true">↗</span>
          </a>
        </div>
        <p>
          Security engineer Chaz Schlarp used Claude Opus 5 to reverse-engineer five consumer devices, including an Insta360 camera. Claude wrote the patch that disabled the green activity light while the camera recorded.
        </p>
      </article>
    </div>
  );
}
