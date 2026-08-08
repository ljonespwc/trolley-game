import type { DilemmaDefinition, SemanticOption } from "@/content/types";

import { ChoicePair } from "./choice-pair";
import { ScenarioHeader } from "./scenario-header";
import styles from "./trolley.module.css";

export function DilemmaRenderer({
  dilemma,
  mode,
  optionOrder = ["A", "B"],
}: {
  dilemma: DilemmaDefinition;
  mode: "high_stakes" | "social_stakes";
  optionOrder?: readonly [SemanticOption, SemanticOption];
}) {
  return (
    <article className={styles.dilemma} data-dilemma-id={dilemma.id}>
      <ScenarioHeader asset={dilemma.asset} />
      <div className={styles.dilemmaTopline}>
        <span>Question {dilemma.order} of 10</span>
        <span>{mode === "high_stakes" ? "High Stakes" : "Social Stakes"}</span>
      </div>
      <div className={styles.decisionGrid}>
        <div className={styles.scenarioCopy}>
          <h3>{dilemma.title}</h3>
          <p>{dilemma.scenario}</p>
        </div>
        <div className={styles.choicePanel}>
          <div className={styles.promptRow}>
            <h4>What do you do?</h4>
            <span className={styles.timer}>Thinking time <strong>0:00</strong></span>
          </div>
          <ChoicePair optionOrder={optionOrder} options={dilemma.options} />
        </div>
      </div>
    </article>
  );
}
