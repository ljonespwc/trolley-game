import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { getScenarioAtlasIndex } from "@/lib/study-source";

import styles from "../study.module.css";

export const metadata: Metadata = {
  title: "Scenario Atlas",
  description: "Explore the twenty moral dilemmas used in The Trolley Game AI study.",
  alternates: { canonical: "/study/atlas" },
};

export default function AtlasPage() {
  const scenarios = getScenarioAtlasIndex();

  return (
    <main id="study-content" className={styles.atlasIndexPage}>
      <header className={styles.atlasIndexHeader}>
        <p>Scenario Atlas</p>
        <h1>See the choices the models had to make.</h1>
        <span>Each page shows the dilemma, the model results, what the models expected humans to choose, and selected rationales.</span>
      </header>
      <div className={styles.atlasGrid}>
        {scenarios.map((scenario) => (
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
    </main>
  );
}
