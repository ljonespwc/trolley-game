import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { startGuestPlayAction } from "@/app/play/actions";
import { AppShell } from "@/components/trolley/app-shell";
import { ModeCardLinkStatus, ModeCardSubmitButton } from "@/components/trolley/mode-card-pending";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredential, resolveGuestCredentialHint } from "@/lib/guest/data";
import { loadPreferredDirectRuns } from "@/lib/results/run-status";
import { getVerifiedUser } from "@/lib/auth/server";
import { hasReturningPlayerMarker, RETURNING_PLAYER_COOKIE } from "@/lib/auth/session-recovery";
import { createServiceClient } from "@/lib/supabase/service";
import { createPrivateMetadata } from "@/lib/site-metadata";

export const metadata = createPrivateMetadata("Your Results", "Return to your saved Trolley Game results.");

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
  const guestCredential = cookieStore.get(GUEST_COOKIE_NAME)?.value;
  const [user, guestHint] = await Promise.all([
    getVerifiedUser(),
    resolveGuestCredentialHint(guestCredential, client),
  ]);
  if (!user && (
    hasReturningPlayerMarker(cookieStore.get(RETURNING_PLAYER_COOKIE)?.value)
    || guestHint === "returning_account"
  )) {
    redirect("/sign-in?reason=session-expired&next=/results");
  }
  const guest = guestHint === "active_guest"
    ? await resolveGuestCredential(guestCredential, client)
    : null;
  const bySet = await loadPreferredDirectRuns(client, {
    userId: user?.id,
    guestSessionId: guest?.id,
  });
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
                  <ModeCardLinkStatus />
                </Link>
              ) : (
                <form action={startGuestPlayAction} className={styles.resultsModeForm} key={set.slug}>
                  <input name="setSlug" type="hidden" value={set.slug} />
                  <ModeCardSubmitButton accessibleLabel={`Start ${set.title}`} className={cardClassName}>
                    {cardContents}
                  </ModeCardSubmitButton>
                </form>
              );
            })}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
