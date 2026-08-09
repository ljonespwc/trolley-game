"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  lockDilemmaAction,
  markDilemmaVisibleAction,
  updateDilemmaDraftAction,
} from "@/app/play/actions";
import type { DilemmaDefinition, SemanticOption } from "@/content/types";

import { ChoicePair } from "./choice-pair";
import { Progress } from "./progress";
import {
  ScenarioEntrancePreview,
  scenarioEntranceDurationMs,
  scenarioEntranceVariant,
} from "./scenario-entrance-preview";
import { ScenarioHeader } from "./scenario-header";
import styles from "./trolley.module.css";

const SCENARIO_ENTRANCE_SETTLE_MS = 650;

function formatElapsed(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function DirectDilemmaFlow({
  current,
  dilemma,
  draftOption,
  draftSequence,
  firstRenderedAt,
  optionOrder,
  presentationId,
}: {
  current: number;
  dilemma: DilemmaDefinition;
  draftOption: SemanticOption | null;
  draftSequence: number;
  firstRenderedAt: string | null;
  optionOrder: readonly [SemanticOption, SemanticOption];
  presentationId: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<SemanticOption | null>(draftOption);
  const [draftSaved, setDraftSaved] = useState(Boolean(draftOption));
  const [canonicalStart, setCanonicalStart] = useState(firstRenderedAt);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [status, setStatus] = useState(draftOption
    ? "Provisional choice restored."
    : firstRenderedAt ? "Choose a card, then lock it in." : "Preparing the choices and timer…");
  const [isLocking, startLockTransition] = useTransition();
  const showStatus = /could not|interrupted|did not save|did not lock/i.test(status);
  const sequenceRef = useRef(draftSequence);
  const renderNonceRef = useRef(crypto.randomUUID());
  const renderIdempotencyRef = useRef(crypto.randomUUID());
  const lockIdempotencyRef = useRef(crypto.randomUUID());
  const entranceVariant = firstRenderedAt ? null : scenarioEntranceVariant(current);

  useEffect(() => {
    if (canonicalStart) return;
    let cancelled = false;
    let firstFrame = 0;
    let secondFrame = 0;
    const entranceDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : entranceVariant
        ? scenarioEntranceDurationMs(entranceVariant)
        : SCENARIO_ENTRANCE_SETTLE_MS;
    const entranceTimer = window.setTimeout(() => {
      firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(async () => {
          try {
            const result = await markDilemmaVisibleAction({
              presentationId,
              renderNonce: renderNonceRef.current,
              idempotencyKey: renderIdempotencyRef.current,
            });
            if (!cancelled && result.ok) {
              setCanonicalStart(result.data.canonicalFirstRenderedAt);
              setStatus("Choose a card, then lock it in.");
            }
            if (!cancelled && !result.ok) setStatus("The timer could not be recovered. Refresh to retry without losing progress.");
          } catch {
            if (!cancelled) setStatus("The timer could not be recovered. Refresh to retry without losing progress.");
          }
        });
      });
    }, entranceDelay);
    return () => {
      cancelled = true;
      window.clearTimeout(entranceTimer);
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [canonicalStart, entranceVariant, presentationId]);

  useEffect(() => {
    if (!canonicalStart) return;
    const update = () => setElapsedMs(Math.max(0, Date.now() - Date.parse(canonicalStart)));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [canonicalStart]);

  function selectOption(option: SemanticOption) {
    setSelected(option);
    setDraftSaved(false);
    setStatus(`${dilemma.options[option].shortLabel} is selected provisionally. Saving…`);
    const nextSequence = sequenceRef.current + 1;
    sequenceRef.current = nextSequence;
    void updateDilemmaDraftAction({
      presentationId,
      provisionalOption: option,
      draftSequence: nextSequence,
      draftVersion: "direct-draft-v1",
      idempotencyKey: crypto.randomUUID(),
    }).then((result) => {
      if (result.ok) {
        if (result.data.draftSequence === sequenceRef.current) {
          setDraftSaved(true);
          setStatus(`${dilemma.options[option].shortLabel} is selected provisionally. Saved.`);
        }
      } else if (result.code === "STALE_DRAFT" || result.code === "ALREADY_LOCKED") {
        router.refresh();
      } else {
        setStatus("That provisional choice did not save. Choose again or refresh to recover.");
      }
    }).catch(() => setStatus("That provisional choice did not save. Choose again or refresh to recover."));
  }

  function lockChoice() {
    if (!selected || !canonicalStart) return;
    const displayedResponseMs = Math.max(0, Date.now() - Date.parse(canonicalStart));
    startLockTransition(async () => {
      setStatus("Locking your choice…");
      let result: Awaited<ReturnType<typeof lockDilemmaAction>>;
      try {
        result = await lockDilemmaAction({
          presentationId,
          finalOption: selected,
          displayedFirstRenderedAt: canonicalStart,
          displayedResponseMs,
          idempotencyKey: lockIdempotencyRef.current,
        });
      } catch {
        setStatus("Network interrupted the acknowledgement. It is safe to try the same lock again.");
        return;
      }
      if (!result.ok) {
        if (result.code === "ALREADY_LOCKED") router.refresh();
        else setStatus("Your choice did not lock. It is safe to try again.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <section className={styles.directPlayStage} aria-labelledby="dilemma-title">
      <Progress current={current} kind="Question" total={10} />
      <article
        className={`${styles.dilemma} ${styles.directDilemma}`}
        data-dilemma-id={dilemma.id}
        data-entry-variant={entranceVariant ?? undefined}
      >
        {entranceVariant ? (
          <ScenarioEntrancePreview
            asset={dilemma.asset}
            questionNumber={current}
            title={dilemma.title}
            variant={entranceVariant}
          />
        ) : null}
        <div className={styles.directScenarioMedia}>
          <ScenarioHeader asset={dilemma.asset} />
          <span className={`${styles.timer} ${styles.directTimer}`}>
            <span>Thinking time</span>
            <strong aria-hidden="true">{formatElapsed(elapsedMs)}</strong>
            <span className={styles.srOnly}>Thinking time counts upward with no limit or penalty.</span>
          </span>
        </div>
        <div className={styles.directDecisionGrid}>
          <div className={styles.directScenarioCopy}>
            <h1 id="dilemma-title">{dilemma.title}</h1>
            <p>{dilemma.scenario}</p>
          </div>
          <div className={styles.directChoicePanel}>
            <h2>What do you do?</h2>
            <ChoicePair
              disabled={isLocking || !canonicalStart}
              hidePreviewNote
              onSelect={selectOption}
              optionOrder={optionOrder}
              options={dilemma.options}
              selected={selected}
            />
            <p className={showStatus ? styles.draftStatus : styles.srOnly} aria-live="polite">{status}</p>
            <button
              className={styles.lockAction}
              disabled={!selected || !draftSaved || !canonicalStart || isLocking}
              onClick={lockChoice}
              type="button"
            >
              {isLocking ? "Locking…" : "Lock it in"}
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}
