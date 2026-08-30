import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { NumberCircleOne } from "@phosphor-icons/react/dist/ssr/NumberCircleOne";
import { NumberCircleThree } from "@phosphor-icons/react/dist/ssr/NumberCircleThree";
import { NumberCircleTwo } from "@phosphor-icons/react/dist/ssr/NumberCircleTwo";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import { requestPasswordlessAction, startFreshAction } from "@/app/auth/actions";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { safeNextPath } from "@/lib/auth/attempt";
import { getVerifiedUser } from "@/lib/auth/server";
import { hasReturningPlayerMarker, RETURNING_PLAYER_COOKIE } from "@/lib/auth/session-recovery";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredentialHint } from "@/lib/guest/data";
import { createPrivateMetadata } from "@/lib/site-metadata";

export const metadata = createPrivateMetadata("Sign In", "Sign in to continue a saved Trolley Game or private challenge.");

function PasswordlessForm({ error, incomingChallenge = false, invitationFlow, nextPath, recoveryFlow = false }: {
  error?: string;
  invitationFlow: boolean;
  nextPath: string;
  incomingChallenge?: boolean;
  recoveryFlow?: boolean;
}) {
  return (
    <>
      <form action={requestPasswordlessAction} className={styles.inviteAuthForm}>
        <input name="authMode" type="hidden" value={recoveryFlow ? "recovery" : "standard"} />
        <input name="nextPath" type="hidden" value={nextPath} />
        {recoveryFlow ? null : (
          <label className={styles.fieldLabel}>Display name
            <input autoComplete="nickname" maxLength={40} minLength={1} name="displayName" required />
            <span>{incomingChallenge
              ? "What the other player will see. A real name isn’t required."
              : invitationFlow
                ? "What your friend will see. A real name isn’t required."
                : "What you’ll see in the game. A real name isn’t required."}</span>
          </label>
        )}
        <label className={styles.fieldLabel}>Email
          <input autoComplete="email" inputMode="email" maxLength={254} name="email" required type="email" />
          <span>{recoveryFlow
            ? "Use the email connected to your saved game."
            : incomingChallenge
              ? "Private. Used for your code and challenge updates."
              : invitationFlow
              ? "Private. Used for your code and invitation updates."
              : "Private. Used for your code, saved games, and invitation updates."}</span>
        </label>
        {error ? <p className={styles.formError} role="alert">{error === "send"
          ? "The code could not be sent. Check the email and try again shortly."
          : recoveryFlow ? "Check the email, then try again." : "Check the name and email, then try again."}</p> : null}
        <button className={styles.primaryAction} type="submit">Send my code</button>
      </form>
      <p className={styles.trustCopy}>By continuing, you agree to the <Link href="/terms">Terms</Link> and acknowledge the <Link href="/privacy">Privacy notice</Link>.</p>
    </>
  );
}

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<{ error?: string; next?: string; reason?: string }>;
}) {
  const cookieStore = await cookies();
  const guestCredential = cookieStore.get(GUEST_COOKIE_NAME)?.value;
  const [user, query, guestHint] = await Promise.all([
    getVerifiedUser(),
    searchParams,
    resolveGuestCredentialHint(guestCredential),
  ]);
  if (user) redirect("/results");
  const nextPath = safeNextPath(query.next);
  const hasReturningMarker = hasReturningPlayerMarker(cookieStore.get(RETURNING_PLAYER_COOKIE)?.value);
  const legacyReturningPlayer = !hasReturningMarker && guestHint === "returning_account";
  const recoveryFlow = query.reason === "session-expired" || hasReturningMarker || legacyReturningPlayer;
  const invitationFlow = !recoveryFlow && nextPath.startsWith("/invite/new/");
  const incomingChallenge = !recoveryFlow && /^\/invite\/[A-Za-z0-9_-]{43}$/.test(nextPath);

  if (invitationFlow) {
    return (
      <AppShell hideNavigation>
        <main className={styles.page}>
          <section className={styles.inviteAuth} aria-labelledby="sign-in-title">
            <div className={styles.inviteAuthIntro}>
              <h1 id="sign-in-title">Invite a <em>friend.</em></h1>
              <p>They’ll get the full game and AI predictions about their own choices. When they finish, you can compare every decision.</p>
              <ol className={styles.inviteAuthSteps} aria-label="How inviting a friend works">
                <li><NumberCircleOne aria-hidden="true" size={36} weight="duotone" /><span><strong>Save your place</strong><small>Use a six-digit email code. No password.</small></span></li>
                <li><NumberCircleTwo aria-hidden="true" size={36} weight="duotone" /><span><strong>Choose your invite</strong><small>Send a private link or an email.</small></span></li>
                <li><NumberCircleThree aria-hidden="true" size={36} weight="duotone" /><span><strong>Compare when they finish</strong><small>See their choices and where your decisions matched.</small></span></li>
              </ol>
            </div>
            <div className={styles.inviteAuthPanel}>
              <div className={styles.inviteAuthPanelHeading}>
                <EnvelopeSimple aria-hidden="true" size={50} weight="duotone" />
                <h2>Get your code.</h2>
              </div>
              <p>Enter your name and email. After the code, you’ll choose exactly how to invite your friend.</p>
              <PasswordlessForm error={query.error} invitationFlow nextPath={nextPath} />
            </div>
          </section>
        </main>
      </AppShell>
    );
  }

  if (recoveryFlow) {
    return (
      <AppShell hideNavigation>
        <main className={styles.page}>
          <section className={styles.inviteAuth} aria-labelledby="sign-in-title">
            <div className={styles.inviteAuthIntro}>
              <h1 id="sign-in-title">Let’s get you <em>back in.</em></h1>
              <p>Your saved decisions, results, and invitations are still connected to your account.</p>
              <ol className={styles.inviteAuthSteps} aria-label="How account recovery works">
                <li><NumberCircleOne aria-hidden="true" size={36} weight="duotone" /><span><strong>Get your code</strong><small>Six digits by email. No password.</small></span></li>
                <li><NumberCircleTwo aria-hidden="true" size={36} weight="duotone" /><span><strong>Open your saved game</strong><small>Your results and invitations will be waiting.</small></span></li>
                <li><NumberCircleThree aria-hidden="true" size={36} weight="duotone" /><span><strong>Pick up where you left off</strong><small>We’ll return you to the page you wanted.</small></span></li>
              </ol>
            </div>
            <div className={styles.inviteAuthPanel}>
              <div className={styles.inviteAuthPanelHeading}>
                <EnvelopeSimple aria-hidden="true" size={50} weight="duotone" />
                <h2>Get your code.</h2>
              </div>
              <p>Enter the email you used before. We’ll send a code that opens your saved game.</p>
              <PasswordlessForm error={query.error} invitationFlow={false} nextPath={nextPath} recoveryFlow />
              <div className={styles.recoveryReset}>
                <form action={startFreshAction}>
                  <button className={styles.secondaryAction} type="submit">Start a new game instead</button>
                </form>
              </div>
            </div>
          </section>
        </main>
      </AppShell>
    );
  }

  if (incomingChallenge) {
    return (
      <AppShell hideNavigation>
        <main className={styles.page}>
          <section className={styles.inviteAuth} aria-labelledby="sign-in-title">
            <div className={styles.inviteAuthIntro}>
              <h1 id="sign-in-title">Verify your <em>email.</em></h1>
              <p>We’ll send a six-digit code, then return you to the private challenge.</p>
              <ol className={styles.inviteAuthSteps} aria-label="How challenge verification works">
                <li><NumberCircleOne aria-hidden="true" size={36} weight="duotone" /><span><strong>Get your code</strong><small>Six digits by email. No password.</small></span></li>
                <li><NumberCircleTwo aria-hidden="true" size={36} weight="duotone" /><span><strong>Return to the challenge</strong><small>The invitation stays waiting while you verify.</small></span></li>
                <li><NumberCircleThree aria-hidden="true" size={36} weight="duotone" /><span><strong>Start when you’re ready</strong><small>Your answers stay private until you finish.</small></span></li>
              </ol>
            </div>
            <div className={styles.inviteAuthPanel}>
              <div className={styles.inviteAuthPanelHeading}>
                <EnvelopeSimple aria-hidden="true" size={50} weight="duotone" />
                <h2>Get your code.</h2>
              </div>
              <p>Enter your name and email. We’ll bring you straight back to the challenge.</p>
              <PasswordlessForm error={query.error} incomingChallenge invitationFlow={false} nextPath={nextPath} />
            </div>
          </section>
        </main>
      </AppShell>
    );
  }

  const hasGuest = guestHint === "active_guest";

  return (
    <AppShell hideNavigation>
      <main className={styles.page}>
        <section className={styles.inviteAuth} aria-labelledby="sign-in-title">
          <div className={styles.inviteAuthIntro}>
            <h1 id="sign-in-title">{hasGuest ? <>Save your <em>game.</em></> : <>Let’s get you <em>in.</em></>}</h1>
            <p>{hasGuest
              ? "Keep your decisions, results, and invitations connected to you—even on another device."
              : "Open your saved games, results, and private challenges with one email code."}</p>
            <ol className={styles.inviteAuthSteps} aria-label="How saving your game works">
              <li><NumberCircleOne aria-hidden="true" size={36} weight="duotone" /><span><strong>Get your code</strong><small>Six digits by email. No password.</small></span></li>
              <li><NumberCircleTwo aria-hidden="true" size={36} weight="duotone" /><span><strong>{hasGuest ? "Keep this game" : "Open your games"}</strong><small>{hasGuest ? "Save the progress already in this browser." : "Return to your saved decisions and results."}</small></span></li>
              <li><NumberCircleThree aria-hidden="true" size={36} weight="duotone" /><span><strong>Come back anywhere</strong><small>Use the same email on another device.</small></span></li>
            </ol>
          </div>
          <div className={styles.inviteAuthPanel}>
            <div className={styles.inviteAuthPanelHeading}>
              <EnvelopeSimple aria-hidden="true" size={50} weight="duotone" />
              <h2>Get your code.</h2>
            </div>
            <p>{hasGuest
              ? "Enter your name and email. We’ll connect this browser’s game to your account."
              : "Enter your name and email. We’ll send the code that opens your account."}</p>
            <PasswordlessForm error={query.error} invitationFlow={false} nextPath={nextPath} />
          </div>
        </section>
      </main>
    </AppShell>
  );
}
