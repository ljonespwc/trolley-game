import {
  preparePredictionCheckpointAction,
  type PredictionCheckpointActionResult,
} from "@/app/play/actions";
import type { PredictionCheckpoint } from "@/lib/ai/predictions";

const CHECKPOINT_POLL_INTERVAL_MS = 750;

export async function preparePredictionCheckpointUntilTerminal(
  runId: string,
  checkpoint: PredictionCheckpoint,
): Promise<PredictionCheckpointActionResult> {
  while (true) {
    const result = await preparePredictionCheckpointAction({ runId, checkpoint })
      .catch(() => ({ ok: false, code: "CHECKPOINT_FAILED" } as const));
    if (!result.ok || result.status !== "generating") return result;
    await wait(CHECKPOINT_POLL_INTERVAL_MS);
  }
}

function wait(durationMs: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, durationMs));
}
