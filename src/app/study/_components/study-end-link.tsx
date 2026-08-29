import Link from "next/link";

import styles from "./study-end-link.module.css";

const storySequence = [
  {
    href: "/study/findings/moral-personality",
    title: "Can twenty dilemmas reveal a model’s moral personality?",
  },
  {
    href: "/study/stories/no-shared-moral-code",
    title: "How can twelve AIs be certain and still disagree?",
  },
  {
    href: "/study/stories/humans-the-models-imagined",
    title: "What AIs think you would do under pressure.",
  },
  {
    href: "/study/stories/model-passports",
    title: "What separated U.S. and Chinese models.",
  },
  {
    href: "/study/stories/reasoning-moved-edge-cases",
    title: "What did more reasoning actually change?",
  },
  {
    href: "/study/stories/model-name-was-not-enough",
    title: "Why the same model didn't always give the same answer.",
  },
  {
    href: "/study/findings/unanimous-moral-rules",
    title: "When all twelve models agreed, what were they agreeing about?",
  },
  {
    href: "/study/findings/moral-rationales",
    title: "How did the models defend opposite moral choices?",
  },
] as const;

export function StudyEndLink({
  href,
  children,
  className,
}: Readonly<{
  href: string;
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <Link className={`${styles.link} ${className ?? ""}`} href={href}>
      {children} <span aria-hidden="true">→</span>
    </Link>
  );
}

export function StudyStoryProgression({
  currentHref,
}: Readonly<{
  currentHref: string;
}>) {
  const currentIndex = storySequence.findIndex((story) => story.href === currentHref);
  if (currentIndex === -1) throw new Error(`Unknown study story route: ${currentHref}`);

  const nextStory = storySequence[(currentIndex + 1) % storySequence.length];

  return (
    <nav className={styles.progression} aria-label="Story navigation">
      <Link className={styles.nextLink} href={nextStory.href}>
        <span className={styles.nextLabel}>Next story</span>
        <span className={styles.nextTitle}>{nextStory.title}</span>
        <span className={styles.nextArrow} aria-hidden="true">→</span>
      </Link>
      <Link className={styles.allStoriesLink} href="/study/findings">See all stories</Link>
    </nav>
  );
}
