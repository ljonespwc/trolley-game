import { cookies } from "next/headers";
import Link from "next/link";

import { confirmPasswordlessAction } from "@/app/auth/actions";
import { AppShell } from "@/components/trolley/app-shell";
import { createPrivateMetadata } from "@/lib/site-metadata";
import styles from "@/components/trolley/trolley.module.css";
import { VerificationCodeInput } from "@/components/trolley/verification-code-input";
import { AUTH_ATTEMPT_COOKIE, maskEmail, verifyAuthAttempt } from "@/lib/auth/attempt";
import { getServerEnvironment } from "@/lib/env/config";

export const metadata = createPrivateMetadata("Confirm Sign In");

export default async function ConfirmPage({ searchParams }: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const query = await searchParams;
  const environment = getServerEnvironment();
  const attempt = verifyAuthAttempt((await cookies()).get(AUTH_ATTEMPT_COOKIE)?.value, environment.APP_SESSION_SECRET);
  const inviteComposerFlow = attempt?.nextPath.startsWith("/invite/new/") ?? false;
  const invitedChallengeFlow = /^\/invite\/[A-Za-z0-9_-]{43}$/.test(attempt?.nextPath ?? "");
  const invitationFlow = inviteComposerFlow || invitedChallengeFlow;
  const recoveryFlow = attempt?.mode === "recovery";
  return (
    <AppShell currentSection="account" hideNavigation={invitationFlow}>
      <main className={styles.page}>
        <section className={styles.centeredPanel} aria-labelledby="confirm-title">
          <p className={styles.eyebrow}>{inviteComposerFlow ? "Invite a friend" : invitedChallengeFlow ? "Private challenge" : recoveryFlow ? "Welcome back" : "Email verification"}</p>
          <h1 id="confirm-title">{inviteComposerFlow ? "Check your email." : invitedChallengeFlow ? "Verify your email." : "Enter the six-digit code."}</h1>
          {attempt ? (
            <>
              <p>{inviteComposerFlow
                ? `Enter the six-digit code sent to ${maskEmail(attempt.email)}. Next, you’ll choose how to invite your friend.`
                : invitedChallengeFlow
                  ? `Enter the six-digit code sent to ${maskEmail(attempt.email)}. Then we’ll take you back to the challenge.`
                : recoveryFlow
                  ? `We sent it to ${maskEmail(attempt.email)}. Once it’s verified, we’ll take you back to your saved game.`
                : `We sent it to ${maskEmail(attempt.email)}. Opening this page did not consume the code or create a session.`}</p>
              <form action={confirmPasswordlessAction}>
                <VerificationCodeInput />
                {query.error && <p className={styles.formError} role="alert">That code is invalid or expired. Request a new one.</p>}
                <button className={styles.primaryAction} type="submit">Verify code</button>
              </form>
            </>
          ) : (
            <p role="alert">This sign-in attempt expired or is unavailable. <Link href="/sign-in">Request a new code</Link>.</p>
          )}
        </section>
      </main>
    </AppShell>
  );
}
