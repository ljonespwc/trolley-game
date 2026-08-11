import type { Metadata } from "next";
import Link from "next/link";

import { acceptInvitationAction, declineInvitationAction, startInvitedPlayAction } from "@/app/invite/actions";
import { AppShell } from "@/components/trolley/app-shell";
import { ReportInvitationAbuse } from "@/components/trolley/report-invitation-abuse";
import styles from "@/components/trolley/trolley.module.css";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadInvitationPreview } from "@/lib/invitations/data";

const challengeTitle = "A private Trolley challenge";
const challengeDescription = "Play the full Trolley game, see what AI predicts about you, then compare your choices with a friend.";

export const metadata: Metadata = {
  title: challengeTitle,
  description: challengeDescription,
  robots: { index: false, follow: false },
  openGraph: {
    title: challengeTitle,
    description: challengeDescription,
    type: "website",
    images: [{
      url: "/assets/ui/trolley-reference.png",
      width: 1672,
      height: 941,
      alt: "A red trolley climbing a steep hill toward a track switch.",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: challengeTitle,
    description: challengeDescription,
    images: ["/assets/ui/trolley-reference.png"],
  },
};

export default async function InvitationPage({ params, searchParams }: {
  params: Promise<{ token: string }>; searchParams: Promise<{ accepted?: string; declined?: string; error?: string }>;
}) {
  const { token } = await params; const query = await searchParams; const [preview, user] = await Promise.all([loadInvitationPreview(token), getVerifiedUser()]);
  if (!preview) return <SafeUnavailable message="This challenge is unavailable." token={token} />;
  const terminal = ["expired", "revoked", "declined"].includes(preview.state);
  const claimedByOther = preview.acceptedUserId && preview.acceptedUserId !== user?.id;
  if (terminal || claimedByOther || query.error === "claimed") return <SafeUnavailable message={preview.state === "expired" ? `This challenge expired. Ask ${preview.subjectName} for a new invitation.` : claimedByOther || query.error === "claimed" ? "This challenge has already been claimed." : "This challenge is no longer available."} token={token} />;
  const isAccepted = preview.acceptedUserId === user?.id && ["claimed", "started", "completed"].includes(preview.state);
  return <AppShell hideNavigation><main className={styles.page}><section className={styles.factualResult} aria-labelledby="challenge-title">
    <header className={styles.resultHeader}><p className={styles.eyebrow}>Private challenge · {preview.modeTitle}</p><h1 id="challenge-title">{preview.subjectName} picked you.</h1>
      <p>You’ll get the full {preview.modeTitle} game—including warm-ups and AI predictions about your own choices. When you finish, you and {preview.subjectName} can compare all ten decisions.</p></header>
    <div className={styles.unavailableNotice}><strong>Your choices first. The comparison after.</strong><span>When you finish, you and {preview.subjectName} will see each other’s ten answers and exactly where you agreed.</span></div>
    <p>{preview.channel === "email" ? "This invitation is for one person and can be accepted only with the invited email address." : "This link is for one person. The first person to accept it gets the invitation."} About 7 minutes. No right answers. This preview contains no answers, score, recipient email, or Circle roster. The mode cannot be switched inside this invitation.</p>
    {query.error === "wrong_email" && <p className={styles.formError} role="alert">Use the invited email address, or ask {preview.subjectName} for a new invitation. The invited address is not shown here.</p>}
    {isAccepted || query.accepted ? <>
      <div className={styles.unavailableNotice}><strong>Invitation accepted</strong><span>Reopening this link returns to the same private comparison.</span></div>
      <form action={startInvitedPlayAction}><input name="token" type="hidden" value={token}/><button className={styles.primaryAction} type="submit">{preview.state === "completed" ? "See comparison" : preview.state === "started" ? "Continue" : `Start ${preview.modeTitle}`}</button></form>
    </> : user ? <div className={styles.resultActions}>
      <form action={acceptInvitationAction}><input name="token" type="hidden" value={token} /><button className={styles.primaryAction} type="submit">Accept and continue</button></form>
      {preview.channel === "email" && <form action={declineInvitationAction}><input name="token" type="hidden" value={token} /><button className={styles.secondaryAction} type="submit">Decline</button></form>}
    </div> : <Link className={styles.primaryAction} href={`/sign-in?next=${encodeURIComponent(`/invite/${token}`)}`}>Verify email to accept</Link>}
    <Link href={`/play/${preview.setSlug}`}>Play {preview.modeTitle} independently instead</Link>
    <ReportInvitationAbuse token={token} />
  </section></main></AppShell>;
}

function SafeUnavailable({ message, token }: { message: string; token: string }) {
  return <AppShell hideNavigation><main className={styles.page}><section className={styles.centeredPanel}><p className={styles.eyebrow}>Private challenge</p><h1>{message}</h1><p>No subject answers or recipient identity are available here.</p><Link href="/">Go to Trolley</Link>{/^[A-Za-z0-9_-]{43}$/.test(token) && <ReportInvitationAbuse token={token} />}</section></main></AppShell>;
}
