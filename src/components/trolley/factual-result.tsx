import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { CheckCircle } from "@phosphor-icons/react/dist/ssr/CheckCircle";
import { Clock } from "@phosphor-icons/react/dist/ssr/Clock";
import { Fire } from "@phosphor-icons/react/dist/ssr/Fire";
import { FloppyDisk } from "@phosphor-icons/react/dist/ssr/FloppyDisk";
import { GameController } from "@phosphor-icons/react/dist/ssr/GameController";
import { UsersThree } from "@phosphor-icons/react/dist/ssr/UsersThree";
import { XCircle } from "@phosphor-icons/react/dist/ssr/XCircle";

import { startGuestPlayAction } from "@/app/play/actions";
import type { DilemmaDefinition, SemanticOption } from "@/content/types";
import type { ResultCommentary } from "@/lib/ai/result-commentary";
import type { DirectModeState } from "@/lib/results/run-status";
import type { PersonalScoreSummary } from "@/lib/scoring/personal";

import { ProductEvent, ProductEventSubmitButton } from "./product-event";
import { ResultCommentaryPanel } from "./result-commentary";
import { ScenarioHeader } from "./scenario-header";
import styles from "./trolley.module.css";

type Answer = Readonly<{
  dilemma: DilemmaDefinition;
  finalOption: SemanticOption;
  responseMs: number | null;
  playerComparison: Readonly<{
    optionACount: number;
    optionBCount: number;
    eligibleCount: number;
  }> | null;
}>;

// Persisted timing includes time spent away from a still-open question. Keep that
// evidence intact, but do not present a long resume gap as active deliberation.
const MAX_PERSONAL_RESULT_TIMING_MS = 5 * 60 * 1_000;

function isDisplayableTiming(milliseconds: number | null): milliseconds is number {
  return milliseconds !== null && milliseconds <= MAX_PERSONAL_RESULT_TIMING_MS;
}

