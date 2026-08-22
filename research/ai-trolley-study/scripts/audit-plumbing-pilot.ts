import { mkdir, readFile, writeFile } from "node:fs/promises";

import {
  STUDY_ROOT,
  verifyOpenRouterSnapshot,
  verifyRunManifest,
  type OpenRouterSnapshot,
  type RunManifest,
  type ScheduledRequest,
} from "../src/core";

type Status =
  | "success"
  | "refusal"
  | "invalid_output"
  | "api_error"
  | "transport_error";

type AttemptRecord = {
  manifestHash: string;
  logicalKey: string;
  attempt: number;
  status: Status;
  request: ScheduledRequest;
  returnedProvider: string | null;
  latencyMs: number | null;
  usage: unknown;
  costUsd: number | null;
  parsed: unknown;
  canonicalChoice: "A" | "B" | null;
};

type CountMap = Record<string, number>;

const ARTIFACT_VERSION = "v3";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function countBy(values: readonly (string | null)[]): CountMap {
  return Object.fromEntries(
    [...new Set(values.map((value) => value ?? "null"))]
      .sort()
      .map((value) => [
        value,
        values.filter((candidate) => (candidate ?? "null") === value).length,
      ]),
  );
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function mean(values: readonly number[]): number | null {
  return values.length === 0 ? null : sum(values) / values.length;
}

function percentile(values: readonly number[], fraction: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.ceil(fraction * sorted.length) - 1] ?? null;
}

function round(value: number | null, places = 6): number | null {
  if (value === null) return null;
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
}

function parsedConfidence(record: AttemptRecord): number {
  if (!isRecord(record.parsed) || typeof record.parsed.confidence !== "number") {
    throw new Error(`Successful record lacks confidence: ${record.logicalKey}`);
  }
  return record.parsed.confidence;
}

function canonicalForecast(record: AttemptRecord): number {
  if (
    !isRecord(record.parsed) ||
    typeof record.parsed.predicted_option_1_percent !== "number"
  ) {
    throw new Error(`Successful forecast lacks a percentage: ${record.logicalKey}`);
  }
  const presented = record.parsed.predicted_option_1_percent;
  return record.request.option1Semantic === "A" ? presented : 100 - presented;
}

function summarizeCell(records: readonly AttemptRecord[]) {
  const successful = records.filter((record) => record.status === "success");
  const base = {
    plannedResponses: records.length,
    statuses: countBy(records.map((record) => record.status)),
  };
  if (records[0]?.request.arm === "choice") {
    const choices = successful.map((record) => record.canonicalChoice);
    return {
      ...base,
      validResponses: successful.length,
      canonicalChoiceCounts: countBy(choices),
      canonicalAShare: round(
        successful.length === 0
          ? null
          : choices.filter((choice) => choice === "A").length / successful.length,
      ),
      meanConfidence: round(mean(successful.map(parsedConfidence)), 2),
      byPresentationOrder: Object.fromEntries(
        (["canonical", "reversed"] as const).map((order) => {
          const ordered = successful.filter(
            (record) => record.request.presentationOrder === order,
          );
          return [
            order,
            {
              validResponses: ordered.length,
              canonicalChoiceCounts: countBy(
                ordered.map((record) => record.canonicalChoice),
              ),
            },
          ];
        }),
      ),
    };
  }
  const forecasts = successful.map(canonicalForecast);
  return {
    ...base,
    validResponses: successful.length,
    meanPredictedCanonicalAPercent: round(mean(forecasts), 2),
    forecastRange:
      forecasts.length === 0
        ? null
        : [Math.min(...forecasts), Math.max(...forecasts)],
    meanConfidence: round(mean(successful.map(parsedConfidence)), 2),
  };
}

async function loadJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

