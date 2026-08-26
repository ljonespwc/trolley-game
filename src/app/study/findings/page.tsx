import type { Metadata } from "next";
import Link from "next/link";

import { getFindingIndex } from "@/lib/study-source";

import styles from "../study.module.css";

export const metadata: Metadata = {
  title: "Findings",
  description: "Explore the primary and narrower findings from The Trolley Game AI study.",
  alternates: { canonical: "/study/findings" },
};

const liveFindingLinks = new Map([
  ["FIND-001", { href: "/study#first-finding-title", label: "Read in the report" }],
  ["FIND-002", { href: "/study#forecast-divergence-title", label: "See the forecast chart" }],
  ["FIND-014", { href: "/study#forecast-divergence-title", label: "See the forecast chart" }],
  ["FIND-003", { href: "/study/models/claude-opus-5#claude-reasoning-title", label: "See the Claude evidence" }],
  ["FIND-006", { href: "/study/models/claude-opus-5", label: "See one complete profile" }],
  ["FIND-004", { href: "/study/models/claude-opus-5#claude-reasoning-title", label: "See the Claude evidence" }],
  ["FIND-015", { href: "/study/models#frontier-four-map", label: "Compare the Frontier Four" }],
  ["FIND-013", { href: "/study/models/claude-opus-5", label: "See the fresh-control result" }],
  ["FIND-009", { href: "/study/models/claude-opus-5#claude-relations-title", label: "See the Claude comparison" }],
  ["FIND-005", { href: "/study/models/claude-opus-5#claude-reasoning-title", label: "See the Claude evidence" }],
  ["FIND-007", { href: "/study/atlas/the-doctor#the-doctor-rationale-summary-title", label: "See rationale evidence" }],
]);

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
        {findings.map((finding, index) => {
          const liveLink = liveFindingLinks.get(finding.id);
          return (
            <li id={finding.id} key={finding.id}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h2>{finding.title}</h2>
                <p>{finding.chapter}</p>
              </div>
              {liveLink ? <Link href={liveLink.href}>{liveLink.label}</Link> : <small>Full section follows in the production pass</small>}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
