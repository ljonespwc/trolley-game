import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { AgeGate } from "@/components/trolley/age-gate";
import { AppShell } from "@/components/trolley/app-shell";
import { DirectDilemmaFlow } from "@/components/trolley/direct-dilemma-flow";
import { DirectRoundReveal } from "@/components/trolley/direct-round-reveal";
import { FactualResult } from "@/components/trolley/factual-result";
import { OtherModeLink } from "@/components/trolley/result-shell";
import styles from "@/components/trolley/trolley.module.css";
import { WarmupFlow } from "@/components/trolley/warmup-flow";
import { CONTENT_CATALOG } from "@/content/catalog";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { loadGuestPlayState, loadVerifiedResultState } from "@/lib/guest/data";
import { getVerifiedUser } from "@/lib/auth/server";

export default async function PlayPage({
  params,
  searchParams,
}: {
  params: Promise<{ setSlug: string }>;
  searchParams: Promise<{ age?: string }>;
}) {
  const { setSlug } = await params;
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) notFound();
  const cookieStore = await cookies();
  const user = await getVerifiedUser();
  const state = user
    ? await loadVerifiedResultState(user.id, setSlug)
    : await loadGuestPlayState(cookieStore.get(GUEST_COOKIE_NAME)?.value, setSlug);
  const other = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug !== setSlug)!;

  if (state.kind === "none" || state.kind === "eligible") {
    const query = await searchParams;
    return (
      <AppShell>
        <main className={styles.page}>
          <AgeGate ageAlreadyConfirmed={state.kind === "eligible"} set={set} showError={query.age === "required"} />
          <OtherModeLink label={other.title} slug={other.slug} />
        </main>
      </AppShell>
    );
  }

  if (state.kind === "warmup") {
    return (
      <AppShell minimal statusLabel={set.title}>
        <main className={styles.page}>
          <WarmupFlow
            current={state.current}
            key={state.question.id}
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
      <AppShell minimal statusLabel={set.title}>
        <main className={styles.page}>
          {state.current === 1 && (
            <p className={styles.playProvenance}>
              {state.profileReused ? "Shared warm-up profile reused" : "Four clues saved"}
            </p>
          )}
          <DirectDilemmaFlow
            current={state.current}
            dilemma={state.dilemma}
            draftOption={state.draftOption}
            draftSequence={state.draftSequence}
            firstRenderedAt={state.firstRenderedAt}
            key={state.presentationId}
            mode={set.mode}
            optionOrder={state.optionOrder}
            presentationId={state.presentationId}
          />
        </main>
      </AppShell>
    );
  }

  if (state.kind === "reveal") {
    return (
      <AppShell minimal statusLabel={set.title}>
        <main className={styles.page}>
          <DirectRoundReveal
            aiConfidence={state.aiConfidence}
            aiCorrect={state.aiCorrect}
            aiPrediction={state.aiPrediction}
            chosenOption={state.chosenOption}
            current={state.current}
            dilemma={state.dilemma}
            oddsFact={state.oddsFact}
            presentationId={state.presentationId}
            runningAiCorrect={state.runningAiCorrect}
            runningAiEligible={state.runningAiEligible}
          />
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell accountControl={user ? { href: "/account", label: "Account" } : undefined} statusLabel={set.title}>
      <main className={styles.page}>
        <FactualResult answers={state.answers} modeSlug={set.slug} modeTitle={set.title} score={state.score} verified={Boolean(user)} />
        <OtherModeLink label={other.title} slug={other.slug} />
      </main>
    </AppShell>
  );
}
