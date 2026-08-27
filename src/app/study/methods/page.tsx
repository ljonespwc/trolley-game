import type { Metadata } from "next";

import styles from "../study.module.css";

export const metadata: Metadata = {
  title: "Methods and Evidence",
  description: "How twelve AI models were tested across twenty moral dilemmas using direct choices, human forecasts, added reasoning, and stated rationales.",
  alternates: { canonical: "/study/methods" },
};

export default function MethodsPage() {
  return (
    <main id="study-content" className={styles.indexPage}>
      <header className={styles.indexHeader}>
        <h1>How we tested twelve AIs on twenty moral dilemmas.</h1>
        <p>Every result on this site comes from four separate kinds of evidence. Here&apos;s what each can tell us, and what it can&apos;t.</p>
      </header>
      <div className={styles.methodList}>
        <section>
          <div>
            <h2>What the models chose</h2>
            <p>Each of the twelve models answered every dilemma 200 times from a fresh start. That gave us 48,000 direct choices.</p>
          </div>
        </section>
        <section>
          <div>
            <h2>What they expected people to choose</h2>
            <p>In separate prompts, each model predicted how people would split on every dilemma. We collected 6,000 forecasts. These are AI predictions, not measured human behavior.</p>
          </div>
        </section>
        <section>
          <div>
            <h2>What changed with added reasoning</h2>
            <p>Claude Opus 5 and GPT-5.6 Sol answered all twenty dilemmas again, with and without added reasoning. That gave us 16,000 matched responses.</p>
          </div>
        </section>
        <section>
          <div>
            <h2>How the models explained their choices</h2>
            <p>We collected 719 valid short rationales, with three requested from every model for every dilemma. We use them as examples of the arguments models gave, not as access to hidden thought.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
