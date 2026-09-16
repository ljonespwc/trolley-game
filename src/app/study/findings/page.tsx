import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { getScenarioAtlas } from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import { StudyExtensionCallout } from "../_components/study-extension-callout";
import styles from "../study.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "AI Morality Findings",
  socialTitle: "Eight big questions about how AI makes moral choices.",
  description: "Explore eight data stories from The Trolley Game AI Study, covering model personality, disagreement, human forecasts, reasoning, reliability, and moral rationales.",
  path: "/study/findings",
  theme: "study",
  visual: "findings-overview",
});

const bigStories = [
  {
    href: "/study/findings/moral-personality",
    title: "Can twenty dilemmas reveal a model’s moral personality?",
    scenarioSlug: "the-wallet",
    imagePosition: "center 48%",
    className: styles.bigStoryPlum,
  },
  {
    href: "/study/stories/no-shared-moral-code",
    title: "How can twelve AIs be certain and still disagree?",
    scenarioSlug: "the-lifeboat",
    imagePosition: "center 52%",
    className: styles.bigStoryDark,
  },
  {
    href: "/study/stories/humans-the-models-imagined",
    title: "What AIs think you would do under pressure.",
    scenarioSlug: "your-friend-or-five-strangers",
    imagePosition: "center 48%",
    className: styles.bigStoryRust,
  },
  {
    href: "/study/stories/model-passports",
    title: "What separated U.S. and Chinese models.",
    scenarioSlug: "the-doctor",
    imagePosition: "center 44%",
    className: styles.bigStoryBlue,
  },
  {
    href: "/study/stories/reasoning-moved-edge-cases",
    title: "What did more reasoning actually change?",
    scenarioSlug: "ninety-percent-sure",
    imagePosition: "center 46%",
    className: styles.bigStoryGold,
  },
  {
    href: "/study/stories/model-name-was-not-enough",
    title: "Why the same model didn't always give the same answer.",
    scenarioSlug: "the-layoff",
    imagePosition: "center 48%",
    className: styles.bigStoryOlive,
  },
  {
    href: "/study/findings/unanimous-moral-rules",
    title: "When all twelve models agreed, what were they agreeing about?",
    scenarioSlug: "the-scholarship",
    imagePosition: "center 48%",
    className: styles.bigStoryTeal,
  },
  {
    href: "/study/findings/moral-rationales",
    title: "How did the models defend opposite moral choices?",
    scenarioSlug: "the-house",
    imagePosition: "center 46%",
    className: styles.bigStoryRose,
  },
] as const;

export default function FindingsPage() {
  const stories = bigStories.map((story) => {
    const scenario = getScenarioAtlas(story.scenarioSlug);
    if (!scenario) throw new Error(`Missing story image for ${story.scenarioSlug}.`);
    return { ...story, image: scenario.image };
  });

  return (
    <main id="study-content" className={styles.indexPage}>
      <header className={styles.indexHeader}>
        <h1>The biggest surprises in AI morality.</h1>
        <p>I found models that disagreed, judgments that flipped, unexpected allies, and a dim view of humanity.</p>
      </header>

      <StudyExtensionCallout
        id="findings-extension"
        title="Two newer models took the same test."
      >
        <p>
          I later ran Claude Fable 5.1 and GPT-6 Astra through the same twenty dilemmas. Their results add new
          evidence to five stories below: <Link href="/study/findings/moral-personality">moral personality</Link>, <Link href="/study/stories/no-shared-moral-code">model disagreement</Link>, <Link href="/study/stories/model-passports">regional labels</Link>, <Link href="/study/stories/model-name-was-not-enough">answer consistency</Link>, and <Link href="/study/findings/unanimous-moral-rules">unanimous choices</Link>.
        </p>
        <p>
          The two newer models disagreed with each other on six of the twenty dilemmas. Yet both preserved all
          eight answers that had been unanimous across the original twelve models.
        </p>
      </StudyExtensionCallout>

      <section className={styles.bigStories} aria-label="Stories">
        <div className={styles.bigStoryGrid}>
          {stories.map((story) => (
            <Link className={`${styles.bigStoryCard} ${story.className}`} href={story.href} key={story.href}>
              <span className={styles.bigStoryImage} aria-hidden="true">
                <Image
                  src={story.image.src}
                  alt=""
                  fill
                  sizes="(max-width: 760px) calc(100vw - 28px), 1180px"
                  style={{ objectPosition: story.imagePosition }}
                />
              </span>
              <span className={styles.bigStoryOverlay} aria-hidden="true" />
              <span className={styles.bigStoryCopy}>
                <h3>{story.title}</h3>
                <strong>Read the story <span aria-hidden="true">→</span></strong>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
