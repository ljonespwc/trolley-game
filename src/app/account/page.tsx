import Link from "next/link";
import { redirect } from "next/navigation";

import { signOutAction } from "@/app/auth/actions";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { getVerifiedUser } from "@/lib/auth/server";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await getVerifiedUser();
  if (!user) redirect("/sign-in?next=/account");
  const profile = await requireData<{ display_name: string }>(createServiceClient().from("profiles")
    .select("display_name").eq("user_id", user.id).single());
  return (
    <AppShell accountControl={{ href: "/results", label: "Results" }}>
      <main className={styles.page}>
        <section className={styles.factualResult} aria-labelledby="account-title">
          <header className={styles.resultHeader}>
            <p className={styles.eyebrow}>Verified account</p>
            <h1 id="account-title">Hi, {profile.display_name}.</h1>
            <p>Your email remains private. Other players see only the display name and data explicitly allowed by a completed Pair or consented Circle view.</p>
          </header>
          <div className={styles.resultActions}>
            <Link className={styles.secondaryAction} href="/results">Your results</Link>
            <Link className={styles.secondaryAction} href="/account/data">Export or delete data</Link>
          </div>
          <form action={signOutAction}><button className={styles.secondaryAction} type="submit">Sign out on this device</button></form>
        </section>
      </main>
    </AppShell>
  );
}
