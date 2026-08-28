import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { getScenarioAtlas, type ScenarioPreview } from "@/lib/study-source";

import styles from "../study.module.css";

export function ScenarioPreviewLink({
  scenario,
  href,
  children,
  className,
  id,
  ariaLabel,
}: Readonly<{
  scenario: ScenarioPreview;
  href: string;
  children: ReactNode;
  className?: string;
  id?: string;
  ariaLabel?: string;
}>) {
  const [choiceA, choiceB] = scenario.choices;

  return (
    <span className={styles.scenarioPreviewLink}>
      <Link
        className={`${styles.scenarioPreviewTrigger}${className ? ` ${className}` : ""}`}
        data-scenario-preview="true"
        id={id}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel ?? `Open ${scenario.title} in a new tab`}
      >
        {children}
      </Link>
      <span className={styles.scenarioPreviewCard} aria-hidden="true">
        <Image
          src={scenario.image.src}
          width={scenario.image.width}
          height={scenario.image.height}
          alt=""
          sizes="300px"
        />
        <span className={styles.scenarioPreviewCopy}>
          <strong>{scenario.title}</strong>
          <span>{scenario.lede}</span>
          <span className={styles.scenarioPreviewChoices}>
            <em>[{choiceA.name}]</em>
            <em>[{choiceB.name}]</em>
          </span>
        </span>
      </span>
    </span>
  );
}

export function ScenarioPreviewLinkBySlug({
  slug,
  children,
  className,
  ariaLabel,
}: Readonly<{
  slug: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}>) {
  const scenario = getScenarioAtlas(slug);
  if (!scenario) throw new Error(`Missing dilemma preview for ${slug}.`);

  return (
    <ScenarioPreviewLink
      scenario={scenario}
      href={`/study/atlas/${slug}`}
      className={className}
      ariaLabel={ariaLabel}
    >
      {children}
    </ScenarioPreviewLink>
  );
}
