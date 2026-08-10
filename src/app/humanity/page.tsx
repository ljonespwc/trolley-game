import Link from "next/link";

import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";

export const metadata = { title: "AI vs Humanity · Trolley" };

export default function HumanityIndexPage() {
  return (
    <AppShell currentSection="results">
      <main className={styles.page}>
        <section className={styles.factualResult} aria-labelledby="humanity-index-title">
          <header className={styles.resultHeader}>
            <p className={styles.eyebrow}>AI vs Humanity</p>
            <h1 id="humanity-index-title">Two different contests. No blended score.</h1>
            <p>Choose a board. Each uses its own ten dilemmas, answers, launch forecast, and sample sizes.</p>
          </header>
          <div className={styles.modeGrid}>
            {CONTENT_CATALOG.questionSets.map((set) => (
              <Link className={styles.modeCard} href={`/humanity/${set.slug}`} key={set.slug}>
                <strong>{set.title}</strong>
                <span>{set.framing}</span>
                <b>Open board</b>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
