import { redirect } from "next/navigation";

import { requestDeletionAction } from "@/app/auth/actions";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { getVerifiedUser } from "@/lib/auth/server";
import { createServiceClient } from "@/lib/supabase/service";

export const metadata = { title: "Your data" };

export default async function AccountDataPage({ searchParams }: { searchParams: Promise<{ deletion?: string }> }) {
  const user = await getVerifiedUser();
  if (!user) redirect("/sign-in?next=/account/data");
  const service = createServiceClient();
  const pending = await service.from("account_deletion_jobs").select("requested_at,status")
    .eq("user_id", user.id).order("requested_at", { ascending: false }).limit(1).maybeSingle();
  const query = await searchParams;
  return (
    <AppShell accountControl={{ href: "/account", label: "Account" }}>
      <main className={styles.page}>
        <section className={styles.factualResult} aria-labelledby="data-title">
          <header className={styles.resultHeader}>
            <p className={styles.eyebrow}>Account-scoped data rights</p>
            <h1 id="data-title">Your data, under your account.</h1>
            <p>The export contains only records tied to this verified account. A deletion request is queued for protected processing and is not an instant browser-side erase.</p>
          </header>
          <a className={styles.lockAction} href="/account/export">Download JSON export</a>
          {pending.data ? (
            <div className={styles.unavailableNotice}><strong>Deletion {pending.data.status}</strong><span>Requested {new Date(pending.data.requested_at).toLocaleString()}.</span></div>
          ) : (
            <form action={requestDeletionAction}>
              <button className={styles.secondaryAction} type="submit">Request account deletion</button>
            </form>
          )}
          {query.deletion === "requested" && <p role="status">Deletion request recorded.</p>}
        </section>
      </main>
    </AppShell>
  );
}
