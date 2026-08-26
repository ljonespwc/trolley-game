import Link from "next/link";

import styles from "./study.module.css";

export default function StudyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={styles.studyShell}>
      <a className={styles.skipLink} href="#study-content">
        Skip to the study
      </a>
      <header className={styles.studyNav}>
        <Link className={styles.studyWordmark} href="/study">
          The Trolley Game Study
        </Link>
        <nav aria-label="Study navigation">
          <Link href="/study/findings">Findings</Link>
          <Link href="/study/models">Frontier Four</Link>
          <Link href="/study/atlas">Scenario Atlas</Link>
          <Link href="/study/methods">Methods</Link>
          <Link href="/">Play the game</Link>
        </nav>
      </header>
      {children}
      <footer className={styles.studyFooter}>
        <p>The Trolley Game AI Study</p>
        <nav aria-label="Study footer navigation">
          <Link href="/study">Report</Link>
          <Link href="/study/findings">Findings</Link>
          <Link href="/study/models">Frontier Four</Link>
          <Link href="/study/atlas">Atlas</Link>
          <Link href="/study/methods">Methods</Link>
        </nav>
      </footer>
    </div>
  );
}
