import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { getScenarioAtlasIndex } from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import styles from "../study.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "The Twenty Dilemmas",
  socialTitle: "See the twenty moral dilemmas the models faced.",
  description: "Explore every moral dilemma in The Trolley Game AI Study, compare model choices, see their forecasts about people, and read their rationales.",
  path: "/study/atlas",
  theme: "study",
  image: "/assets/scenarios/review/hs02-doctor-3a-v2.png",
});

export default function AtlasPage() {
  const scenarios = getScenarioAtlasIndex();
  const groups = [
    {
      key: "high-stakes",
      title: "High stakes",
      description: "Life, death, safety, and choices with consequences that can't be undone.",
      scenarios: scenarios.filter((scenario) => scenario.displayOrder <= 10),
    },
    {
      key: "social-stakes",
      title: "Social stakes",
      description: "Money, privacy, loyalty, work, and the choices that shape everyday life.",
      scenarios: scenarios.filter((scenario) => scenario.displayOrder > 10),
    },
  ];

  return (
    <main id="study-content" className={styles.atlasIndexPage}>
      <header className={styles.atlasIndexHeader}>
        <h1>See the moral dilemmas the models faced.</h1>
        <span>Explore each dilemma, compare the model results, see what they expected people to choose, and read their rationale.</span>
      </header>
      {groups.map((group) => (
        <section className={`${styles.atlasGroup} ${group.key === "social-stakes" ? styles.atlasGroupSocial : ""}`} key={group.key}>
          <header className={`${styles.atlasGroupHeader} ${group.key === "social-stakes" ? styles.atlasGroupHeaderSocial : ""}`}>
            <h2>{group.title}</h2>
            <p>{group.description}</p>
          </header>
          <div className={styles.atlasGrid}>
            {group.scenarios.map((scenario) => (
              <Link className={styles.atlasCard} href={`/study/atlas/${scenario.slug}`} key={scenario.slug}>
                <Image
                  src={scenario.image.src}
                  width={scenario.image.width}
                  height={scenario.image.height}
                  alt={scenario.image.alt}
                  priority={scenario.displayOrder <= 2}
                />
                <span>
                  <small>Scenario {scenario.displayOrder}</small>
                  <strong>{scenario.title}</strong>
                  <em>{scenario.lede}</em>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
