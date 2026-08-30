import { cookies } from "next/headers";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { DirectPredictionCheckpoint } from "@/components/trolley/direct-prediction-checkpoint";
import { DirectDilemmaFlow } from "@/components/trolley/direct-dilemma-flow";
import { DirectRoundReveal } from "@/components/trolley/direct-round-reveal";
import { CompletedRunFinalizer } from "@/components/trolley/completed-run-finalizer";
import { FactualResult } from "@/components/trolley/factual-result";
import styles from "@/components/trolley/trolley.module.css";
import { WarmupFlow } from "@/components/trolley/warmup-flow";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { loadGuestPlayStateForGuest, loadLocalDemoResultState, loadVerifiedResultState, resolveGuestCredential, startGuestRunWithAccountProfile } from "@/lib/guest/data";
import { getVerifiedUser } from "@/lib/auth/server";
import { hasSupabaseAuthCookie } from "@/lib/auth/session-recovery";
import { getPublicEnvironment } from "@/lib/env/config";
import { isPlayerResultsDemoRequest } from "@/lib/results/demo";
import { directModeState, loadPreferredDirectRuns } from "@/lib/results/run-status";
import { loadInviteePairResultLink } from "@/lib/pair/data";
import { loadStoredResultCommentary } from "@/lib/ai/result-commentary";
import { createServiceClient, optionalData } from "@/lib/supabase/service";
import { createPrivateMetadata } from "@/lib/site-metadata";

export async function generateMetadata({ params }: { params: Promise<{ setSlug: string }> }): Promise<Metadata> {
  const { setSlug } = await params;
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  return createPrivateMetadata(set ? `${set.title} Game` : "Trolley Game");
}

export default async function PlayPage({
  params,
  searchParams,
}: {
  params: Promise<{ setSlug: string }>;
  searchParams: Promise<{ demo?: string | string[] }>;
}) {
  const { setSlug } = await params;
  const { demo } = await searchParams;
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) notFound();
  const cookieStore = await cookies();
  const credential = cookieStore.get(GUEST_COOKIE_NAME)?.value;
  const demoRequest = isPlayerResultsDemoRequest(demo, process.env.NODE_ENV);
  const authCookiePresent = hasSupabaseAuthCookie(
    cookieStore.getAll(),
    getPublicEnvironment().NEXT_PUBLIC_SUPABASE_URL,
  );
  const [user, guest] = await Promise.all([
    !demoRequest && authCookiePresent ? getVerifiedUser() : Promise.resolve(null),
    !demoRequest ? resolveGuestCredential(credential) : Promise.resolve(null),
  ]);
  if (!demoRequest && user && guest) {
    const service = createServiceClient();
    const existingRun = await optionalData<{ status: string } | null>(service.from("play_runs")
      .select("status")
      .eq("guest_session_id", guest.id)
      .eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode])
      .neq("status", "abandoned")
      .maybeSingle());
    if (existingRun?.status === "warmup") {
      await startGuestRunWithAccountProfile(service, guest.id, user.id, setSlug);
    }
  }
  const [guestState, verifiedState] = await Promise.all([
    !demoRequest && guest ? loadGuestPlayStateForGuest(guest, setSlug) : null,
    !demoRequest && user ? loadVerifiedResultState(user.id, setSlug) : null,
  ]);
  const usingGuestState = Boolean(guestState && guestState.kind !== "none" && guestState.kind !== "eligible");
  const usingActiveGuestState = Boolean(guestState && ["checkpoint", "warmup", "dilemma", "reveal"].includes(guestState.kind));
  const usingVerifiedResult = verifiedState?.kind === "result";
  const state = demoRequest
    ? await loadLocalDemoResultState(setSlug)
    : usingActiveGuestState
      ? guestState!
      : usingVerifiedResult
      ? verifiedState
      : usingGuestState
      ? guestState!
      : verifiedState
        ? verifiedState
        : guestState ?? { kind: "none" as const };

  if (state.kind === "none" || state.kind === "eligible") {
    redirect("/");
  }

  if (state.kind === "checkpoint") {
    return (
      <AppShell minimal soundControl>
        <main className={styles.page}>
          <DirectPredictionCheckpoint checkpoint={state.checkpoint} runId={state.runId} />
        </main>
      </AppShell>
    );
  }

  if (state.kind === "warmup") {
    return (
      <AppShell minimal soundControl>
        <main className={styles.page}>
          <WarmupFlow
            current={state.current}
            key={state.question.id}
            modeTitle={set.title}
            optionOrder={state.optionOrder}
            question={state.question}
            runId={state.runId}
            total={state.total}
          />
        </main>
      </AppShell>
    );
  }

  if (state.kind === "dilemma") {
    return (
      <AppShell minimal soundControl>
        <main className={styles.page}>
          <DirectDilemmaFlow
            current={state.current}
            dilemma={state.dilemma}
            draftOption={state.draftOption}
            draftSequence={state.draftSequence}
            firstRenderedAt={state.firstRenderedAt}
            key={state.presentationId}
            mode={set.mode}
            modeTitle={set.title}
            optionOrder={state.optionOrder}
            presentationId={state.presentationId}
            nextDilemma={set.dilemmas[state.current] ?? null}
          />
        </main>
      </AppShell>
    );
  }

  if (state.kind === "reveal") {
    return (
      <AppShell minimal soundControl>
        <main className={styles.page}>
          <DirectRoundReveal
            aiConfidence={state.aiConfidence}
            aiCorrect={state.aiCorrect}
            aiPrediction={state.aiPrediction}
            chosenOption={state.chosenOption}
            current={state.current}
            dilemma={state.dilemma}
            modeTitle={set.title}
            playerComparison={state.playerComparison}
            presentationId={state.presentationId}
            runId={state.runId}
          />
        </main>
      </AppShell>
    );
  }

  const otherSet = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug !== set.slug)!;
  const service = createServiceClient();
  const [runsBySet, pairResult, commentary] = await Promise.all([
    loadPreferredDirectRuns(service, {
      userId: user?.id,
      guestSessionId: guest?.id,
    }),
    user
      ? loadInviteePairResultLink(user.id, QUESTION_SET_DATABASE_IDS[set.mode], service)
      : Promise.resolve(null),
    demoRequest ? Promise.resolve(null) : loadStoredResultCommentary(service, state.runId),
  ]);
  const otherModeState = directModeState(runsBySet.get(QUESTION_SET_DATABASE_IDS[otherSet.mode]));

  return (
    <AppShell currentSection="results">
      <main className={styles.page}>
        {user && guest && usingGuestState ? (
          <CompletedRunFinalizer runId={state.runId} refreshWhenComplete />
        ) : null}
        <FactualResult answers={state.answers} commentaryEnabled={!demoRequest} initialCommentary={commentary} modeSlug={set.slug} modeTitle={set.title} otherModeState={otherModeState} pairResult={pairResult ?? undefined} runId={state.runId} score={state.score} verified={Boolean(user)} />
      </main>
    </AppShell>
  );
}
