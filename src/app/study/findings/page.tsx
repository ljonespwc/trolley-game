import type { Metadata } from "next";
import Link from "next/link";

import { getFindingIndex } from "@/lib/study-source";

import styles from "../study.module.css";

export const metadata: Metadata = {
  title: "Findings",
  description: "Explore the primary and narrower findings from The Trolley Game AI study.",
  alternates: { canonical: "/study/findings" },
};

export default function FindingsPage() {
  const findings = getFindingIndex();

  return (
    <main id="study-content" className={styles.indexPage}>
      <header className={styles.indexHeader}>
        <p className={styles.sectionNumber}>Sixteen ways into the data</p>
        <h1>What We Found</h1>
        <p>The main report tells one story. This index keeps the narrower, stranger stories within reach.</p>
      </header>
      <ol className={styles.fullFindingList}>
        {findings.map((finding, index) => (
          <li id={finding.id} key={finding.id}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h2>{finding.title}</h2>
              <p>{finding.chapter}</p>
            </div>
            {finding.id === "FIND-001" ? <Link href="/study#first-finding-title">Read in the report</Link> : <small>Full section follows in the production pass</small>}
          </li>
        ))}
      </ol>
    </main>
  );
}
