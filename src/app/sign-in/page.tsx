import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { NumberCircleOne } from "@phosphor-icons/react/dist/ssr/NumberCircleOne";
import { NumberCircleThree } from "@phosphor-icons/react/dist/ssr/NumberCircleThree";
import { NumberCircleTwo } from "@phosphor-icons/react/dist/ssr/NumberCircleTwo";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import { requestPasswordlessAction } from "@/app/auth/actions";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { safeNextPath } from "@/lib/auth/attempt";
import { getVerifiedUser } from "@/lib/auth/server";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";

export const metadata = { title: "Sign in" };

function PasswordlessForm({ error, invitationFlow, nextPath }: {
  error?: string;
  invitationFlow: boolean;
  nextPath: string;
}) {
  return (
    <>
      <form action={requestPasswordlessAction} className={styles.inviteAuthForm}>
        <input name="nextPath" type="hidden" value={nextPath} />
        <label className={styles.fieldLabel}>Display name
          <input autoComplete="nickname" maxLength={40} minLength={1} name="displayName" required />
          <span>{invitationFlow ? "What your friend will see. A real name isn’t required." : "What you’ll see in the game. A real name isn’t required."}</span>
        </label>
        <label className={styles.fieldLabel}>Email
          <input autoComplete="email" inputMode="email" maxLength={254} name="email" required type="email" />
          <span>{invitationFlow ? "Private. Used for your code and invitation updates." : "Private. Used for your code, saved games, and invitation updates."}</span>
        </label>
        {error && <p className={styles.formError} role="alert">{error === "send" ? "The code could not be sent. Try again shortly." : "Check the name and email, then try again."}</p>}
        <button className={styles.primaryAction} type="submit">Send my code</button>
      </form>
      <p className={styles.trustCopy}>By continuing, you agree to the <Link href="/terms">Terms</Link> and acknowledge the <Link href="/privacy">Privacy notice</Link>.</p>
    </>
  );
}

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  if (await getVerifiedUser()) redirect("/results");
  const query = await searchParams;
  const nextPath = safeNextPath(query.next);
  const invitationFlow = nextPath.startsWith("/invite/new/");
  const hasGuest = Boolean((await cookies()).get(GUEST_COOKIE_NAME));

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
