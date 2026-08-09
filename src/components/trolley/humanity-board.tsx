import type { HumanityBoard as HumanityBoardData } from "@/lib/humanity/data";

import { HumanityShareButton } from "./humanity-share-button";
import { ProductEvent, ProductEventLink } from "./product-event";
import styles from "./trolley.module.css";

const outcomeCopy = {
  ai_right: "AI was right",
  humanity_surprised: "Humanity surprised the AI",
  still_gathering: "Still gathering answers",
} as const;

export function HumanityBoard({ board }: { board: HumanityBoardData }) {
  return (
    <section className={styles.factualResult} aria-labelledby="humanity-title">
      <ProductEvent eventName="humanity_board_viewed" setSlug={board.modeSlug} properties={{ scored_dilemma_count: board.scoredCount }} />
      <ProductEvent eventName="result_tab_viewed" setSlug={board.modeSlug} properties={{ tab: "humanity" }} />
      <header className={styles.resultHeader}>
        <p className={styles.eyebrow}>AI vs Humanity · {board.modeTitle}</p>
        <h1 id="humanity-title">Can AI predict our choices?</h1>
        <p>“Humanity” here means eligible players in this exact Trolley set—not a representative population.</p>
      </header>
      <div className={styles.unavailableNotice} aria-label="Running score">
        <strong>AI {board.aiWins} · Humanity {board.humanityWins}</strong>
        <span>{board.scoredCount} of 10 dilemmas have reached 100 eligible answers.</span>
      </div>
      <ol className={styles.decisionTrail}>
        {board.items.map((item) => (
          <li key={item.dilemmaId}>
            <span className={styles.decisionNumber}>{String(item.position).padStart(2, "0")}</span>
            <span className={styles.decisionCopy}>
              <strong>{item.title}</strong>
              <span>{item.scenario}</span>
              <b>{outcomeCopy[item.publicOutcome]}</b>
              <span>n={item.eligibleCount} eligible answers</span>
              {item.detailAccess && item.participantOptionAShare !== null ? (
                <details>
                  <summary>{item.detailAccess === "player"
                    ? "Your locked answer unlocked the thresholded comparison"
                    : "Retired-set public comparison"}</summary>
                  <span>Participants choosing Option A: {(item.participantOptionAShare * 100).toFixed(1)}% (n={item.eligibleCount}).</span>
                  {item.forecastOptionAShare !== null && <span>AI’s launch forecast for Option A: {(item.forecastOptionAShare * 100).toFixed(1)}%.</span>}
                  {item.exactError !== null && <span>Forecast error: {(item.exactError * 100).toFixed(1)} percentage points.</span>}
                </details>
              ) : item.detailAccess ? (
                <span>{item.thresholdLabel ?? "Not enough answers yet"}</span>
              ) : (
                <span>Make this choice to unlock eligible thresholded detail.</span>
              )}
              {item.segments.length > 0 && (
                <details>
                  <summary>Your eligible warm-up segments</summary>
                  {item.segments.map((segment) => (
                    <span key={segment.questionId}>
                      {segment.label} — n={segment.eligibleCount}: {segment.optionAShare === null
                        ? segment.thresholdLabel
                        : `${(segment.optionAShare * 100).toFixed(1)}% chose Option A`}
                    </span>
                  ))}
                </details>
              )}
              <HumanityShareButton
                dilemmaId={item.dilemmaId}
                modeSlug={board.modeSlug}
                modeTitle={board.modeTitle}
                outcome={outcomeCopy[item.publicOutcome]}
              />
            </span>
          </li>
        ))}
      </ol>
      <div className={styles.resultActions}>
        <ProductEventLink className={styles.lockAction} eventName="humanity_board_play_clicked" href={`/play/${board.modeSlug}`} setSlug={board.modeSlug} properties={{ source: "global" }}>Make your choices</ProductEventLink>
        <HumanityShareButton modeTitle={board.modeTitle} modeSlug={board.modeSlug} />
      </div>
    </section>
  );
}
