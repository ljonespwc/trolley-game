import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { createPrivateMetadata } from "@/lib/site-metadata";
import { DirectDilemmaFlow } from "@/components/trolley/direct-dilemma-flow";
import { DirectPredictionCheckpoint } from "@/components/trolley/direct-prediction-checkpoint";
import { DirectRoundReveal } from "@/components/trolley/direct-round-reveal";
import { CompletedRunFinalizer } from "@/components/trolley/completed-run-finalizer";
import { FactualResult } from "@/components/trolley/factual-result";
import { WarmupFlow } from "@/components/trolley/warmup-flow";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadStoredResultCommentary } from "@/lib/ai/result-commentary";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { loadGuestPlayStateForGuest, loadVerifiedResultState, resolveGuestCredential } from "@/lib/guest/data";
import { loadInvitationPreview } from "@/lib/invitations/data";
import { directModeState, loadPreferredDirectRuns } from "@/lib/results/run-status";
import { createServiceClient } from "@/lib/supabase/service";

export const metadata = createPrivateMetadata("Private Trolley Game");

export default async function InvitedPlayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const user = await getVerifiedUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/invite/${token}/play`)}`);
  const service = createServiceClient();
  const preview = await loadInvitationPreview(token, service);
  if (!preview || preview.acceptedUserId !== user.id || !["started", "completed"].includes(preview.state)) notFound();
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === preview.setSlug);
  if (!set) notFound();

  const credential = (await cookies()).get(GUEST_COOKIE_NAME)?.value;
  const guest = await resolveGuestCredential(credential, service);
  const [guestState, verifiedState] = await Promise.all([
    guest ? loadGuestPlayStateForGuest(guest, set.slug, service) : null,
    loadVerifiedResultState(user.id, set.slug, service),
  ]);
  const guestHasActiveState = guestState && ["checkpoint", "warmup", "dilemma", "reveal"].includes(guestState.kind);
  const state = guestHasActiveState
    ? guestState
    : verifiedState.kind === "result"
      ? verifiedState
      : guestState && guestState.kind !== "none" && guestState.kind !== "eligible"
      ? guestState
      : verifiedState;

  if (state.kind === "none" || state.kind === "eligible") redirect(`/invite/${token}`);

  if (state.kind === "checkpoint") {
    return <AppShell minimal soundControl><main className={styles.page}><DirectPredictionCheckpoint checkpoint={state.checkpoint} runId={state.runId} /></main></AppShell>;
  }
  if (state.kind === "warmup") {
    return <AppShell minimal soundControl><main className={styles.page}><WarmupFlow
      current={state.current}
      key={state.question.id}
      modeTitle={set.title}
      optionOrder={state.optionOrder}
      question={state.question}
      runId={state.runId}
      total={state.total}
    /></main></AppShell>;
  }
  if (state.kind === "dilemma") {
    return <AppShell minimal soundControl><main className={styles.page}><DirectDilemmaFlow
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
    /></main></AppShell>;
  }
  if (state.kind === "reveal") {
    return <AppShell minimal soundControl><main className={styles.page}><DirectRoundReveal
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
    /></main></AppShell>;
  }

  const otherSet = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug !== set.slug)!;
  const [runsBySet, commentary] = await Promise.all([
    loadPreferredDirectRuns(service, { userId: user.id, guestSessionId: guest?.id }),
    loadStoredResultCommentary(service, state.runId),
  ]);
  const otherModeState = directModeState(runsBySet.get(QUESTION_SET_DATABASE_IDS[otherSet.mode]));
  return <AppShell currentSection="results"><main className={styles.page}>
    <CompletedRunFinalizer runId={state.runId} refreshWhenComplete={preview.state !== "completed"} />
    <FactualResult
    answers={state.answers}
    initialCommentary={commentary}
    modeSlug={set.slug}
    modeTitle={set.title}
    otherModeState={otherModeState}
    pairResult={preview.state === "completed" ? { href: `/pair/${preview.id}`, friendName: preview.subjectName } : undefined}
    runId={state.runId}
    score={state.score}
    verified
    />
  </main></AppShell>;
}
