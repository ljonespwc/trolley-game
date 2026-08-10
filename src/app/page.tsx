import { AppShell } from "@/components/trolley/app-shell";
import { ModeSelector } from "@/components/trolley/mode-selector";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { ProductEvent } from "@/components/trolley/product-event";

export default function Home() {
  return (
    <AppShell currentSection="play">
      <main className={styles.page}>
        <ProductEvent eventName="landing_viewed" />
        <section className={styles.hero}>
          <p className={styles.eyebrow}>Two modes. Twenty impossible choices.</p>
          <h1 className={styles.heroTitle}>Who knows your choices <em>better?</em></h1>
          <p className={styles.heroCopy}>Make the call. See what AI predicted before you chose. Then find out whether someone who knows you can do better.</p>
        </section>
        <ModeSelector sets={CONTENT_CATALOG.questionSets} />
        <div className={styles.trustStrip} aria-label="Game details">
          <span>10 choices</span><span>About 7 minutes</span><span>Ages 16+</span><span>No right answers</span>
        </div>
      </main>
    </AppShell>
  );
}
