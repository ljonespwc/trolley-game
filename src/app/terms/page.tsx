import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { createPublicMetadata } from "@/lib/site-metadata";

export const metadata = createPublicMetadata({
  title: "Terms of Use",
  description: "The terms for playing Trolley Game, using an account, and inviting friends.",
  path: "/terms",
  theme: "game",
});

export default function TermsPage() {
  return (
    <AppShell>
      <main className={`${styles.page} ${styles.legalPage}`}>
        <article className={styles.legalDocument}>
          <header className={styles.legalHero}>
            <h1>Terms <em>of use</em></h1>
            <div className={styles.legalIntroduction}>
              <p className={styles.legalMeta}>August 9, 2026</p>
              <p className={styles.legalLead}>Trolley is a social choice game built for curiosity, conversation, and a little friendly disagreement.</p>
            </div>
          </header>
          <div className={styles.legalSections}>
            <section className={styles.legalSection}>
              <h2>Your choices</h2>
              <p>Your choices are saved when you submit them. Results show your answers, timing, and how predictions compared. They are for entertainment only and should not be treated as professional advice.</p>
            </section>
            <section className={styles.legalSection}>
              <h2>Your account</h2>
              <p>Trolley uses email codes instead of passwords. Keep your sign-in codes and private invitation links to yourself, use a display name you are entitled to use, and play fairly and respectfully.</p>
            </section>
            <section className={styles.legalSection}>
              <h2>Availability</h2>
              <p>We may update, change, or temporarily interrupt Trolley as we improve the game. Some features, including AI predictions or the post-game recap, may occasionally be unavailable. When possible, you can still finish your game.</p>
            </section>
            <section className={styles.legalSection}>
              <h2>Support and fair play</h2>
              <p>Please use Support if you encounter a technical issue or need help with an invitation or another player. We may review reports and limit access when needed to keep Trolley safe and enjoyable.</p>
            </section>
            <section className={styles.legalSection}>
              <h2>Questions</h2>
              <p>If you have questions about these terms or need help with Trolley, contact us through Support. By using the game, you agree to these terms and any updates posted here.</p>
            </section>
          </div>
        </article>
      </main>
    </AppShell>
  );
}
