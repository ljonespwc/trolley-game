import { leaveCircleAction, setCircleNamedSharingAction } from "@/app/circle/actions";
import type { CircleResultData } from "@/lib/circle/data";

import styles from "./trolley.module.css";
import { ProductEvent } from "./product-event";

export function CircleResult({ result }: { result: CircleResultData }) {
  const remaining = Math.max(0, 3 - result.completedPredictors);
  return <section className={styles.factualResult} aria-labelledby="circle-result-title">
    <ProductEvent eventName="result_tab_viewed" setSlug={result.set.slug} properties={{ tab: "circle" }} />
    <header className={styles.resultHeader}>
      <p className={styles.eyebrow}>{result.set.title} v{result.setVersion} · {result.ownerName}&apos;s private Circle</p>
      <h2 id="circle-result-title">{result.summary ? `Circle model · n=${result.completedPredictors}` : "The human model is still taking shape."}</h2>
      <p>{result.summary ? "Each active completed predictor counts once. Names stay off predictions unless that person opts in for this Circle." : `${result.completedPredictors} completed predictor${result.completedPredictors === 1 ? "" : "s"}. ${remaining} more ${remaining === 1 ? "completion" : "completions"} unlock the aggregate.`}</p>
    </header>
    {result.summary && <>
      <div className={styles.resultGrid}>
        <div className={styles.unavailableNotice}><strong>Circle model knew {result.summary.rawHuman} of {result.summary.consensusCount}</strong><span>AI knew {result.summary.rawAi} of {result.summary.sharedEligible} shared eligible choices.</span></div>
        <div className={styles.unavailableNotice}><strong>{result.summary.winner === "human" ? "The Circle won the weighted contest." : result.summary.winner === "ai" ? "The AI won the weighted contest." : result.summary.winner === "tie" ? "The weighted contest was a tie." : "No weighted winner is available."}</strong><span>Circle {result.summary.weightedHuman.toFixed(2)} · AI {result.summary.weightedAi.toFixed(2)}.</span></div>
        <div className={styles.unavailableNotice}><strong>Coin flip / Split subtotal</strong><span>Circle {result.summary.difficultHuman} · AI {result.summary.difficultAi} across {result.summary.difficultTotal} shared eligible questions.</span></div>
      </div>
      <ol className={styles.decisionTrail} aria-label="Circle consensus comparison">{result.rows.map((row, index) => {
        const state = row.consensus_option === null ? "The Circle split" : row.human_correct && !row.ai_correct ? "Humans beat the AI here" : row.ai_correct && !row.human_correct ? "AI beat the Circle here" : row.correct_predictor_count === row.predictor_count ? "Everyone knew this" : row.correct_predictor_count === 0 ? row.ai_correct ? "Nobody saw this coming" : "Nobody—not even the AI—saw this coming" : "Consensus recorded";
        const dilemma = result.set.dilemmas[index]!;
        return <li key={row.dilemma_id}><span className={styles.decisionNumber}>{String(index + 1).padStart(2, "0")}</span><span className={styles.decisionCopy}>
          <strong>{row.title} · {result.completedPredictors >= 5 ? state : row.consensus_option ? `Consensus: ${dilemma.options[row.consensus_option].shortLabel}` : "No consensus"}</strong>
          <span>{row.option_a_count} predicted {dilemma.options.A.shortLabel} · {row.option_b_count} predicted {dilemma.options.B.shortLabel}. {row.difficulty.replace("_", " ")}.</span>
          {row.namedPredictions.map((prediction) => <span key={prediction.userId}>{prediction.name} opted in: {dilemma.options[prediction.option].shortLabel}.</span>)}
        </span></li>;
      })}</ol>
      {result.completedPredictors < 5 && <p>Question-level everyone / nobody / human-only / AI-only observations unlock at five completed predictors.</p>}
      {result.relationshipGroups.length > 0 && <section><h3>Relationship-category aggregates</h3><ul>{result.relationshipGroups.map((group) => <li key={group.label}>{group.label}: {group.correct} of {group.predictions} predictions correct (n={group.n}).</li>)}</ul></section>}
    </>}
    {result.viewerRole === "predictor" && <div className={styles.resultActions}>
      <form action={setCircleNamedSharingAction}>
        <input name="circleId" type="hidden" value={result.circleId} />
        <label><input defaultChecked={result.namedSharing} name="namedSharing" type="checkbox" /> Let members of this Circle see my name beside my predictions.</label>
        <button className={styles.secondaryAction}>Save named-sharing choice</button>
      </form>
      <form action={leaveCircleAction}>
        <input name="circleId" type="hidden" value={result.circleId} />
        <button className={styles.secondaryAction}>Leave this Circle</button>
      </form>
    </div>}
    <p className={styles.pendingActions}>Membership is not transitive. This Circle does not reveal emails, unrelated Pair results, chat, presence, or a public roster.</p>
  </section>;
}
