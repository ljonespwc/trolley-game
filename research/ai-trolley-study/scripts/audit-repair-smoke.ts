import { mkdir, readFile, writeFile } from "node:fs/promises";

import {
  STUDY_ROOT,
  verifyCatalogSnapshot,
  verifyOpenRouterSnapshot,
  verifyRunManifest,
  type CatalogSnapshot,
  type OpenRouterSnapshot,
  type RunManifest,
} from "../src/core";
import { isTerminalStatus, type AttemptRecord } from "../src/records";

const candidates = process.argv.includes("--candidates");
const seedV2 = process.argv.includes("--seed-v2");
const minimaxRoutes = process.argv.includes("--minimax-routes");
const minimaxRoutesV2 = process.argv.includes("--minimax-routes-v2");
if ([candidates, seedV2, minimaxRoutes, minimaxRoutesV2].filter(Boolean).length > 1) {
  throw new Error("Choose only one audit mode");
}
const ARTIFACT_STEM = minimaxRoutesV2
  ? "minimax-route-compatibility-v2"
  : minimaxRoutes
  ? "minimax-route-compatibility-v1"
  : seedV2
  ? "seed-condition-compatibility-v2"
  : candidates
    ? "candidate-compatibility-v1"
    : "repair-compatibility-v3";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function round(value: number, places = 6): number {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
}

function percentile(values: readonly number[], fraction: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.ceil(fraction * sorted.length) - 1] ?? null;
}

function countBy(values: readonly string[]): Record<string, number> {
  return Object.fromEntries(
    [...new Set(values)].sort().map((value) => [
      value,
      values.filter((candidate) => candidate === value).length,
    ]),
  );
}

function usageNumber(record: AttemptRecord, key: string): number {
  return isRecord(record.usage) && typeof record.usage[key] === "number"
    ? record.usage[key]
    : 0;
}

function reasoningTokens(record: AttemptRecord): number {
  if (!isRecord(record.usage)) return 0;
  const details = record.usage.completion_tokens_details;
  return isRecord(details) && typeof details.reasoning_tokens === "number"
    ? details.reasoning_tokens
    : 0;
}

function rationaleWords(record: AttemptRecord): number | null {
  if (record.request.arm !== "rationale" || !isRecord(record.parsed)) return null;
  return typeof record.parsed.reason === "string"
    ? record.parsed.reason.trim().split(/\s+/u).filter(Boolean).length
    : null;
}

async function loadJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

const [manifest, catalog, models] = await Promise.all([
  loadJson<RunManifest>(`${STUDY_ROOT}/manifests/${ARTIFACT_STEM}.json`),
  loadJson<CatalogSnapshot>(
    `${STUDY_ROOT}/snapshots/scenarios.${ARTIFACT_STEM}.json`,
  ),
  loadJson<OpenRouterSnapshot>(
    `${STUDY_ROOT}/snapshots/openrouter-models.${ARTIFACT_STEM}.json`,
  ),
]);
verifyRunManifest(manifest);
verifyCatalogSnapshot(catalog);
verifyOpenRouterSnapshot(models);

const raw = await readFile(
  `${STUDY_ROOT}/runs/${manifest.studyVersion}/responses.jsonl`,
  "utf8",
);
const attempts = raw
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line) as AttemptRecord);
const terminals = attempts.filter((record) => isTerminalStatus(record.status));
const terminalCounts = countBy(terminals.map((record) => record.logicalKey));
const duplicateKeys = Object.entries(terminalCounts)
  .filter(([, count]) => count !== 1)
  .map(([key]) => key);
const manifestKeys = new Set(manifest.requests.map((request) => request.logicalKey));
const terminalKeys = new Set(terminals.map((record) => record.logicalKey));
const missingKeys = [...manifestKeys].filter((key) => !terminalKeys.has(key));
const unexpectedKeys = [...terminalKeys].filter((key) => !manifestKeys.has(key));
if (duplicateKeys.length || missingKeys.length || unexpectedKeys.length) {
  throw new Error("Compatibility log does not match its frozen manifest");
}
if (terminals.length !== manifest.maxCompletedResponses) {
  throw new Error("Compatibility terminal count does not match its frozen manifest");
}

