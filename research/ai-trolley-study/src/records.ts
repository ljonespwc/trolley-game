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

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

export function isZeroCostProviderAbort(
  rawResponse: unknown,
  costUsd: number | null,
): boolean {
  if (costUsd !== 0 || !isRecord(rawResponse)) return false;
  const choices = rawResponse.choices;
  return (
    Array.isArray(choices) &&
    isRecord(choices[0]) &&
    choices[0].finish_reason === "error"
  );
}

export function isRetryableZeroCostProviderAbort(
  record: AttemptRecord,
): boolean {
  return (
    record.status === "invalid_output" &&
    isZeroCostProviderAbort(record.rawResponse, record.costUsd)
  );
}

export function isTerminalStatus(status: AttemptStatus): boolean {
  return ["success", "refusal", "invalid_output", "unavailable"].includes(
    status,
  );
}