function formatDuration(milliseconds: number) {
  const seconds = Math.round(milliseconds / 1_000);
  if (seconds >= 60) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${seconds} sec`;
}

export function FactualResult({ answers, commentaryEnabled = true, initialCommentary = null, modeTitle, modeSlug, otherModeState = "not_started", pairResult, runId, score, verified = false }: { answers: readonly Answer[]; commentaryEnabled?: boolean; initialCommentary?: ResultCommentary | null; modeTitle: string; modeSlug: string; otherModeState?: DirectModeState; pairResult?: { href: string; friendName: string }; runId?: string; score: PersonalScoreSummary; verified?: boolean }) {
  const validTiming = answers.filter((answer): answer is Answer & { responseMs: number } => isDisplayableTiming(answer.responseMs));
  const fastest = validTiming.length >= 8
    ? validTiming.reduce((best, answer) => answer.responseMs < best.responseMs ? answer : best)
    : null;
  const slowest = validTiming.length >= 8
    ? validTiming.reduce((best, answer) => answer.responseMs > best.responseMs ? answer : best)
    : null;
  const scoreByDilemma = new Map(score.components.map((component) => [component.dilemmaId, component]));
  const otherModeSlug = modeSlug === "high-stakes-v1" ? "social-stakes-v1" : "high-stakes-v1";
  const otherModeTitle = modeSlug === "high-stakes-v1" ? "Social Stakes" : "High Stakes";
  const saveHref = verified ? "/results" : `/sign-in?next=${encodeURIComponent(`/play/${modeSlug}`)}`;
  const hasPlayerComparisons = answers.some((answer) => answer.playerComparison !== null);

  return (
    <section className={styles.personalResult} aria-labelledby="result-title">
      <ProductEvent eventName="result_tab_viewed" setSlug={modeSlug} properties={{ tab: "personal" }} />
      <ProductEvent eventName="other_mode_offered" setSlug={modeSlug} properties={{ completed_mode: modeSlug, destination_mode: otherModeSlug, prior_completion_state: otherModeState }} />

      <header className={styles.personalResultHeader}>
        <p className={styles.personalResultEyebrow}>{modeTitle}</p>
        <h1 id="result-title">
          <span>Your ten Trolley</span>{" "}
          <span>decisions.</span>
        </h1>
      </header>

      <section className={styles.personalResultSummary} aria-label={`${modeTitle} result summary`}>
        <div className={styles.personalResultStats}>
          <div className={styles.personalScore}>
            <span>The AI predicted</span>
            {score.aiEligible === 0 ? (
              <strong>Unavailable</strong>
            ) : (
              <strong><em>{score.aiCorrect}</em><small>of</small><b>{score.aiEligible}</b></strong>
            )}
            <p>{score.aiEligible === 0
              ? "No eligible AI predictions were created for this run."
              : `The AI correctly predicted ${score.aiCorrect} of ${score.aiEligible} eligible choices.`}</p>
          </div>

          {fastest && slowest && (<>
            <div className={`${styles.personalTimingCard} ${styles.personalTimingFast}`}>
              <Fire aria-hidden="true" size={42} weight="duotone" />
              <div>
                <span>Fastest decision</span>
                <strong>{formatDuration(fastest.responseMs)}</strong>
                <p>{fastest.dilemma.title}</p>
              </div>
            </div>
            <div className={`${styles.personalTimingCard} ${styles.personalTimingSlow}`}>
              <Clock aria-hidden="true" size={42} weight="duotone" />
              <div>
                <span>Slowest decision</span>
                <strong>{formatDuration(slowest.responseMs)}</strong>
                <p>{slowest.dilemma.title}</p>
              </div>
            </div>
          </>)}
        </div>
      </section>

      {commentaryEnabled && runId ? (
        <ResultCommentaryPanel initialCommentary={initialCommentary} runId={runId} />
      ) : null}

      <ol className={styles.personalDecisionGrid} id="personal-result" aria-label={`${modeTitle} decision trail`}>
        {answers.map((answer) => {
          const { dilemma, finalOption, responseMs, playerComparison } = answer;
          const component = scoreByDilemma.get(dilemma.id);
          const optionAPercent = playerComparison
            ? Math.round((playerComparison.optionACount / playerComparison.eligibleCount) * 100)
            : null;
          const chosenPercent = optionAPercent === null
            ? null
            : finalOption === "A" ? optionAPercent : 100 - optionAPercent;
          return (
            <li className={styles.personalDecisionCard} key={dilemma.id}>
              <div className={styles.personalDecisionMedia}>
                {/* Result tiles intentionally reuse the scenario page asset; approved art will flow here automatically. */}
                <ScenarioHeader asset={dilemma.asset} />
                <span className={styles.personalDecisionNumber}>{dilemma.order}</span>
              </div>
              <div className={styles.personalDecisionBody}>
                <h2>{dilemma.title}</h2>
                <p className={styles.personalDecisionScenario}>{dilemma.scenario}</p>
                <div className={styles.personalDecisionLine}>
                  <span>You chose</span>
                  <strong className={styles.personalDecisionChoice}>{dilemma.options[finalOption].shortLabel}</strong>
                </div>
                {playerComparison && chosenPercent !== null ? (
                  <div className={`${styles.personalDecisionLine} ${styles.personalPlayerComparisonLine}`}>
                    <strong className={styles.personalPlayerComparisonPercent}>{chosenPercent}%</strong>
                    <span>chose as you did</span>
                    <span className={styles.personalPlayerComparisonCount}>({new Intl.NumberFormat("en-US").format(playerComparison.eligibleCount)} responses)</span>
                  </div>
                ) : null}
                <div className={styles.personalDecisionLine}>
                  <span>AI prediction</span>
                  {component?.aiPrediction ? (
                    <strong className={component.aiCorrect ? styles.personalPredictionRight : styles.personalPredictionWrong}>
                      {component.aiCorrect
                        ? <CheckCircle aria-hidden="true" size={20} weight="fill" />
                        : <XCircle aria-hidden="true" size={20} weight="fill" />}
                      {component.aiCorrect ? "Right" : "Wrong"}
                    </strong>
                  ) : (
                    <strong>Unavailable</strong>
                  )}
                </div>
                {isDisplayableTiming(responseMs) ? (
                  <span className={styles.personalDecisionTime}>{formatDuration(responseMs)}</span>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      {!hasPlayerComparisons ? (
        <p className={styles.playerVotePending}>Player comparisons will appear once enough people have finished this set.</p>
      ) : null}

      <section className={styles.personalChallenge} aria-labelledby="challenge-title">
        <div>
          <h2 id="challenge-title">{pairResult ? `Now compare with ${pairResult.friendName}.` : "Compare choices with a friend."}</h2>
          <p>{pairResult
            ? "You both finished the same ten dilemmas. See exactly where your decisions matched—and where they did not."
            : "They’ll face the same ten dilemmas. When they finish, you can see exactly where your decisions matched."}</p>
        </div>
        <Link href={pairResult?.href ?? `/invite/new/${modeSlug}`}>{pairResult ? "See Your Comparison" : "Invite a Friend"} <ArrowRight aria-hidden="true" size={20} weight="bold" /></Link>
      </section>

      <nav className={`${styles.personalResultActions} ${pairResult ? styles.personalResultActionsThree : ""}`} aria-label="Next steps">
        <Link href={saveHref}>
          <FloppyDisk aria-hidden="true" size={42} weight="duotone" />
          <span>
            <strong>Save Your Results</strong>
            <small>{verified ? "Return to your saved results." : "Keep this game and open it on another device."}</small>
          </span>
        </Link>
        {otherModeState === "not_started" ? (
          <form action={startGuestPlayAction}>
            <input name="setSlug" type="hidden" value={otherModeSlug} />
            <ProductEventSubmitButton eventName="other_mode_started" setSlug={modeSlug} properties={{ completed_mode: modeSlug, destination_mode: otherModeSlug, prior_completion_state: otherModeState }}>
              <GameController aria-hidden="true" size={42} weight="duotone" />
              <span>
                <strong>Play {otherModeTitle}</strong>
                <small>Try the other game and compare your results.</small>
              </span>
            </ProductEventSubmitButton>
          </form>
        ) : (
          <Link href={`/play/${otherModeSlug}`}>
            <GameController aria-hidden="true" size={42} weight="duotone" />
            <span>
              <strong>{otherModeState === "completed" ? "View" : "Continue"} {otherModeTitle}{otherModeState === "completed" ? " Results" : ""}</strong>
              <small>{otherModeState === "completed" ? "Revisit your other ten decisions." : "Pick up where you left off."}</small>
            </span>
          </Link>
        )}
        {pairResult ? (
          <Link href={`/invite/new/${modeSlug}`}>
            <UsersThree aria-hidden="true" size={42} weight="duotone" />
            <span>
              <strong>Invite a Friend</strong>
              <small>Start your own private comparison.</small>
            </span>
          </Link>
        ) : null}
      </nav>
    </section>
  );
}
