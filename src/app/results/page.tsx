import { cookies } from "next/headers";
import Link from "next/link";

import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredential } from "@/lib/guest/data";
import { getVerifiedUser } from "@/lib/auth/server";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export const metadata = { title: "Results" };

export default async function ResultsPage() {
  const client = createServiceClient();
  const cookieStore = await cookies();
  const user = await getVerifiedUser();
  const guest = user ? null : await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, client);
  const query = client.from("play_runs").select("question_set_id,status,current_position").neq("status", "abandoned");
  const runs = user
    ? await requireData<Array<{ question_set_id: string; status: string; current_position: number }>>(query.eq("user_id", user.id).eq("aggregate_eligible", true))
    : guest ? await requireData<Array<{ question_set_id: string; status: string; current_position: number }>>(query.eq("guest_session_id", guest.id)) : [];
  const bySet = new Map(runs.map((run) => [run.question_set_id, run]));
  return (
    <AppShell accountControl={user ? { href: "/account", label: "Account" } : undefined}>
      <main className={styles.page}>
        <section className={styles.factualResult} aria-labelledby="results-title">
          <header className={styles.resultHeader}>
            <p className={styles.eyebrow}>{user ? "Your account" : "Your browser"} · Results</p>
            <h1 id="results-title">Two modes. Two separate records.</h1>
            <p>This hub shows completion and navigation only. It does not calculate an overall score, type, contradiction, or cross-mode interpretation.</p>
          </header>
          <div className={styles.modeGrid}>
            {CONTENT_CATALOG.questionSets.map((set) => {
              const run = bySet.get(QUESTION_SET_DATABASE_IDS[set.mode]);
              const completed = run?.status === "completed" || run?.current_position === 10;
              return (
                <article className={styles.modeCard} key={set.slug}>
                  <h2>{set.title}</h2>
                  <p>{completed ? "Complete · Personal and earned Humanity results available" : run ? `${run.current_position} of 10 choices locked` : "Not started"}</p>
                  <div className={styles.resultActions}>
                    <Link className={styles.secondaryAction} href={`/play/${set.slug}`}>{completed ? "Open Personal" : run ? "Continue" : "Start"}</Link>
                    <Link className={styles.secondaryAction} href={`/humanity/${set.slug}`}>Open Humanity</Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
