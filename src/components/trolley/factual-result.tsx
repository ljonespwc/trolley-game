import Link from "next/link";

import type { DilemmaDefinition, SemanticOption } from "@/content/types";
import { buildLiteralPersonalObservations } from "@/lib/scoring/observations";
import type { PersonalScoreSummary } from "@/lib/scoring/personal";

import styles from "./trolley.module.css";
import { PersonalShareButton } from "./personal-share-button";
import { ProductEvent, ProductEventLink } from "./product-event";

type Answer = Readonly<{
  dilemma: DilemmaDefinition;
  finalOption: SemanticOption;
  responseMs: number | null;
}>;

function formatDuration(milliseconds: number) {
  const seconds = Math.round(milliseconds / 100) / 10;
  return `${seconds.toFixed(seconds % 1 === 0 ? 0 : 1)} ${seconds === 1 ? "second" : "seconds"}`;
}

export function FactualResult({ answers, modeTitle, modeSlug, score, verified = false }: { answers: readonly Answer[]; modeTitle: string; modeSlug: string; score: PersonalScoreSummary; verified?: boolean }) {
  const validTiming = answers.filter((answer): answer is Answer & { responseMs: number } => answer.responseMs !== null);
  const fastest = validTiming.length >= 8
    ? validTiming.reduce((best, answer) => answer.responseMs < best.responseMs ? answer : best)
    : null;
  const slowest = validTiming.length >= 8
    ? validTiming.reduce((best, answer) => answer.responseMs > best.responseMs ? answer : best)
    : null;
  const scoreByDilemma = new Map(score.components.map((component) => [component.dilemmaId, component]));
  const observations = buildLiteralPersonalObservations(
    answers.map((answer) => answer.dilemma),
    new Map(answers.map((answer) => [answer.dilemma.id, answer.finalOption])),
  );

  return (
    <section className={styles.factualResult} aria-labelledby="result-title">
      <ProductEvent eventName="result_tab_viewed" setSlug={modeSlug} properties={{ tab: "personal" }} />
      <ProductEvent eventName="other_mode_offered" setSlug={modeSlug} properties={{ completed_mode: modeSlug, destination_mode: modeSlug === "high-stakes-v1" ? "social-stakes-v1" : "high-stakes-v1", prior_completion_state: "completed" }} />
      <header className={styles.resultHeader}>
        <p className={styles.eyebrow}>{modeTitle} · Complete</p>
        <h1 id="result-title">Your ten decisions.</h1>
        <p>This factual trail is saved in this browser for 30 days. Email is not required to view it.</p>
      </header>

      <nav className={styles.resultTabs} aria-label={`${modeTitle} results`}>
        <a aria-current="page" href="#personal-result">Personal</a>
        <Link href={`/humanity/${modeSlug}`}>Humanity</Link>
      </nav>

      {score.aiEligible === 0 ? (
        <aside className={styles.unavailableNotice} aria-labelledby="ai-status-title">
          <strong id="ai-status-title">AI prediction unavailable</strong>
          <span>No eligible predictions were created for this run, so there is no accuracy score to show.</span>
        </aside>
      ) : (
        <aside className={styles.unavailableNotice} aria-labelledby="ai-status-title">
          <strong id="ai-status-title">The AI predicted {score.aiCorrect} of {score.aiEligible} choices</strong>
          <span>Surprise-weighted total: {score.weightedAiScore.toFixed(2)}. Confidence is descriptive, not a probability or a psychological reading.</span>
          {score.fixtureComponentCount > 0 && (
            <span>Local scoring fixture: these synthetic rates test the scoring system and are not pilot or population evidence.</span>
          )}
        </aside>
      )}

      {fastest && slowest && (
        <p className={styles.timingFact}>
          Your shortest recorded decision was <strong>{fastest.dilemma.title}</strong> at {formatDuration(fastest.responseMs)};
          your longest was <strong>{slowest.dilemma.title}</strong> at {formatDuration(slowest.responseMs)}. Timing is descriptive only.
        </p>
      )}

      <ol className={styles.decisionTrail} id="personal-result" aria-label={`${modeTitle} decision trail`}>
        {answers.map(({ dilemma, finalOption, responseMs }) => {
          const component = scoreByDilemma.get(dilemma.id);
          const oddsFact = component?.aiPrediction && component.aiFollowedMajority
            ? "The AI played the odds."
            : component?.aiPrediction && component.aiCorrect && component.aiFollowedMajority === false
              ? "The AI went against the crowd—and got you right."
              : null;
          return (
          <li key={dilemma.id}>
            <span className={styles.decisionNumber}>{String(dilemma.order).padStart(2, "0")}</span>
            <span className={styles.decisionCopy}>
              <strong>{dilemma.title}</strong>
              <span>You chose {dilemma.options[finalOption].shortLabel}.</span>
              {component?.aiPrediction && component.aiConfidence && (
                <span>The AI was {component.aiConfidence} confidence: {dilemma.options[component.aiPrediction].shortLabel}. {component.aiCorrect ? "Right." : "Wrong."}</span>
              )}
              {!component?.aiPrediction && <span>No AI prediction.</span>}
              {oddsFact && <span>{oddsFact}</span>}
              <details>
                <summary>Question and full choices</summary>
                <span>{dilemma.scenario}</span>
                <span>A — {dilemma.options.A.fullLabel}</span>
                <span>B — {dilemma.options.B.fullLabel}</span>
              </details>
            </span>
            <span className={styles.decisionTime}>{responseMs === null ? "Timing unavailable" : formatDuration(responseMs)}</span>
          </li>
          );
        })}
      </ol>

      <section aria-labelledby="observations-title">
        <h2 id="observations-title">A few things you chose</h2>
        <ul className={styles.decisionTrail}>
          {observations.map((observation) => (
            <li key={observation.ruleId}>
              <span className={styles.decisionCopy}>
                <strong>{observation.text}</strong>
                <details>
                  <summary>{observation.evidenceLabel}</summary>
                  {observation.evidence.map((item) => <span key={item.dilemmaId}>{item.question}: {item.answer}</span>)}
                </details>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.challengeCard} aria-labelledby="challenge-title">
        <p className={styles.eyebrow}>Your private challenge</p>
        <h2 id="challenge-title">
          {score.aiEligible >= 8
            ? `The AI predicted ${score.aiCorrect} of your ${score.aiEligible} choices. Who knows you well enough to beat ${score.aiCorrect}?`
            : "Who knows your choices better than AI does?"}
        </h2>
        <p>Sharing is optional. It does not unlock or change your result.</p>
        <p>Your friend’s mission: make the same ten choices, predict yours, and try to beat your sealed AI score.</p>
        <PersonalShareButton aiCorrect={score.aiCorrect} aiEligible={score.aiEligible} modeTitle={modeTitle} />
      </section>

      <div className={styles.unavailableNotice}>
        <Link href={verified ? `/invite/new/${modeSlug}` : `/sign-in?next=${encodeURIComponent(`/play/${modeSlug}`)}`}><strong>{verified ? "Challenge one person who knows you" : "Save my game and notify me when my friend finishes"}</strong></Link>
        <span>{verified ? "Choose email or a private single-use link. Your solo results stay available either way." : "Verify an email to add cross-device saving, invitation status, Pair/Circle access, and requested completion notifications. Your solo results are already available."}</span>
      </div>

      <p className={styles.pendingActions}>This browser keeps the guest result for 30 days. No identity, invitation, email, link copy, or share action is required.</p>
      <ProductEventLink eventName="other_mode_started" href={`/play/${modeSlug === "high-stakes-v1" ? "social-stakes-v1" : "high-stakes-v1"}`} setSlug={modeSlug} properties={{ completed_mode: modeSlug, destination_mode: modeSlug === "high-stakes-v1" ? "social-stakes-v1" : "high-stakes-v1", prior_completion_state: "completed" }}>Play the other mode independently</ProductEventLink>
    </section>
  );
}
