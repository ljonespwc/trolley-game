"use client";

import { useState } from "react";

import type { DilemmaDefinition, SemanticOption } from "@/content/types";

import styles from "./trolley.module.css";

function ChoiceCard({
  disabled,
  option,
  options,
  selected,
  onSelect,
}: {
  disabled?: boolean;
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
      disabled={disabled}
      onClick={() => onSelect(option)}
      type="button"
    >
      <span className={styles.choiceShort}>{copy.shortLabel}</span>
      <span className={styles.choiceFull}>{copy.fullLabel}</span>
    </button>
  );
}

export function ChoicePair({
  disabled = false,
  hidePreviewNote = false,
  onSelect,
  options,
  optionOrder,
  selected,
}: {
  disabled?: boolean;
  hidePreviewNote?: boolean;
  onSelect?: (option: SemanticOption) => void;
  options: DilemmaDefinition["options"];
  optionOrder: readonly [SemanticOption, SemanticOption];
  selected?: SemanticOption | null;
}) {
  const [internalSelected, setInternalSelected] = useState<SemanticOption | null>(null);
  const activeSelection = selected === undefined ? internalSelected : selected;
  const select = onSelect ?? setInternalSelected;
  return (
    <>
      <div className={styles.choiceList}>
        {optionOrder.map((option) => (
          <ChoiceCard
            disabled={disabled}
            key={option}
            onSelect={select}
            option={option}
            options={options}
            selected={activeSelection === option}
          />
        ))}
      </div>
      {!hidePreviewNote && <p className={styles.previewNote} aria-live="polite">
        {activeSelection
          ? `${options[activeSelection].shortLabel} is selected provisionally. Answers are not saved in this renderer review.`
          : "Renderer review only. Choose either card to inspect its provisional state; no answer is saved."}
      </p>}
    </>
  );
}
