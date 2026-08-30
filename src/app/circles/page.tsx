import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { createPrivateMetadata } from "@/lib/site-metadata";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { getVerifiedUser } from "@/lib/auth/server";

export const metadata = createPrivateMetadata("Your Friends");

const modeImages = {
  high_stakes: "/assets/ui/high-stakes-card.png",
  social_stakes: "/assets/ui/social-stakes-card.png",
} as const;

export default async function CirclesPage() {
  const user = await getVerifiedUser();
  if (!user) redirect("/sign-in?next=/circles");

  return (
    <AppShell currentSection="circle">
      <main className={`${styles.page} ${styles.resultsPage}`}>
        <section className={styles.resultsGateway} aria-labelledby="circles-title">
          <header className={styles.resultsGatewayHeader}>
            <h1 id="circles-title">Your <em>Friends.</em></h1>
            <p>Manage invitations and see who has finished each game.</p>
          </header>
          <div className={styles.resultsModeGrid}>
            {CONTENT_CATALOG.questionSets.map((set) => (
              <Link
                aria-label={`Open ${set.title} friends`}
                className={`${styles.resultsModeCard} ${set.mode === "high_stakes" ? styles.resultsHighMode : styles.resultsSocialMode}`}
                href={`/circle/${set.slug}`}
                key={set.slug}
              >
                <Image alt="" aria-hidden="true" className={styles.resultsModeImage} fill sizes="(max-width: 720px) calc(100vw - 2rem), 584px" src={modeImages[set.mode]} />
                <span className={styles.resultsModeShade} aria-hidden="true" />
                <div className={styles.resultsModeContent}>
                  <div className={styles.resultsModeCopy}>
                    <h2>{set.title}</h2>
                    <p>Manage invitations, see who’s playing, and open finished comparisons.</p>
                  </div>
                  <strong>Open <span aria-hidden="true">→</span></strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
