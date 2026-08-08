"use client";

import { useState } from "react";

import type { DilemmaDefinition, SemanticOption } from "@/content/types";

import styles from "./trolley.module.css";

function ChoiceCard({
  option,
  options,
  selected,
  onSelect,
}: {
  option: SemanticOption;
  options: DilemmaDefinition["options"];
  selected: boolean;
  onSelect: (option: SemanticOption) => void;
}) {
  const copy = options[option];
  return (
    <button
      aria-label={`${copy.shortLabel}. ${copy.fullLabel}`}
      aria-pressed={selected}
      className={`${styles.choiceCard} ${selected ? styles.choiceSelected : ""}`}
      data-semantic-option={option}
      onClick={() => onSelect(option)}
      type="button"
    >
      <span className={styles.choiceShort}>{copy.shortLabel}</span>
      <span className={styles.choiceFull}>{copy.fullLabel}</span>
    </button>
  );
}

export function ChoicePair({
  options,
  optionOrder,
}: {
  options: DilemmaDefinition["options"];
  optionOrder: readonly [SemanticOption, SemanticOption];
}) {
  const [selected, setSelected] = useState<SemanticOption | null>(null);
  return (
    <>
      <div className={styles.choiceList}>
        {optionOrder.map((option) => (
          <ChoiceCard
            key={option}
            onSelect={setSelected}
            option={option}
            options={options}
            selected={selected === option}
          />
        ))}
      </div>
      <p className={styles.previewNote} aria-live="polite">
        {selected
          ? `${options[selected].shortLabel} is selected provisionally. Answers are not saved in this renderer review.`
          : "Renderer review only. Choose either card to inspect its provisional state; no answer is saved."}
      </p>
    </>
  );
}
