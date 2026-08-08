import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { HumanityBoard } from "@/components/trolley/humanity-board";
import styles from "@/components/trolley/trolley.module.css";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { loadHumanityBoard } from "@/lib/humanity/data";

export async function generateStaticParams() {
  return [{ setSlug: "high-stakes-v1" }, { setSlug: "social-stakes-v1" }];
}

export default async function HumanityModePage({ params }: { params: Promise<{ setSlug: string }> }) {
  const { setSlug } = await params;
  const cookieStore = await cookies();
  const board = await loadHumanityBoard(setSlug, cookieStore.get(GUEST_COOKIE_NAME)?.value);
  if (!board) notFound();
  return (
    <AppShell statusLabel={board.modeTitle}>
      <main className={styles.page}><HumanityBoard board={board} /></main>
    </AppShell>
  );
}
