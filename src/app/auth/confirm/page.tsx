import { cookies } from "next/headers";
import Link from "next/link";

import { confirmPasswordlessAction } from "@/app/auth/actions";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { VerificationCodeInput } from "@/components/trolley/verification-code-input";
import { AUTH_ATTEMPT_COOKIE, maskEmail, verifyAuthAttempt } from "@/lib/auth/attempt";
import { getServerEnvironment } from "@/lib/env/config";

export const metadata = { title: "Confirm sign in", robots: { index: false, follow: false } };

export default async function ConfirmPage({ searchParams }: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const query = await searchParams;
  const environment = getServerEnvironment();
  const attempt = verifyAuthAttempt((await cookies()).get(AUTH_ATTEMPT_COOKIE)?.value, environment.SUPABASE_SERVICE_ROLE_KEY);
  const invitationFlow = attempt?.nextPath.startsWith("/invite/new/") ?? false;
  const recoveryFlow = attempt?.mode === "recovery";
  return (
    <AppShell currentSection="account" hideNavigation={invitationFlow}>
      <main className={styles.page}>
        <section className={styles.centeredPanel} aria-labelledby="confirm-title">
          <p className={styles.eyebrow}>{invitationFlow ? "Invite a friend" : recoveryFlow ? "Welcome back" : "Scanner-safe confirmation"}</p>
          <h1 id="confirm-title">{invitationFlow ? "Check your email." : "Enter the six-digit code."}</h1>
          {attempt ? (
            <>
              <p>{invitationFlow
                ? `Enter the six-digit code sent to ${maskEmail(attempt.email)}. Next, you’ll choose how to invite your friend.`
                : recoveryFlow
                  ? `We sent it to ${maskEmail(attempt.email)}. Once it’s verified, we’ll take you back to your saved game.`
                : `We sent it to ${maskEmail(attempt.email)}. Opening this page did not consume the code or create a session.`}</p>
              <form action={confirmPasswordlessAction}>
                <VerificationCodeInput />
                {query.error && <p className={styles.formError} role="alert">That code is invalid or expired. Request a new one.</p>}
                <button className={styles.primaryAction} type="submit">Accept and continue</button>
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
