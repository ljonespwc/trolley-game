import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { createPublicMetadata } from "@/lib/site-metadata";

export const metadata = createPublicMetadata({
  title: "Privacy Notice",
  description: "What Trolley Game saves, what stays private, and how account, game, and invitation data are used.",
  path: "/privacy",
  theme: "game",
});

export default function PrivacyPage() {
  return (
    <AppShell>
      <main className={`${styles.page} ${styles.legalPage}`}>
        <article className={styles.legalDocument}>
          <header className={styles.legalHero}>
            <h1>Privacy <em>notice</em></h1>
            <div className={styles.legalIntroduction}>
              <p className={styles.legalMeta}>August 8, 2026</p>
              <p className={styles.legalLead}>Trolley keeps the information it needs to save your game, show your results, and connect you with people you invite.</p>
            </div>
          </header>
          <div className={styles.legalSections}>
            <section className={styles.legalSection}>
              <h2>What Trolley keeps</h2>
              <p>Trolley saves a browser identifier, your choices, timing, and the predictions made for your game. If you create an account, we also save your email address and display name. Invitations include the details needed to create and manage them.</p>
            </section>
            <section className={styles.legalSection}>
              <h2>What stays private</h2>
              <p>Your email address, sign-in codes, private invitation links, and personal answers are not public. People you invite can see only the information needed for your shared comparison after both of you finish.</p>
            </section>
            <section className={styles.legalSection}>
              <h2>Services we use</h2>
              <p>Trolley uses service providers to run the game, send email codes and invitations, store your progress, generate AI predictions, and create an optional post-game recap. These providers handle information only as needed to deliver those features.</p>
            </section>
            <section className={styles.legalSection}>
              <h2>Retention</h2>
              <p>Guest game data may be removed after 30 days. Invitation records may be removed after they are declined, revoked, expired, or no longer needed. If you create an account, your saved game and friend invitation information remain available so you can return to them.</p>
            </section>
            <section className={styles.legalSection}>
              <h2>Getting help</h2>
              <p>If you need help or have a concern about an invitation or another player, use Support. We may review reports and limit access when needed to keep Trolley safe and enjoyable.</p>
            </section>
            <section className={styles.legalSection}>
              <h2>Updates to this notice</h2>
              <p>We may update this notice as Trolley changes. The latest version and its date will always appear on this page.</p>
            </section>
          </div>
        </article>
      </main>
    </AppShell>
  );
}
