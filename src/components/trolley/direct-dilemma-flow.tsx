"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  lockDilemmaAction,
  markDilemmaVisibleAction,
  setDilemmaTimerVisibilityAction,
  updateDilemmaDraftAction,
} from "@/app/play/actions";
import type { DilemmaDefinition, SemanticOption, TrolleyMode } from "@/content/types";

import { ChoicePair } from "./choice-pair";
import { Progress } from "./progress";
import { refreshRouteFromTop } from "./refresh-route-from-top";
import {
  SCENARIO_ENTRANCE_DOOR_SOUND_DELAY_MS,
  SCENARIO_ENTRANCE_DURATION_MS,
  SCENARIO_ENTRANCE_VARIANT,
  ScenarioEntrance,
} from "./scenario-entrance";
import { ScenarioHeader } from "./scenario-header";
import { type TrolleySoundEvent, useTrolleySound } from "./sound-controller";
import styles from "./trolley.module.css";

export const DECISION_COUNTDOWN_MS = 30_000;

function formatClockSeconds(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function getDecisionTimerDisplay(milliseconds: number) {
  const elapsed = Math.max(0, milliseconds);
  if (elapsed < DECISION_COUNTDOWN_MS) {
    const remainingSeconds = Math.ceil((DECISION_COUNTDOWN_MS - elapsed) / 1000);
    return {
      label: "Time to decide",
      value: formatClockSeconds(remainingSeconds),
      tone: remainingSeconds <= 5 ? "critical" : remainingSeconds <= 10 ? "urgent" : "steady",
      overtime: false,
    } as const;
  }

  const overtimeSeconds = Math.ceil((elapsed - DECISION_COUNTDOWN_MS) / 1000);
  return {
    label: "Time’s up. Make the call.",
    value: `+${formatClockSeconds(overtimeSeconds)}`,
    tone: "overtime",
    overtime: true,
  } as const;
}

export function getDecisionTimerSoundEvent(
  remainingSeconds: number,
  previousSeconds: number | null,
): TrolleySoundEvent | null {
  if (remainingSeconds === previousSeconds) return null;
  if (remainingSeconds === 0) return previousSeconds !== null && previousSeconds > 0
    ? "overtime-threshold"
    : null;
  return remainingSeconds <= 10 ? "urgent-timer-tick" : "timer-tick";
}

export function DirectDilemmaFlow({
  current,
  dilemma,
  draftOption,
  draftSequence,
  firstRenderedAt,
  mode,
  modeTitle,
  optionOrder,
  presentationId,
}: {
  current: number;
  dilemma: DilemmaDefinition;
  draftOption: SemanticOption | null;
  draftSequence: number;
  firstRenderedAt: string | null;
  mode: TrolleyMode;
  modeTitle: string;
  optionOrder: readonly [SemanticOption, SemanticOption];
  presentationId: string;
}) {
  const router = useRouter();
  const { playSound, startLoop, stopLoop } = useTrolleySound();
  const [selected, setSelected] = useState<SemanticOption | null>(draftOption);
  const [draftSaved, setDraftSaved] = useState(Boolean(draftOption));
  const [canonicalStart, setCanonicalStart] = useState(firstRenderedAt);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [timerReady, setTimerReady] = useState(false);
  const [status, setStatus] = useState(draftOption
    ? "Provisional choice restored."
    : firstRenderedAt ? "Choose a card, then lock it in." : "Preparing the choices and timer…");
  const [isLocking, startLockTransition] = useTransition();
  const showStatus = /could not|interrupted|did not save|did not lock/i.test(status);
  const sequenceRef = useRef(draftSequence);
  const renderNonceRef = useRef(crypto.randomUUID());
  const renderIdempotencyRef = useRef(crypto.randomUUID());
  const lockIdempotencyRef = useRef(crypto.randomUUID());
  const activeBaseMsRef = useRef(0);
  const activeBaseTimeRef = useRef(0);
  const timerRunningRef = useRef(false);
  const visibilitySyncRef = useRef<Promise<number | null>>(Promise.resolve(null));
  const lastTickSecondRef = useRef<number | null>(null);
  const entranceVariant = firstRenderedAt ? null : SCENARIO_ENTRANCE_VARIANT;

  useEffect(() => {
    if (!entranceVariant) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : SCENARIO_ENTRANCE_DOOR_SOUND_DELAY_MS;
    const timer = window.setTimeout(() => playSound("scenario-door"), delay);
    return () => window.clearTimeout(timer);
  }, [entranceVariant, playSound]);

  const readActiveElapsed = useCallback(() => {
    return activeBaseMsRef.current + (timerRunningRef.current
      ? Math.max(0, performance.now() - activeBaseTimeRef.current)
      : 0);
  }, []);

  const applyAuthoritativeTimer = useCallback((activeElapsedMs: number, running: boolean) => {
    activeBaseMsRef.current = Math.max(0, activeElapsedMs);
    activeBaseTimeRef.current = performance.now();
    timerRunningRef.current = running;
    setElapsedMs(activeBaseMsRef.current);
    setTimerReady(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let firstFrame = 0;
    let secondFrame = 0;
    const entranceDelay = !entranceVariant || window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : SCENARIO_ENTRANCE_DURATION_MS;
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
              applyAuthoritativeTimer(result.data.activeElapsedMs, document.visibilityState === "visible");
              if (document.visibilityState !== "visible") {
                void setDilemmaTimerVisibilityAction({ presentationId, visible: false });
              }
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
  }, [applyAuthoritativeTimer, entranceVariant, presentationId]);

  useEffect(() => {
    if (!timerReady) return;
    const update = () => setElapsedMs(readActiveElapsed());
    update();
    const interval = window.setInterval(update, 250);
    return () => window.clearInterval(interval);
  }, [readActiveElapsed, timerReady]);

  useEffect(() => {
    if (!timerReady || isLocking) return;
    const tensionLoop = mode === "social_stakes"
      ? "scenario-tension-social"
      : "scenario-tension-high";
    startLoop(tensionLoop);
    return () => stopLoop(tensionLoop);
  }, [isLocking, mode, startLoop, stopLoop, timerReady]);

  const remainingSeconds = Math.max(0, Math.ceil((DECISION_COUNTDOWN_MS - elapsedMs) / 1000));
  useEffect(() => {
    if (!timerReady || isLocking || document.visibilityState !== "visible") return;
    const soundEvent = getDecisionTimerSoundEvent(remainingSeconds, lastTickSecondRef.current);
    lastTickSecondRef.current = remainingSeconds;
    if (soundEvent) playSound(soundEvent);
  }, [isLocking, playSound, remainingSeconds, timerReady]);

  useEffect(() => {
    if (!timerReady) return;

    const syncVisibility = (visible: boolean) => {
      const localElapsed = readActiveElapsed();
      applyAuthoritativeTimer(localElapsed, false);
      const request = setDilemmaTimerVisibilityAction({ presentationId, visible })
        .then((result) => {
          if (!result.ok) return null;
          applyAuthoritativeTimer(result.data.activeElapsedMs, visible && document.visibilityState === "visible");
          return result.data.activeElapsedMs;
        })
        .catch(() => null);
      visibilitySyncRef.current = request;
      return request;
    };

    const onVisibilityChange = () => {
      void syncVisibility(document.visibilityState === "visible");
    };
    const onPageHide = () => {
      if (document.visibilityState !== "hidden") void syncVisibility(false);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [applyAuthoritativeTimer, presentationId, readActiveElapsed, timerReady]);

  function selectOption(option: SemanticOption) {
    if (selected === option) return;
    playSound(selected ? "selection-changed" : "option-selected");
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
    if (!selected || !canonicalStart || !timerReady) return;
    startLockTransition(async () => {
      setStatus("Locking your choice…");
      await visibilitySyncRef.current;
      const displayedResponseMs = Math.round(readActiveElapsed());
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
      playSound("choice-locked");
      refreshRouteFromTop(() => router.refresh());
    });
  }

  const timerDisplay = getDecisionTimerDisplay(elapsedMs);

  return (
    <section className={styles.directPlayStage} aria-labelledby="dilemma-title">
      <Progress animateMarker current={current} kind="Question" modeTitle={modeTitle} total={10} />
      <article
        className={`${styles.dilemma} ${styles.directDilemma}`}
        data-dilemma-id={dilemma.id}
        data-entry-variant={entranceVariant ?? undefined}
      >
        {entranceVariant ? (
          <ScenarioEntrance questionNumber={current} />
        ) : null}
        <div className={styles.directScenarioMedia}>
          <ScenarioHeader asset={dilemma.asset} />
          <span className={`${styles.timer} ${styles.directTimer}`} data-tone={timerDisplay.tone}>
            <span>{timerDisplay.label}</span>
            <strong aria-hidden="true">{timerReady ? timerDisplay.value : "0:30"}</strong>
            <span className={styles.srOnly}>You have 30 seconds before overtime begins. Overtime never chooses for you or affects your result.</span>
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
              disabled={isLocking || !canonicalStart || !timerReady}
              hidePreviewNote
              onSelect={selectOption}
              optionOrder={optionOrder}
              options={dilemma.options}
              selected={selected}
            />
            <p className={showStatus ? styles.draftStatus : styles.srOnly} aria-live="polite">{status}</p>
            <button
              className={styles.lockAction}
              disabled={!selected || !draftSaved || !canonicalStart || !timerReady || isLocking}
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