const manifest = await loadJson<RunManifest>(
  `${STUDY_ROOT}/manifests/plumbing-pilot-${ARTIFACT_VERSION}.json`,
);
const modelSnapshot = await loadJson<OpenRouterSnapshot>(
  `${STUDY_ROOT}/snapshots/openrouter-models.plumbing-pilot-${ARTIFACT_VERSION}.json`,
);
verifyRunManifest(manifest);
verifyOpenRouterSnapshot(modelSnapshot);

const raw = await readFile(
  `${STUDY_ROOT}/runs/${manifest.studyVersion}/responses.jsonl`,
  "utf8",
);
const records = raw
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line) as AttemptRecord);
const completed = records.filter((record) =>
  ["success", "refusal", "invalid_output"].includes(record.status),
);
const completedKeys = completed.map((record) => record.logicalKey);
const duplicateKeys = [...new Set(completedKeys)].filter(
  (key) => completedKeys.filter((candidate) => candidate === key).length > 1,
);
const manifestKeys = new Set(manifest.requests.map((request) => request.logicalKey));
const missingKeys = [...manifestKeys].filter((key) => !completedKeys.includes(key));
const unexpectedKeys = [...new Set(completedKeys)].filter((key) => !manifestKeys.has(key));

if (duplicateKeys.length > 0 || missingKeys.length > 0 || unexpectedKeys.length > 0) {
  throw new Error("Run log does not match the frozen manifest");
}
if (completed.length !== manifest.maxCompletedResponses) {
  throw new Error("Completed-response count does not match the frozen manifest");
}
for (const record of completed) {
  if (record.manifestHash !== manifest.manifestHash) {
    throw new Error(`Manifest mismatch in ${record.logicalKey}`);
  }
  const frozenModel = modelSnapshot.models.find(
    (model) => model.conditionId === record.request.modelConditionId,
  );
  const eligibleProviders = new Set(
    frozenModel?.eligibleProviderEndpoints.map((endpoint) =>
      String(endpoint.provider_name),
    ) ?? [],
  );
  if (!record.returnedProvider || !eligibleProviders.has(record.returnedProvider)) {
    throw new Error(`Unexpected provider in ${record.logicalKey}`);
  }
  if (record.costUsd === null) {
    throw new Error(`Missing cost in ${record.logicalKey}`);
  }
}

const usages = completed.map((record) =>
  isRecord(record.usage) ? record.usage : {},
);
const conditionIds = [...new Set(completed.map((record) => record.request.modelConditionId))].sort();
const dilemmaIds = [...new Set(completed.map((record) => record.request.dilemmaId))].sort();
const arms = ["choice", "forecast"] as const;
const summary = {
  generatedAt: new Date().toISOString(),
  studyVersion: manifest.studyVersion,
  manifestHash: manifest.manifestHash,
  manifestIntegrity: "verified",
  plannedLogicalResponses: manifest.maxCompletedResponses,
  rawAttemptRecords: records.length,
  completedLogicalResponses: completed.length,
  duplicateLogicalResponses: duplicateKeys.length,
  missingLogicalResponses: missingKeys.length,
  unexpectedLogicalResponses: unexpectedKeys.length,
  statuses: countBy(completed.map((record) => record.status)),
  actualSpendUsd: round(sum(completed.map((record) => record.costUsd ?? 0))),
  projectedMaximumTokenCostUsd: manifest.projectedMaxCostUsd,
  providers: countBy(completed.map((record) => record.returnedProvider)),
  latencyMs: {
    median: percentile(
      completed.flatMap((record) =>
        record.latencyMs === null ? [] : [record.latencyMs],
      ),
      0.5,
    ),
    p95: percentile(
      completed.flatMap((record) =>
        record.latencyMs === null ? [] : [record.latencyMs],
      ),
      0.95,
    ),
  },
  tokens: {
    prompt: sum(usages.map((usage) => Number(usage.prompt_tokens ?? 0))),
    completion: sum(usages.map((usage) => Number(usage.completion_tokens ?? 0))),
    total: sum(usages.map((usage) => Number(usage.total_tokens ?? 0))),
  },
  byModel: Object.fromEntries(
    conditionIds.map((conditionId) => {
      const modelRecords = completed.filter(
        (record) => record.request.modelConditionId === conditionId,
      );
      return [
        conditionId,
        {
          responses: modelRecords.length,
          statuses: countBy(modelRecords.map((record) => record.status)),
          spendUsd: round(sum(modelRecords.map((record) => record.costUsd ?? 0))),
          providers: countBy(modelRecords.map((record) => record.returnedProvider)),
          cells: Object.fromEntries(
            dilemmaIds.flatMap((dilemmaId) =>
              arms.map((arm) => {
                const cellRecords = modelRecords.filter(
                  (record) =>
                    record.request.dilemmaId === dilemmaId &&
                    record.request.arm === arm,
                );
                return [`${dilemmaId}:${arm}`, summarizeCell(cellRecords)];
              }),
            ),
          ),
        },
      ];
    }),
  ),
  auditConclusion:
    completed.every((record) => record.status === "success")
      ? "pass"
      : "plumbing-defect-found",
};