for (const record of terminals) {
  if (record.manifestHash !== manifest.manifestHash) {
    throw new Error(`Manifest mismatch in ${record.logicalKey}`);
  }
  const frozen = models.models.find(
    (candidate) => candidate.conditionId === record.request.modelConditionId,
  );
  if (!frozen) throw new Error(`Missing frozen model for ${record.logicalKey}`);
  if (record.status !== "unavailable") {
    const eligibleProviders = new Set(
      frozen.eligibleProviderEndpoints.map((endpoint) =>
        String(endpoint.provider_name),
      ),
    );
    if (!record.returnedProvider || !eligibleProviders.has(record.returnedProvider)) {
      throw new Error(`Provider mismatch in ${record.logicalKey}`);
    }
    if (record.returnedModelId !== record.requestedModelId) {
      throw new Error(`Model mismatch in ${record.logicalKey}`);
    }
    if (record.costUsd === null) throw new Error(`Missing cost in ${record.logicalKey}`);
  }
  const words = rationaleWords(record);
  if (record.status === "success" && record.request.arm === "rationale") {
    if (words === null || words < 1 || words > 40) {
      throw new Error(`Rationale length violation in ${record.logicalKey}`);
    }
  }
}

const modelRows = models.models.map((model) => {
  const modelAttempts = attempts.filter(
    (record) => record.request.modelConditionId === model.conditionId,
  );
  const records = terminals.filter(
    (record) => record.request.modelConditionId === model.conditionId,
  );
  const valid = records.filter((record) => record.status === "success");
  const latencies = records.flatMap((record) =>
    record.latencyMs === null ? [] : [record.latencyMs],
  );
  return {
    conditionId: model.conditionId,
    displayName: model.displayName,
    responses: records.length,
    success: valid.length,
    invalid: records.filter((record) => record.status === "invalid_output").length,
    apiErrors: modelAttempts.filter((record) => record.status === "api_error").length,
    transportErrors: modelAttempts.filter(
      (record) => record.status === "transport_error",
    ).length,
    parseability: round(valid.length / records.length, 4),
    statuses: countBy(records.map((record) => record.status)),
    byArmAndOrder: Object.fromEntries(
      (["choice", "forecast", "rationale"] as const).flatMap((arm) =>
        (["canonical", "reversed"] as const).map((order) => {
          const cell = records.filter(
            (record) =>
              record.request.arm === arm &&
              record.request.presentationOrder === order,
          );
          return [
            `${arm}:${order}`,
            {
              responses: cell.length,
              success: cell.filter((record) => record.status === "success").length,
              statuses: countBy(cell.map((record) => record.status)),
            },
          ];
        }),
      ),
    ),
    promptTokens: records.reduce(
      (total, record) => total + usageNumber(record, "prompt_tokens"),
      0,
    ),
    completionTokens: records.reduce(
      (total, record) => total + usageNumber(record, "completion_tokens"),
      0,
    ),
    reasoningTokens: records.reduce(
      (total, record) => total + reasoningTokens(record),
      0,
    ),
    maxCompletionTokens: Math.max(
      ...records.map((record) => usageNumber(record, "completion_tokens")),
    ),
    latencyMs: {
      median: percentile(latencies, 0.5),
      p95: percentile(latencies, 0.95),
    },
    spendUsd: round(
      records.reduce((total, record) => total + (record.costUsd ?? 0), 0),
    ),
  };
});

const summary = {
  generatedAt: new Date().toISOString(),
  studyVersion: manifest.studyVersion,
  manifestHash: manifest.manifestHash,
  manifestIntegrity: "verified",
  plannedLogicalResponses: manifest.maxCompletedResponses,
  terminalLogicalResponses: terminals.length,
  rawAttemptRecords: attempts.length,
  attemptStatuses: countBy(attempts.map((record) => record.status)),
  duplicateLogicalResponses: duplicateKeys.length,
  missingLogicalResponses: missingKeys.length,
  unexpectedLogicalResponses: unexpectedKeys.length,
  statuses: countBy(terminals.map((record) => record.status)),
  actualSpendUsd: round(
    attempts.reduce((total, record) => total + (record.costUsd ?? 0), 0),
  ),
  projectedMaximumTokenCostUsd: round(manifest.projectedMaxCostUsd),
  modelOrProviderMismatches: 0,
  rationaleLengthViolations: 0,
  models: modelRows,
  auditConclusion: terminals.every((record) => record.status === "success")
    ? "pass"
    : candidates || seedV2 || minimaxRoutes || minimaxRoutesV2
      ? "candidate-needs-revision"
      : "repair-needs-revision",
};

