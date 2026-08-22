import type { ScheduledRequest } from "./core";

export type AttemptStatus =
  | "success"
  | "refusal"
  | "invalid_output"
  | "unavailable"
  | "api_error"
  | "transport_error";

export type AttemptRecord = {
  recordedAt: string;
  manifestHash: string;
  logicalKey: string;
  attempt: number;
  status: AttemptStatus;
  request: ScheduledRequest;
  requestedModelId: string;
  returnedModelId: string | null;
  requestedProvider: string;
  returnedProvider: string | null;
  requestId: string | null;
  latencyMs: number | null;
  usage: unknown;
  costUsd: number | null;
  parsed: unknown;
  canonicalChoice: "A" | "B" | null;
  rawResponse: unknown;
  error: string | null;
};

export function isTerminalStatus(status: AttemptStatus): boolean {
  return ["success", "refusal", "invalid_output", "unavailable"].includes(
    status,
  );
}
