import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { CheckCircle } from "@phosphor-icons/react/dist/ssr/CheckCircle";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { NumberCircleOne } from "@phosphor-icons/react/dist/ssr/NumberCircleOne";
import { NumberCircleThree } from "@phosphor-icons/react/dist/ssr/NumberCircleThree";
import { NumberCircleTwo } from "@phosphor-icons/react/dist/ssr/NumberCircleTwo";
import { Play } from "@phosphor-icons/react/dist/ssr/Play";
import type { Metadata } from "next";
import Link from "next/link";

import { acceptInvitationAction, startInvitedPlayAction } from "@/app/invite/actions";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadInvitationPreview, type InvitationPreview } from "@/lib/invitations/data";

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

type ChallengeActionState = "verify" | "start" | "continue" | "completed";

function actionState(preview: InvitationPreview, acceptedByUser: boolean, signedIn: boolean): ChallengeActionState {
  if (!signedIn) return "verify";
  if (!acceptedByUser || preview.state === "created" || preview.state === "claimed") return "start";
  if (preview.state === "started") return "continue";
  return "completed";
}

function ActionIcon({ state }: { state: ChallengeActionState }) {
  if (state === "verify") return <EnvelopeSimple aria-hidden="true" size={52} weight="duotone" />;
  if (state === "start") return <Play aria-hidden="true" size={52} weight="duotone" />;
  if (state === "continue") return <ArrowRight aria-hidden="true" size={52} weight="duotone" />;
  return <CheckCircle aria-hidden="true" size={52} weight="duotone" />;
}

export default async function InvitationPage({ params, searchParams }: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { token } = await params;
  const query = await searchParams;
  const [preview, user] = await Promise.all([loadInvitationPreview(token), getVerifiedUser()]);
  if (!preview) return <SafeUnavailable message="This challenge is unavailable." />;

  const terminal = ["expired", "revoked", "declined"].includes(preview.state);
  const claimedByOther = preview.acceptedUserId && preview.acceptedUserId !== user?.id;
  if (terminal || claimedByOther || query.error === "claimed") {
    const message = preview.state === "expired"
      ? `This challenge expired. Ask ${preview.subjectName} for a new invitation.`
      : claimedByOther || query.error === "claimed"
        ? "This challenge has already been claimed."
        : "This challenge is no longer available.";
    return <SafeUnavailable message={message} />;
  }

  const acceptedByUser = preview.acceptedUserId === user?.id
    && ["claimed", "started", "completed"].includes(preview.state);
  const state = actionState(preview, acceptedByUser, Boolean(user));
  const actionHeading = state === "verify"
    ? "Verify your email."
    : state === "start"
      ? "Ready when you are."
      : state === "continue"
        ? "Pick up where you left off."
        : "Your comparison is ready.";
  const actionCopy = state === "verify"
    ? preview.channel === "email"
      ? "Use the email address that received this invitation. We’ll send a six-digit code."
      : "Use an email you can access. We’ll send a six-digit code."
    : state === "start"
      ? `Start with four quick warm-ups, then face the ten ${preview.modeTitle} dilemmas.`
      : state === "continue"
        ? "We’ll take you back to the next unfinished step."
        : `See where you and ${preview.subjectName} made the same call—and where you split.`;

  return (
    <AppShell hideNavigation>
      <main className={`${styles.page} ${styles.challengePage}`}>
        <section className={styles.challengeLanding} aria-labelledby="challenge-title">
          <div className={styles.challengeLandingIntro}>
            <p className={styles.challengeEyebrow}>Private challenge · {preview.modeTitle}</p>
            <h1 id="challenge-title">{preview.subjectName} <em>picked you.</em></h1>
            <p>Face the same ten dilemmas. The AI will predict your choices, then you and {preview.subjectName} can compare every answer.</p>
            <ol className={styles.challengeSteps} aria-label="How this private challenge works">
              <li><NumberCircleOne aria-hidden="true" size={36} weight="duotone" /><span><strong>Give the AI four clues</strong><small>Quick warm-ups shape its predictions.</small></span></li>
              <li><NumberCircleTwo aria-hidden="true" size={36} weight="duotone" /><span><strong>Make ten decisions</strong><small>Your answers stay private while you play.</small></span></li>
              <li><NumberCircleThree aria-hidden="true" size={36} weight="duotone" /><span><strong>Compare with {preview.subjectName}</strong><small>See every match and every split.</small></span></li>
            </ol>
          </div>

          <div className={styles.challengeLandingPanel}>
            <div className={styles.challengeActionHeading}>
              <ActionIcon state={state} />
              <div>
                <p>{preview.modeTitle}</p>
                <h2>{actionHeading}</h2>
              </div>
            </div>
            <p className={styles.challengeActionCopy}>{actionCopy}</p>

            {query.error === "wrong_email" ? (
              <p className={styles.formError} role="alert">Use the email address that received this invitation, or ask {preview.subjectName} for a new one.</p>
            ) : null}
            {query.error === "unavailable" ? (
              <p className={styles.formError} role="alert">This challenge could not be opened. Please try again.</p>
            ) : null}

            {state === "verify" ? (
              <Link className={styles.primaryAction} href={`/sign-in?next=${encodeURIComponent(`/invite/${token}`)}`}>Verify email</Link>
            ) : (
              <form className={styles.challengeActionForm} action={state === "start" && !acceptedByUser ? acceptInvitationAction : startInvitedPlayAction}>
                <input name="token" type="hidden" value={token} />
                <button className={styles.primaryAction} type="submit">
                  {state === "start" ? `Start ${preview.modeTitle}` : state === "continue" ? `Continue ${preview.modeTitle}` : "See your comparison"}
                </button>
              </form>
            )}

          </div>
        </section>
      </main>
    </AppShell>
  );
}

function SafeUnavailable({ message }: { message: string }) {
  return (
    <AppShell hideNavigation>
      <main className={styles.page}>
        <section className={styles.centeredPanel}>
          <p className={styles.eyebrow}>Private challenge</p>
          <h1>{message}</h1>
          <p>No answers or private identity details are available here.</p>
          <Link href="/">Go to Trolley</Link>
        </section>
      </main>
    </AppShell>
  );
}