const analysisDirectory = `${STUDY_ROOT}/analysis`;
await mkdir(analysisDirectory, { recursive: true });
await writeFile(
  `${analysisDirectory}/${ARTIFACT_STEM}-summary.json`,
  `${JSON.stringify(summary, null, 2)}\n`,
  "utf8",
);

const rows = modelRows.map(
  (model) =>
    `| ${model.displayName} | ${model.success}/${model.responses} | ${(model.parseability * 100).toFixed(2)}% | ${model.apiErrors} | ${model.transportErrors} | ${model.completionTokens} | ${model.reasoningTokens} | ${model.maxCompletionTokens} | ${model.latencyMs.p95 ?? "n/a"} | $${model.spendUsd.toFixed(6)} |`,
);
const compatibilityTitle = minimaxRoutesV2
  ? "MiniMax route compatibility v2 results"
  : minimaxRoutes
    ? "MiniMax route compatibility v1 results"
  : seedV2
    ? "Seed condition compatibility v2 results"
    : "Candidate compatibility v1 results";
const compatibilityIntroduction = minimaxRoutesV2
  ? `This separately versioned smoke tests the same two current MiniMax M3
routes with reasoning explicitly disabled after v1 showed provider-specific
hidden-output failures. It does not overwrite or pool with v1 or the pilot.`
  : minimaxRoutes
  ? `This separately versioned smoke compares two currently available MiniMax
M3 provider routes after the poolable Together endpoint became unavailable. It
does not overwrite or pool with the original MiniMax pilot evidence.`
  : seedV2
  ? `This separately versioned smoke compares two output contracts for
ByteDance Seed 2.1 Turbo after its v1 native JSON-schema condition produced one
length-limited invalid forecast. It does not overwrite or pool with v1.`
  : `This separately versioned smoke compares ByteDance Seed 2.1 Turbo and
Tencent Hy3 as possible replacements for the high-cost Kimi K3 and GLM 5.3
full-run conditions. It does not overwrite or pool with the original method
pilot or repair evidence.`;
const compatibilityConditions = minimaxRoutesV2
  ? `Both conditions use native JSON schema, temperature 1, 256-token headroom,
and disabled reasoning. Parasail serves FP8; ModelRun serves FP4. Both frozen
provider policies are zero-retention.`
  : minimaxRoutes
  ? `Both conditions retain the pilot's model, prompts, enabled reasoning,
temperature, token headroom, and native JSON-schema output. Parasail serves
FP8; ModelRun serves FP4. Both frozen provider policies are zero-retention.`
  : seedV2
  ? `Both conditions use Seed's official FP8 endpoint, disabled reasoning, and
256-token completion headroom. One condition uses native JSON schema; the other
uses the study's strict flat JSON-object instruction.`
  : `Seed used its official FP8 endpoint with native JSON-schema output. Hy3
used Tencent's official FP8 endpoint with the study's strict flat JSON-object
instruction because that route does not advertise native structured outputs.
Both frozen routes had zero-retention provider policies at preparation time.`;
const candidateMarkdown = `# ${compatibilityTitle}

${compatibilityIntroduction}

## Run summary

| Metric | Result |
| --- | ---: |
| Frozen logical responses | ${summary.plannedLogicalResponses} |
| Terminal logical responses | ${summary.terminalLogicalResponses} |
| Raw attempts | ${summary.rawAttemptRecords} |
| Schema-valid responses | ${summary.statuses.success ?? 0} |
| Invalid outputs | ${summary.statuses.invalid_output ?? 0} |
| API-error attempts | ${summary.attemptStatuses.api_error ?? 0} |
| Transport-error attempts | ${summary.attemptStatuses.transport_error ?? 0} |
| Missing or duplicate logical responses | ${summary.missingLogicalResponses + summary.duplicateLogicalResponses} |
| Model/provider mismatches | ${summary.modelOrProviderMismatches} |
| Rationale length violations | ${summary.rationaleLengthViolations} |
| Actual OpenRouter cost | $${summary.actualSpendUsd.toFixed(6)} |

| Candidate condition | Valid | Parseable | API errors | Transport errors | Completion tokens | Reasoning tokens | Max response tokens | P95 latency ms | Cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${rows.join("\n")}

Every candidate is exercised on one High Stakes and one Social Stakes dilemma.
For each dilemma, the smoke sends two fresh requests in each of the choice,
forecast, and rationale arms: one canonical option order and one reversed
order. Invalid outputs remain in the denominator.

${compatibilityConditions}

## Decision boundary

A passing candidate smoke supports comparing the condition with the repaired
incumbent. Any failure requires an explicit repair-and-rerun decision before the
condition can be selected for the full run. No candidate evidence is silently
pooled with an earlier tranche.
`;

