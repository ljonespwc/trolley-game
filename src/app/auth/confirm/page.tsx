import { cookies } from "next/headers";
import Link from "next/link";

import { confirmPasswordlessAction } from "@/app/auth/actions";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { AUTH_ATTEMPT_COOKIE, maskEmail, verifyAuthAttempt } from "@/lib/auth/attempt";
import { getServerEnvironment } from "@/lib/env/config";

export const metadata = { title: "Confirm sign in", robots: { index: false, follow: false } };

export default async function ConfirmPage({ searchParams }: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const query = await searchParams;
  const environment = getServerEnvironment();
  const attempt = verifyAuthAttempt((await cookies()).get(AUTH_ATTEMPT_COOKIE)?.value, environment.SUPABASE_SERVICE_ROLE_KEY);
  return (
    <AppShell>
      <main className={styles.page}>
        <section className={styles.ageGate} aria-labelledby="confirm-title">
          <p className={styles.eyebrow}>Scanner-safe confirmation</p>
          <h1 id="confirm-title">Enter the six-digit code.</h1>
          {attempt ? (
            <>
              <p>We sent it to {maskEmail(attempt.email)}. Opening this page did not consume the code or create a session.</p>
              <form action={confirmPasswordlessAction}>
                <label className={styles.fieldLabel}>Verification code
                  <input autoComplete="one-time-code" inputMode="numeric" maxLength={6} minLength={6} name="code" pattern="[0-9]{6}" required />
                </label>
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
