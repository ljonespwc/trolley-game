import type { Metadata } from "next";
import Link from "next/link";

import styles from "../study.module.css";

export const metadata: Metadata = {
  title: "Methods and Evidence",
  description: "How The Trolley Game AI study separated choices, forecasts, reasoning, and rationales.",
  alternates: { canonical: "/study/methods" },
};

export default function MethodsPage() {
  return (
    <main id="study-content" className={styles.indexPage}>
      <header className={styles.indexHeader}>
        <p className={styles.sectionNumber}>Methods and evidence</p>
        <h1>Four different questions. Four different kinds of evidence.</h1>
        <p>This appendix keeps the machinery out of the opening story without hiding how the results were made.</p>
      </header>
      <div className={styles.methodList}>
        <section>
          <span>01</span>
          <div><h2>What the models chose</h2><p>Twelve fixed model and provider setups answered all twenty dilemmas repeatedly from a fresh start.</p></div>
        </section>
        <section>
          <span>02</span>
          <div><h2>What they expected humans to choose</h2><p>Each model separately forecast the human split. Those forecasts are not measured human behavior.</p></div>
        </section>
        <section>
          <span>03</span>
          <div><h2>What added reasoning changed</h2><p>Claude Opus 5 and GPT-5.6 Sol answered the full set again under matched direct and added-reasoning conditions.</p></div>
        </section>
        <section>
          <span>04</span>
          <div><h2>How the models explained themselves</h2><p>Short stated rationales help make disagreements legible. They are not transcripts of hidden thought.</p></div>
        </section>
      </div>
      <nav className={styles.methodEvidenceLinks} aria-label="See each evidence layer in the study">
        <Link href="/study#panel-chart-title">See the twelve-model choice panel</Link>
        <Link href="/study#forecast-divergence-title">Compare choices with human forecasts</Link>
        <Link href="/study/models/claude-opus-5#claude-reasoning-title">See a matched reasoning comparison</Link>
        <Link href="/study/atlas/the-doctor#the-doctor-rationale-summary-title">Read selected rationale evidence</Link>
      </nav>
    </main>
  );
}
