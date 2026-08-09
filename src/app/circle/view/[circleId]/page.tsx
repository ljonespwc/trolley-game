import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { CircleResult } from "@/components/trolley/circle-result";
import styles from "@/components/trolley/trolley.module.css";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadCircleResult, type CircleResultData } from "@/lib/circle/data";

export const metadata = { title: "Private Circle", robots: { index: false, follow: false } };

export default async function JoinedCirclePage({ params }: { params: Promise<{ circleId: string }> }) {
  const { circleId } = await params;
  const user = await getVerifiedUser();
  if (!user) redirect(`/sign-in?next=/circle/view/${encodeURIComponent(circleId)}`);
  let result: CircleResultData;
  try { result = await loadCircleResult(circleId, user.id); } catch { notFound(); }
  return <AppShell accountControl={{ href: "/account", label: "Account" }}>
    <main className={styles.page}><CircleResult result={result} /></main>
  </AppShell>;
}
