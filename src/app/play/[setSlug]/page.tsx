import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { AgeGate } from "@/components/trolley/age-gate";
import { AppShell } from "@/components/trolley/app-shell";
import { OtherModeLink } from "@/components/trolley/result-shell";
import { ScenarioHeader } from "@/components/trolley/scenario-header";
import styles from "@/components/trolley/trolley.module.css";
import { WarmupFlow } from "@/components/trolley/warmup-flow";
import { CONTENT_CATALOG } from "@/content/catalog";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { loadGuestPlayState } from "@/lib/guest/data";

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
  const state = await loadGuestPlayState(cookieStore.get(GUEST_COOKIE_NAME)?.value, setSlug);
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

  const first = set.dilemmas[0];
  return (
    <AppShell minimal statusLabel={set.title}>
      <main className={styles.page}>
        <section className={styles.readyStage} aria-labelledby="ready-title">
          <p className={styles.eyebrow}>{state.profileReused ? "Shared warm-up profile reused" : "Four clues saved"}</p>
          <h1 id="ready-title">Your first dilemma is ready.</h1>
          <p>{state.profileReused ? "You already gave the AI four clues in the other mode, so you will not repeat them." : "The AI has the warm-up profile it needs. No answer or prediction has been created yet."}</p>
          <ScenarioHeader asset={first.asset} />
          <div className={styles.readyCopy}>
            <strong>Question 1 of 10 · {first.title}</strong>
            <span>{first.scenario}</span>
          </div>
          <p className={styles.trustCopy}>Dilemma choices remain unavailable until the direct-play lock milestone is active.</p>
        </section>
        <OtherModeLink label={other.title} slug={other.slug} />
      </main>
    </AppShell>
  );
}
