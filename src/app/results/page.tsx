import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";

import { startGuestPlayAction } from "@/app/play/actions";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredential } from "@/lib/guest/data";
import { discardUnrenderableCompletedRuns, type DirectRunSummary } from "@/lib/results/run-status";
import { getVerifiedUser } from "@/lib/auth/server";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export const metadata = { title: "Results" };

const modeImages = {
  high_stakes: "/assets/ui/high-stakes-card.png",
  social_stakes: "/assets/ui/social-stakes-card.png",
} as const;

const emptyModeDescriptions = {
  high_stakes: "Face ten life-or-death dilemmas.",
  social_stakes: "Put loyalty, money, and ambition on the line.",
} as const;

export default async function ResultsPage() {
  const client = createServiceClient();
  const cookieStore = await cookies();
  const user = await getVerifiedUser();
  const guest = await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, client);
  const query = client.from("play_runs").select("id,question_set_id,status,current_position").neq("status", "abandoned");
  const [rawUserRuns, rawGuestRuns] = await Promise.all([
    user ? requireData<DirectRunSummary[]>(query.eq("user_id", user.id).eq("aggregate_eligible", true)) : [],
    guest ? requireData<DirectRunSummary[]>(client.from("play_runs").select("id,question_set_id,status,current_position")
      .eq("guest_session_id", guest.id).neq("status", "abandoned")) : [],
  ]);
  const [userRuns, guestRuns] = await Promise.all([
    discardUnrenderableCompletedRuns(client, rawUserRuns),
    discardUnrenderableCompletedRuns(client, rawGuestRuns),
  ]);
  const runs = [...guestRuns, ...userRuns.filter((run) => run.status === "completed" || run.current_position === 10)];
  const bySet = new Map(runs.map((run) => [run.question_set_id, run]));
  return (
    <AppShell currentSection="results">
      <main className={`${styles.page} ${styles.resultsPage}`}>
        <section className={styles.resultsGateway} aria-labelledby="results-title">
          <header className={styles.resultsGatewayHeader}>
            <h1 id="results-title">Your Trolley <em>results.</em></h1>
            <p>Revisit a finished game, pick up where you left off, or try the other one.</p>
          </header>
          <div className={styles.resultsModeGrid}>
            {CONTENT_CATALOG.questionSets.map((set) => {
              const run = bySet.get(QUESTION_SET_DATABASE_IDS[set.mode]);
              const completed = run?.status === "completed" || run?.current_position === 10;
              const state = completed ? "complete" : run ? "progress" : "empty";
              const status = completed ? "Complete" : run ? "In progress" : "Not started";
              const description = completed
                ? "See your decisions, the AI’s predictions, and how other players voted."
                : run
                  ? run.current_position === 0
                    ? "Pick up where you left off."
                    : `${run.current_position} of 10 decisions complete. Your next dilemma is waiting.`
                  : emptyModeDescriptions[set.mode];
              const action = completed ? "View Results" : run ? "Continue" : "Start";
              const cardClassName = `${styles.resultsModeCard} ${set.mode === "high_stakes" ? styles.resultsHighMode : styles.resultsSocialMode}`;
              const cardContents = (
                <>
                  <Image
                    alt=""
                    aria-hidden="true"
                    className={styles.resultsModeImage}
                    fill
                    sizes="(max-width: 720px) calc(100vw - 2rem), 584px"
                    src={modeImages[set.mode]}
                  />
                  <span className={styles.resultsModeShade} aria-hidden="true" />
                  <div className={styles.resultsModeContent}>
                    <span className={styles.resultsModeStatus} data-state={state}>{status}</span>
                    <div className={styles.resultsModeCopy}>
                      <h2>{set.title}</h2>
                      <p>{description}</p>
                    </div>
                    <strong>{action} <span aria-hidden="true">→</span></strong>
                  </div>
                </>
              );
              return run ? (
                <Link aria-label={`${action}: ${set.title}`} className={cardClassName} href={`/play/${set.slug}`} key={set.slug}>
                  {cardContents}
                </Link>
              ) : (
                <form action={startGuestPlayAction} className={styles.resultsModeForm} key={set.slug}>
                  <input name="setSlug" type="hidden" value={set.slug} />
                  <button aria-label={`Start ${set.title}`} className={cardClassName} type="submit">
                    {cardContents}
                  </button>
                </form>
              );
            })}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
