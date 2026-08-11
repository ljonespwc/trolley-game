import { randomUUID } from "node:crypto";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { DirectDilemmaFlow } from "@/components/trolley/direct-dilemma-flow";
import { DirectPredictionCheckpoint } from "@/components/trolley/direct-prediction-checkpoint";
import { DirectRoundReveal } from "@/components/trolley/direct-round-reveal";
import { FactualResult } from "@/components/trolley/factual-result";
import { WarmupFlow } from "@/components/trolley/warmup-flow";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadStoredResultCommentary } from "@/lib/ai/result-commentary";
import { sendPairResultReadyEmail } from "@/lib/email/result-ready";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { loadGuestPlayState, loadVerifiedResultState, resolveGuestCredential } from "@/lib/guest/data";
import { loadInvitationPreview } from "@/lib/invitations/data";
import { directModeState, loadPreferredDirectRuns } from "@/lib/results/run-status";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export const metadata = { title: "Private Trolley game", robots: { index: false, follow: false } };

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
    guest ? loadGuestPlayState(credential, set.slug, service) : null,
    loadVerifiedResultState(user.id, set.slug, service),
  ]);
  const state = verifiedState.kind === "result"
    ? verifiedState
    : guestState && guestState.kind !== "none" && guestState.kind !== "eligible"
      ? guestState
      : verifiedState;

  if (state.kind === "none" || state.kind === "eligible") redirect(`/invite/${token}`);

  if (state.kind === "checkpoint") {
    return <AppShell minimal soundControl><main className={styles.page}><DirectPredictionCheckpoint runId={state.runId} /></main></AppShell>;
  }
  if (state.kind === "warmup") {
    return <AppShell minimal soundControl><main className={styles.page}><WarmupFlow
      current={state.current}
      key={state.question.id}
      modeTitle={set.title}
      optionOrder={state.optionOrder}
      question={state.question}
      runId={state.runId}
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
      presentationId={state.presentationId}
      runId={state.runId}
    /></main></AppShell>;
  }

  if (guest) {
    const profile = await requireData<{ display_name: string }>(service.from("profiles")
      .select("display_name").eq("user_id", user.id).single());
    await requireData(service.rpc("claim_guest_session", {
      p_guest_session_id: guest.id,
      p_user_id: user.id,
      p_display_name: profile.display_name,
      p_idempotency_key: randomUUID(),
    }));
  }
  const prepared = await requireData<Array<{ invitation_completed: boolean }>>(service.rpc("prepare_invited_play", {
    p_invitation_id: preview.id,
    p_user_id: user.id,
  }));
  if (!prepared[0]?.invitation_completed) redirect(`/invite/${token}`);
  try {
    await sendPairResultReadyEmail(preview.id);
  } catch {
    // The result and comparison remain available when local email is disabled.
  }

  const otherSet = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug !== set.slug)!;
  const [runsBySet, commentary] = await Promise.all([
    loadPreferredDirectRuns(service, { userId: user.id, guestSessionId: guest?.id }),
    loadStoredResultCommentary(service, state.runId),
  ]);
  const otherModeState = directModeState(runsBySet.get(QUESTION_SET_DATABASE_IDS[otherSet.mode]));
  return <AppShell currentSection="results"><main className={styles.page}><FactualResult
    answers={state.answers}
    initialCommentary={commentary}
    modeSlug={set.slug}
    modeTitle={set.title}
    otherModeState={otherModeState}
    pairResult={{ href: `/pair/${preview.id}`, friendName: preview.subjectName }}
    runId={state.runId}
    score={state.score}
    verified
  /></main></AppShell>;
}
