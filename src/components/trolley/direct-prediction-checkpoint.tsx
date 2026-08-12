"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { PredictionCheckpoint } from "@/lib/ai/predictions";

import {
  AI_LOCK_COMPLETION_HOLD_MS,
  AI_LOCK_MINIMUM_MS,
  AI_LOCK_UNAVAILABLE_HOLD_MS,
  AiPredictionLockOverlay,
  type AiPredictionLockState,
} from "./ai-prediction-lock-overlay";
import { refreshRouteFromTop } from "./refresh-route-from-top";
import { preparePredictionCheckpointUntilTerminal } from "./prepare-prediction-checkpoint";

export function DirectPredictionCheckpoint({ checkpoint, runId }: { checkpoint: PredictionCheckpoint; runId: string }) {
  const router = useRouter();
  const started = useRef(false);
  const [state, setState] = useState<AiPredictionLockState>("locking");

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let active = true;

    async function lockPredictions() {
      const minimumLockingTime = wait(AI_LOCK_MINIMUM_MS);
      const result = await preparePredictionCheckpointUntilTerminal(runId, checkpoint);
      await minimumLockingTime;
      if (!active) return;
      const nextState = result.ok && result.status === "succeeded" ? "locked" : "unavailable";
      setState(nextState);
      await wait(nextState === "locked" ? AI_LOCK_COMPLETION_HOLD_MS : AI_LOCK_UNAVAILABLE_HOLD_MS);
      if (active) refreshRouteFromTop(() => router.refresh());
    }

    void lockPredictions();
    return () => {
      active = false;
      started.current = false;
    };
  }, [checkpoint, router, runId]);

  return <AiPredictionLockOverlay checkpoint={checkpoint} state={state} />;
}

function wait(durationMs: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, durationMs));
}
