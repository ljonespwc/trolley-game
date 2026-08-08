import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { PrivateLinkShare } from "@/components/trolley/private-link-share";
import styles from "@/components/trolley/trolley.module.css";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadInvitationPreview } from "@/lib/invitations/data";

export const metadata = { title: "Share private challenge", robots: { index: false, follow: false } };
export default async function ShareInvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params; const [preview, user] = await Promise.all([loadInvitationPreview(token), getVerifiedUser()]);
  if (!preview) notFound(); if (!user) redirect(`/sign-in?next=/invite/share/${token}`); if (preview.subjectUserId !== user.id) notFound();
  const h = await headers(); const host = h.get("x-forwarded-host") ?? h.get("host") ?? "127.0.0.1:3000";
  const url = `${host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https"}://${host}/invite/${token}`;
  const text = `I picked you to prove you know me better than AI does. I played ${preview.modeTitle}, and that’s the mode you’ll play too. Make the same ten choices and predict mine. This private link works once and expires in 7 days.`;
  return <AppShell accountControl={{ href: `/circle/${preview.setSlug}`, label: "Circle" }}><main className={styles.page}><section className={styles.factualResult}>
    <header className={styles.resultHeader}><p className={styles.eyebrow}>{preview.modeTitle} · Link created</p><h1>Send it directly.</h1><p>Anyone with this link can claim it. It expires {new Date(preview.expiresAt).toLocaleString()} and can be revoked until claimed.</p></header>
    <PrivateLinkShare invitationId={preview.id} text={text} url={url} />
    <p className={styles.pendingActions}>Copy/share-sheet completion proves only that local action. Trolley will not label it delivered, received, read, claimed, or completed.</p>
  </section></main></AppShell>;
}
