"use client";

import Link from "next/link";

import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";

export default function ErrorPage({ retry }: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <AppShell hideNavigation>
      <main className={styles.page}>
        <section className={styles.centeredPanel}>
          <p className={styles.eyebrow}>Trolley hit a snag</p>
          <h1>Your progress should still be here.</h1>
          <p>Try this page again. If it still won’t load, return home or contact support.</p>
          <div className={styles.recoveryActions}>
            <button className={styles.primaryAction} onClick={() => retry()} type="button">Try again</button>
            <Link href="/">Go to Trolley</Link>
            <Link href="/support">Get support</Link>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
