import Link from "next/link";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { getVerifiedUser } from "@/lib/auth/server";

export const metadata = { title: "Your Circles", robots: { index: false, follow: false } };

export default async function CirclesPage() {
  const user = await getVerifiedUser();
  if (!user) redirect("/sign-in?next=/circles");

  return (
    <AppShell currentSection="circle">
      <main className={styles.page}>
        <section className={styles.factualResult} aria-labelledby="circles-title">
          <header className={styles.resultHeader}>
            <h1 id="circles-title">Your Circles.</h1>
            <p>Each mode keeps its invitations, completed pairs, and Circle result separate.</p>
          </header>
          <div className={styles.modeGrid}>
            {CONTENT_CATALOG.questionSets.map((set) => (
              <article className={styles.modeCard} key={set.slug}>
                <h2>{set.title}</h2>
                <p>See invitation progress, completed Pair results, and your private Circle view for this mode.</p>
                <Link className={styles.secondaryAction} href={`/circle/${set.slug}`}>
                  Open {set.title} Circle
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
