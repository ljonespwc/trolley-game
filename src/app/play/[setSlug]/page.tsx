import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { DirectPredictionCheckpoint } from "@/components/trolley/direct-prediction-checkpoint";
import { DirectDilemmaFlow } from "@/components/trolley/direct-dilemma-flow";
import { DirectRoundReveal } from "@/components/trolley/direct-round-reveal";
import { FactualResult } from "@/components/trolley/factual-result";
import styles from "@/components/trolley/trolley.module.css";
import { WarmupFlow } from "@/components/trolley/warmup-flow";
import { CONTENT_CATALOG } from "@/content/catalog";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { loadGuestPlayState, loadLocalDemoResultState, loadVerifiedResultState } from "@/lib/guest/data";
import { getVerifiedUser } from "@/lib/auth/server";
import { isPlayerResultsDemoRequest } from "@/lib/results/demo";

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
  const user = await getVerifiedUser();
  const state = isPlayerResultsDemoRequest(demo, process.env.NODE_ENV)
    ? await loadLocalDemoResultState(setSlug)
    : user
      ? await loadVerifiedResultState(user.id, setSlug)
      : await loadGuestPlayState(cookieStore.get(GUEST_COOKIE_NAME)?.value, setSlug);
  if (state.kind === "none" || state.kind === "eligible") {
    redirect("/");
  }

  if (state.kind === "checkpoint") {
    return (
      <AppShell minimal>
        <main className={styles.page}>
          <DirectPredictionCheckpoint runId={state.runId} />
        </main>
      </AppShell>
    );
  }

  if (state.kind === "warmup") {
    return (
      <AppShell minimal>
        <main className={styles.page}>
          <WarmupFlow
            current={state.current}
            key={state.question.id}
            modeTitle={set.title}
            optionOrder={state.optionOrder}
            question={state.question}
            runId={state.runId}
          />
        </main>
      </AppShell>
    );
  }

  if (state.kind === "dilemma") {
    return (
      <AppShell minimal>
        <main className={styles.page}>
          <DirectDilemmaFlow
            current={state.current}
            dilemma={state.dilemma}
            draftOption={state.draftOption}
            draftSequence={state.draftSequence}
            firstRenderedAt={state.firstRenderedAt}
            key={state.presentationId}
            modeTitle={set.title}
            optionOrder={state.optionOrder}
            presentationId={state.presentationId}
          />
        </main>
      </AppShell>
    );
  }

  if (state.kind === "reveal") {
    return (
      <AppShell minimal>
        <main className={styles.page}>
          <DirectRoundReveal
            aiConfidence={state.aiConfidence}
            aiCorrect={state.aiCorrect}
            aiPrediction={state.aiPrediction}
            chosenOption={state.chosenOption}
            current={state.current}
            dilemma={state.dilemma}
            modeTitle={set.title}
            oddsFact={state.oddsFact}
            presentationId={state.presentationId}
            runId={state.runId}
          />
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell currentSection="results">
      <main className={styles.page}>
        <FactualResult answers={state.answers} modeSlug={set.slug} modeTitle={set.title} score={state.score} verified={Boolean(user)} />
      </main>
    </AppShell>
  );
}
