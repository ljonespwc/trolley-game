import Link from "next/link";

import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";

export default function NotFound() {
  return (
    <AppShell hideNavigation>
      <main className={styles.page}>
        <section className={styles.centeredPanel}>
          <p className={styles.eyebrow}>Wrong track</p>
          <h1>This page isn’t here.</h1>
          <p>The link may be incomplete, expired, or pointing to a page that no longer exists.</p>
          <div className={styles.recoveryActions}>
            <Link className={styles.primaryAction} href="/">Go to Trolley</Link>
            <Link href="/support">Get support</Link>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
