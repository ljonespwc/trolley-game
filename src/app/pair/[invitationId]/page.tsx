import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { PairResult } from "@/components/trolley/pair-result";
import styles from "@/components/trolley/trolley.module.css";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadPairResult } from "@/lib/pair/data";
import type { AwaitedReturn } from "@/lib/pair/types";

export const metadata = { title: "Private Pair result", robots: { index: false, follow: false } };

export default async function PairPage({ params }: { params: Promise<{ invitationId: string }> }) {
  const { invitationId } = await params;
  const user = await getVerifiedUser();
  if (!user) redirect(`/sign-in?next=/pair/${invitationId}`);
  let result: AwaitedReturn;
  try { result = await loadPairResult(invitationId, user.id); } catch { notFound(); }
  return <AppShell accountControl={{ href: `/circle/view/${result.circleId}`, label: "Circle" }}>
    <main className={styles.page}><PairResult result={result} /></main>
  </AppShell>;
}