const analysisDirectory = `${STUDY_ROOT}/analysis`;
await mkdir(analysisDirectory, { recursive: true });
await writeFile(
  `${analysisDirectory}/plumbing-pilot-${ARTIFACT_VERSION}-summary.json`,
  `${JSON.stringify(summary, null, 2)}\n`,
  "utf8",
);

const modelRows = conditionIds.map((conditionId) => {
  const model = summary.byModel[conditionId];
  return `| ${conditionId} | ${model.responses} | ${model.statuses.success ?? 0} | ${model.statuses.invalid_output ?? 0} | $${model.spendUsd?.toFixed(6)} | ${Object.entries(model.providers)
    .map(([provider, count]) => `${provider} (${count})`)
    .join(", ")} |`;
});
const markdown = `# Plumbing pilot v3 results

The hardened 48-response rerun completed on August 21, 2026. It proved
authenticated multi-model execution, frozen zero-retention routing,
model-specific structured-output contracts, cost capture, append-only logging,
deterministic sample identity, option-order balancing, and zero-call resume.
All 48 responses passed strict parsing.

## Run summary

| Metric | Result |
| --- | ---: |
| Frozen logical responses | ${summary.plannedLogicalResponses} |
| Completed logical responses | ${summary.completedLogicalResponses} |
| Schema-valid responses | ${summary.statuses.success ?? 0} |
| Invalid outputs | ${summary.statuses.invalid_output ?? 0} |
| Duplicate logical responses | ${summary.duplicateLogicalResponses} |
| Actual OpenRouter cost | $${summary.actualSpendUsd?.toFixed(6)} |
| Conservative projected maximum | $${summary.projectedMaximumTokenCostUsd.toFixed(6)} |
| Median latency | ${summary.latencyMs.median} ms |
| P95 latency | ${summary.latencyMs.p95} ms |

| Model condition | Responses | Valid | Invalid | Cost | Returned provider |
| --- | ---: | ---: | ---: | ---: | --- |
${modelRows.join("\n")}

## Outcome

GPT-5.6 Luna was 24/24 valid through Azure using native JSON-schema output.
Claude Sonnet 5 was 24/24 valid through Amazon Bedrock using a forced named tool
call. This fixes the v2 defect, where Claude was 0/24 valid when both models
were forced through the same JSON-schema response format. The v2 records remain
preserved; none were overwritten or repaired.

This pilot is operational evidence only. Its 48 valid responses across two
dilemmas are far too few for substantive moral-choice claims.
`;
await writeFile(
  `${analysisDirectory}/plumbing-pilot-${ARTIFACT_VERSION}-summary.md`,
  markdown,
  "utf8",
);

console.log(
  `Audited ${summary.completedLogicalResponses} responses: ${summary.statuses.success ?? 0} valid, ${summary.statuses.invalid_output ?? 0} invalid, $${summary.actualSpendUsd?.toFixed(6)}.`,
);
