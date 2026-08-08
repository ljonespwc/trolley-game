import Link from "next/link";
import { notFound } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { loadHumanityBoard } from "@/lib/humanity/data";

export const revalidate = 300;

export function generateStaticParams() {
  return CONTENT_CATALOG.questionSets.flatMap((set) =>
    set.dilemmas.map((dilemma) => ({ setSlug: set.slug, dilemmaId: dilemma.id })),
  );
}

export default async function HumanityDilemmaPage({ params }: {
  params: Promise<{ setSlug: string; dilemmaId: string }>;
}) {
  const { setSlug, dilemmaId } = await params;
  const board = await loadHumanityBoard(setSlug);
  const item = board?.items.find((candidate) => candidate.dilemmaId === dilemmaId);
  if (!board || !item) notFound();
  const outcome = item.publicOutcome === "ai_right" ? "AI was right"
    : item.publicOutcome === "humanity_surprised" ? "Humanity surprised the AI"
      : "Still gathering answers";
  return (
    <AppShell statusLabel={board.modeTitle}>
      <main className={styles.page}>
        <section className={styles.factualResult} aria-labelledby="outcome-title">
          <header className={styles.resultHeader}>
            <p className={styles.eyebrow}>AI vs Humanity · {board.modeTitle}</p>
            <h1 id="outcome-title">{item.title}</h1>
            <p>{item.scenario}</p>
          </header>
          <div className={styles.unavailableNotice}>
            <strong>{outcome}</strong>
            <span>n={item.eligibleCount} eligible answers. {board.setStatus === "retired"
              ? "This retired set may show its frozen public directions and percentages."
              : "No choice direction, percentage, forecast direction, or personal data is public while this set is active."}</span>
            {board.setStatus === "retired" && item.participantOptionAShare !== null && (
              <span>Participants choosing Option A: {(item.participantOptionAShare * 100).toFixed(1)}%.</span>
            )}
          </div>
          <div className={styles.resultActions}>
            <Link className={styles.lockAction} href={`/play/${board.modeSlug}`}>Make your choices</Link>
            <Link className={styles.secondaryAction} href={`/humanity/${board.modeSlug}`}>Full {board.modeTitle} board</Link>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
