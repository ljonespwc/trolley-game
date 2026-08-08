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

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  if (await getVerifiedUser()) redirect("/results");
  const query = await searchParams;
  const nextPath = safeNextPath(query.next);
  const hasGuest = Boolean((await cookies()).get(GUEST_COOKIE_NAME));
  return (
    <AppShell>
      <main className={styles.page}>
        <section className={styles.ageGate} aria-labelledby="sign-in-title">
          <p className={styles.eyebrow}>{hasGuest ? "Keep this game" : "Passwordless sign in"}</p>
          <h1 id="sign-in-title">One code. No password.</h1>
          <p>{hasGuest
            ? "Verify an email to claim this browser’s game and open it on another device. Your earlier account answers win if the same set already exists."
            : "We’ll send a six-digit code. The email link only opens a confirmation screen and cannot sign you in by itself."}</p>
          <form action={requestPasswordlessAction}>
            <input name="nextPath" type="hidden" value={nextPath} />
            <label className={styles.fieldLabel}>Display name
              <input autoComplete="nickname" maxLength={40} minLength={1} name="displayName" required />
              <span>1–40 characters. A real name is not required.</span>
            </label>
            <label className={styles.fieldLabel}>Email
              <input autoComplete="email" inputMode="email" maxLength={254} name="email" required type="email" />
              <span>Used for identity, security, requested notifications, and private invitations—not marketing.</span>
            </label>
            {query.error && <p className={styles.formError} role="alert">{query.error === "send" ? "The code could not be sent. Try again shortly." : "Check the name and email, then try again."}</p>}
            <button className={styles.primaryAction} type="submit">Send my code</button>
          </form>
          <p className={styles.trustCopy}>By continuing, you agree to the <Link href="/terms">Terms</Link> and acknowledge the <Link href="/privacy">Privacy notice</Link>.</p>
        </section>
      </main>
    </AppShell>
  );
}