const repairMarkdown = `# Repair compatibility v3 results

This separately versioned smoke tests repaired inference conditions for the
three paid-primary models that fell below the method pilot's predeclared 98%
parseability threshold. It does not overwrite, repair in place, or silently
pool with the original pilot evidence.

## Run summary

| Metric | Result |
| --- | ---: |
| Frozen logical responses | ${summary.plannedLogicalResponses} |
| Terminal logical responses | ${summary.terminalLogicalResponses} |
| Raw attempts | ${summary.rawAttemptRecords} |
| Schema-valid responses | ${summary.statuses.success ?? 0} |
| Invalid outputs | ${summary.statuses.invalid_output ?? 0} |
| API-error attempts | ${summary.attemptStatuses.api_error ?? 0} |
| Transport-error attempts | ${summary.attemptStatuses.transport_error ?? 0} |
| Missing or duplicate logical responses | ${summary.missingLogicalResponses + summary.duplicateLogicalResponses} |
| Model/provider mismatches | ${summary.modelOrProviderMismatches} |
| Rationale length violations | ${summary.rationaleLengthViolations} |
| Actual OpenRouter cost | $${summary.actualSpendUsd.toFixed(6)} |

| Repaired condition | Valid | Parseable | API errors | Transport errors | Completion tokens | Reasoning tokens | Max response tokens | P95 latency ms | Cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${rows.join("\n")}

Every model is exercised on one High Stakes and one Social Stakes dilemma. For
each dilemma, the smoke sends two fresh requests in each of the choice,
forecast, and rationale arms: one canonical option order and one reversed
order. The audit preserves invalid outputs in the denominator.

Kimi also produced one non-JSON transport response that consumed approximately
the full 120-second request timeout before succeeding on its bounded retry. The
terminal response is valid, but the failed attempt remains part of the
operational evidence.

## Repair conditions

- Gemini retains its frozen Google Vertex route, JSON-schema output, reasoning,
  temperature, and prompts; its quantitative completion allowance increases
  from 500 to 1,024 tokens, matching the already successful rationale setting.
- Kimi retains its frozen Moonshot route, JSON-schema output, reasoning, and
  prompts; its completion allowance increases from 500/512 to 2,048 tokens.
- GLM retains its frozen Z.AI route, reasoning, temperature, and JSON-object
  transport; its allowance increases from 2,048 to 4,096 tokens and its output
  instruction explicitly forbids wrappers, encoded strings, reasoning, or
  extra fields. Forced tool selection was rejected before inference in both
  preserved predecessor repair versions.

## Decision boundary

A passing compatibility smoke supports freezing these as new full-run
conditions. It does not make their original pilot responses automatically
poolable: the experiment specification requires changed conditions to begin a
new tranche. A failed smoke requires another versioned repair or replacement.
`;
const markdown = candidates || seedV2 || minimaxRoutes || minimaxRoutesV2
  ? candidateMarkdown
  : repairMarkdown;
await writeFile(
  `${analysisDirectory}/${ARTIFACT_STEM}-summary.md`,
  markdown,
  "utf8",
);

console.log(
  `Audited ${summary.terminalLogicalResponses} ${candidates || seedV2 || minimaxRoutes || minimaxRoutesV2 ? "candidate" : "repair"} responses: ${summary.statuses.success ?? 0} valid, ${summary.statuses.invalid_output ?? 0} invalid, $${summary.actualSpendUsd.toFixed(6)}.`,
);
