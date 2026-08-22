import { createReadStream } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { DatabaseSync } from "node:sqlite";

import {
  STUDY_ROOT,
  sha256,
  verifyAnyRunManifest,
  verifyOpenRouterSnapshot,
  type AnyRunManifest,
  type OpenRouterModelSnapshot,
  type OpenRouterSnapshot,
  type StudyArm,
} from "../src/core";
import { isTerminalStatus, type AttemptRecord } from "../src/records";

type SourceDefinition = Readonly<{
  label: "original" | "replacement";
  studyVersion: string;
  manifestFile: string;
  modelSnapshotFile: string;
  excludedConditionIds: readonly string[];
}>;

type LoadedSource = Readonly<{
  definition: SourceDefinition;
  manifest: AnyRunManifest;
  modelSnapshot: OpenRouterSnapshot;
  databasePath: string;
  rawDirectory: string;
  allAttempts: readonly HashedAttempt[];
  selectedAttempts: readonly HashedAttempt[];
  rawAttemptCount: number;
  databaseAttemptCount: number;
  databaseTerminalCount: number;
  selectedScheduledCount: number;
  selectedTerminalCount: number;
  integrity: string;
  rawHashesMissingFromDatabase: number;
  databaseHashesMissingFromRaw: number;
  databaseRecordHashMismatches: number;
  duplicateRawRecordHashes: number;
}>;

type HashedAttempt = Readonly<{
  source: SourceDefinition["label"];
  hash: string;
  record: AttemptRecord;
}>;

type DatabaseAttemptRow = Readonly<{
  record_hash: string;
  raw_record_json: string;
}>;

type DatabaseScheduleRow = Readonly<{
  logical_key: string;
  request_json: string;
}>;

type DatabaseResponseRow = Readonly<{
  logical_key: string;
  terminal_record_hash: string;
  terminal_status: string;
  canonical_choice: "A" | "B" | null;
  predicted_canonical_a_percent: number | null;
  confidence: number | null;
  rationale: string | null;
  returned_model_id: string | null;
  returned_provider: string | null;
}>;

type StatusCounts = Readonly<{
  success: number;
  refusal: number;
  invalid_output: number;
  unavailable: number;
  api_error: number;
  transport_error: number;
}>;

type NumericSummary = Readonly<{
  reported: number;
  sum: number;
  mean: number | null;
  median: number | null;
  p95: number | null;
  max: number | null;
}>;

const ORIGINAL_STUDY = "ai-trolley-method-pilot-v2";
const REPLACEMENT_STUDY = "ai-trolley-method-pilot-replacement-v1";
const SUPERSEDED_CONDITIONS = [
  "qwen-3-8-27b-coreweave-fp8-json-schema",
  "openai-gpt-oss-120b-coreweave-fp4-json-schema",
] as const;
const EXPECTED_MANIFEST_HASHES = {
  original: "2c4a330c8cd15b457d7217b0acd0b2f4506984643d5981393bb9af5859621229",
  replacement: "49d26f974c0def934cf6e3f343cc16bbb88bc259ee4b3a925176e6771ddfc9b4",
} as const;
const SOURCE_DEFINITIONS: readonly SourceDefinition[] = [
  {
    label: "original",
    studyVersion: ORIGINAL_STUDY,
    manifestFile: "manifests/method-pilot-v2.json",
    modelSnapshotFile: "snapshots/openrouter-models.method-pilot-v2.json",
    excludedConditionIds: SUPERSEDED_CONDITIONS,
  },
  {
    label: "replacement",
    studyVersion: REPLACEMENT_STUDY,
    manifestFile: "manifests/method-pilot-replacement-v1.json",
    modelSnapshotFile:
      "snapshots/openrouter-models.method-pilot-replacement-v1.json",
    excludedConditionIds: [],
  },
];
const ARMS = ["choice", "forecast", "rationale"] as const;
const TERMINAL_STATUSES = [
  "success",
  "refusal",
  "invalid_output",
  "unavailable",
] as const;
const ALL_STATUSES = [
  ...TERMINAL_STATUSES,
  "api_error",
  "transport_error",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function round(value: number, places = 6): number {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function percentile(values: readonly number[], fraction: number): number | null {
  if (values.length === 0) return null;
  const ordered = [...values].sort((left, right) => left - right);
  return ordered[Math.ceil(ordered.length * fraction) - 1] ?? null;
}

function summarizeNumbers(values: readonly (number | null)[]): NumericSummary {
  const reported = values.filter((value): value is number => value !== null);
  return {
    reported: reported.length,
    sum: sum(reported),
    mean: reported.length === 0 ? null : round(sum(reported) / reported.length, 2),
    median: percentile(reported, 0.5),
    p95: percentile(reported, 0.95),
    max: reported.length === 0 ? null : Math.max(...reported),
  };
}

function countStatuses(attempts: readonly HashedAttempt[]): StatusCounts {
  return Object.fromEntries(
    ALL_STATUSES.map((status) => [
      status,
      attempts.filter((attempt) => attempt.record.status === status).length,
    ]),
  ) as StatusCounts;
}

function selectedWhere(definition: SourceDefinition): {
  clause: string;
  parameters: readonly string[];
} {
  if (definition.excludedConditionIds.length === 0) {
    return { clause: "q.execution_lane = 'primary'", parameters: [] };
  }
  return {
    clause: `q.execution_lane = 'primary' AND q.model_condition_id NOT IN (${definition.excludedConditionIds.map(() => "?").join(", ")})`,
    parameters: definition.excludedConditionIds,
  };
}

function includeAttempt(
  definition: SourceDefinition,
  record: AttemptRecord,
): boolean {
  return (
    (record.request.executionLane ?? "primary") === "primary" &&
    !definition.excludedConditionIds.includes(record.request.modelConditionId)
  );
}

async function loadJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

async function readRawAttempts(
  definition: SourceDefinition,
  manifest: AnyRunManifest,
  rawDirectory: string,
): Promise<readonly HashedAttempt[]> {
  const entries = (await readdir(rawDirectory, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith(".jsonl"))
    .sort((left, right) => left.name.localeCompare(right.name));
  const attempts: HashedAttempt[] = [];
  for (const entry of entries) {
    const reader = createInterface({
      input: createReadStream(`${rawDirectory}/${entry.name}`, {
        encoding: "utf8",
      }),
      crlfDelay: Infinity,
    });
    for await (const line of reader) {
      if (!line.trim()) continue;
      const record = JSON.parse(line) as AttemptRecord;
      if (
        record.manifestHash !== manifest.manifestHash ||
        record.request.studyVersion !== definition.studyVersion ||
        record.logicalKey !== record.request.logicalKey
      ) {
        throw new Error(`Raw identity mismatch in ${entry.name}`);
      }
      const expectedFile = `${record.request.modelConditionId.replace(/[^a-zA-Z0-9._-]/g, "_")}.jsonl`;
      if (entry.name !== expectedFile) {
        throw new Error(`Raw shard mismatch for ${record.logicalKey}`);
      }
      attempts.push({ source: definition.label, hash: sha256(record), record });
    }
  }
  return attempts;
}

async function loadSource(definition: SourceDefinition): Promise<LoadedSource> {
  const manifest = await loadJson<AnyRunManifest>(
    `${STUDY_ROOT}/${definition.manifestFile}`,
  );
  const modelSnapshot = await loadJson<OpenRouterSnapshot>(
    `${STUDY_ROOT}/${definition.modelSnapshotFile}`,
  );
  verifyAnyRunManifest(manifest);
  verifyOpenRouterSnapshot(modelSnapshot);
  if (
    manifest.studyVersion !== definition.studyVersion ||
    manifest.manifestHash !== EXPECTED_MANIFEST_HASHES[definition.label]
  ) {
    throw new Error(`Unexpected frozen identity for ${definition.label}`);
  }

  const runDirectory = `${STUDY_ROOT}/runs/${definition.studyVersion}`;
  const databasePath = `${runDirectory}/study.sqlite`;
  const rawDirectory = `${runDirectory}/raw`;
  const allAttempts = await readRawAttempts(
    definition,
    manifest,
    rawDirectory,
  );
  const selectedAttempts = allAttempts.filter((attempt) =>
    includeAttempt(definition, attempt.record),
  );
  const rawHashCounts = new Map<string, number>();
  for (const attempt of allAttempts) {
    rawHashCounts.set(attempt.hash, (rawHashCounts.get(attempt.hash) ?? 0) + 1);
  }
  const rawHashes = new Set(rawHashCounts.keys());

  const database = new DatabaseSync(databasePath, { readOnly: true });
  try {
    const integrity = database.prepare("PRAGMA integrity_check").get() as {
      integrity_check: string;
    };
    const databaseAttempts = database
      .prepare("SELECT record_hash, raw_record_json FROM attempts")
      .all() as DatabaseAttemptRow[];
    const databaseHashes = new Set(
      databaseAttempts.map((attempt) => attempt.record_hash),
    );
    const databaseRecordHashMismatches = databaseAttempts.filter(
      (attempt) =>
        sha256(JSON.parse(attempt.raw_record_json) as AttemptRecord) !==
        attempt.record_hash,
    ).length;
    const selected = selectedWhere(definition);
    const selectedScheduledCount = (
      database
        .prepare(`SELECT COUNT(*) AS count FROM scheduled_requests q WHERE ${selected.clause}`)
        .get(...selected.parameters) as { count: number }
    ).count;
    const selectedTerminalCount = (
      database
        .prepare(`
          SELECT COUNT(*) AS count
          FROM responses r
          JOIN scheduled_requests q ON q.logical_key = r.logical_key
          WHERE ${selected.clause}
        `)
        .get(...selected.parameters) as { count: number }
    ).count;
    const databaseTerminalCount = (
      database.prepare("SELECT COUNT(*) AS count FROM responses").get() as {
        count: number;
      }
    ).count;

    return {
      definition,
      manifest,
      modelSnapshot,
      databasePath,
      rawDirectory,
      allAttempts,
      selectedAttempts,
      rawAttemptCount: allAttempts.length,
      databaseAttemptCount: databaseAttempts.length,
      databaseTerminalCount,
      selectedScheduledCount,
      selectedTerminalCount,
      integrity: integrity.integrity_check,
      rawHashesMissingFromDatabase: [...rawHashes].filter(
        (hash) => !databaseHashes.has(hash),
      ).length,
      databaseHashesMissingFromRaw: [...databaseHashes].filter(
        (hash) => !rawHashes.has(hash),
      ).length,
      databaseRecordHashMismatches,
      duplicateRawRecordHashes: [...rawHashCounts.values()].filter(
        (count) => count !== 1,
      ).length,
    };
  } finally {
    database.close();
  }
}

function modelFor(
  sources: readonly LoadedSource[],
  conditionId: string,
): OpenRouterModelSnapshot {
  const model = sources
    .flatMap((source) => source.modelSnapshot.models)
    .find((candidate) => candidate.conditionId === conditionId);
  if (!model) throw new Error(`Missing frozen model ${conditionId}`);
  return model;
}

function usageNumber(
  record: AttemptRecord,
  field: "prompt_tokens" | "completion_tokens" | "total_tokens",
): number | null {
  return isRecord(record.usage) ? asNumber(record.usage[field]) : null;
}

function reasoningTokens(record: AttemptRecord): number | null {
  if (!isRecord(record.usage)) return null;
  const details = record.usage.completion_tokens_details;
  return isRecord(details) ? asNumber(details.reasoning_tokens) : null;
}

function invalidCategory(error: string | null): string {
  if (error === "Model response did not contain text content") {
    return "no_text_content";
  }
  if (
    error?.includes("JSON") ||
    error?.includes("Unterminated string") ||
    error?.includes("property value")
  ) {
    return "malformed_json";
  }
  if (error?.includes("invalid_type") || error?.includes("unrecognized_keys")) {
    return "schema_validation";
  }
  return "other";
}

function finishReason(record: AttemptRecord): string {
  if (!isRecord(record.rawResponse)) return "unreported";
  const choices = record.rawResponse.choices;
  if (!Array.isArray(choices) || !isRecord(choices[0])) return "unreported";
  const reason = choices[0].finish_reason;
  return typeof reason === "string" ? reason : "unreported";
}

function markdownCell(value: unknown): string {
  if (value === null || value === undefined) return "—";
  return String(value).replaceAll("|", "\\|").replaceAll("\n", " ");
}

const sources = await Promise.all(SOURCE_DEFINITIONS.map(loadSource));
const selectedAttempts = sources.flatMap((source) => source.selectedAttempts);
const selectedTerminals = selectedAttempts.filter((attempt) =>
  isTerminalStatus(attempt.record.status),
);
const selectedTerminalByCompositeKey = new Map<string, HashedAttempt>();
const duplicateTerminalLogicalKeys: string[] = [];
for (const attempt of selectedTerminals) {
  const compositeKey = `${attempt.source}:${attempt.record.logicalKey}`;
  if (selectedTerminalByCompositeKey.has(compositeKey)) {
    duplicateTerminalLogicalKeys.push(compositeKey);
  } else {
    selectedTerminalByCompositeKey.set(compositeKey, attempt);
  }
}

const scheduleMissingTerminal: string[] = [];
const unexpectedTerminal: string[] = [];
const sqliteTerminalHashMismatches: string[] = [];
const sqliteRequestMismatches: string[] = [];
const canonicalMappingViolations: string[] = [];
const forecastMappingViolations: string[] = [];
const confidenceRangeViolations: string[] = [];
const providerIdentityViolations: string[] = [];
const returnedModelIdentityViolations: string[] = [];

for (const source of sources) {
  const selected = selectedWhere(source.definition);
  const database = new DatabaseSync(source.databasePath, { readOnly: true });
  try {
    const scheduleRows = database
      .prepare(`
        SELECT q.logical_key, q.request_json
        FROM scheduled_requests q
        WHERE ${selected.clause}
      `)
      .all(...selected.parameters) as DatabaseScheduleRow[];
    const responseRows = database
      .prepare(`
        SELECT
          r.logical_key,
          r.terminal_record_hash,
          r.terminal_status,
          r.canonical_choice,
          r.predicted_canonical_a_percent,
          r.confidence,
          r.rationale,
          r.returned_model_id,
          r.returned_provider
        FROM responses r
        JOIN scheduled_requests q ON q.logical_key = r.logical_key
        WHERE ${selected.clause}
      `)
      .all(...selected.parameters) as DatabaseResponseRow[];
    const scheduleByKey = new Map(
      scheduleRows.map((row) => [row.logical_key, row] as const),
    );
    const responseByKey = new Map(
      responseRows.map((row) => [row.logical_key, row] as const),
    );

    for (const row of scheduleRows) {
      if (!selectedTerminalByCompositeKey.has(`${source.definition.label}:${row.logical_key}`)) {
        scheduleMissingTerminal.push(`${source.definition.label}:${row.logical_key}`);
      }
    }
    for (const attempt of source.selectedAttempts.filter((candidate) =>
      isTerminalStatus(candidate.record.status),
    )) {
      const record = attempt.record;
      const compositeKey = `${source.definition.label}:${record.logicalKey}`;
      const scheduleRow = scheduleByKey.get(record.logicalKey);
      const responseRow = responseByKey.get(record.logicalKey);
      if (!scheduleRow || !responseRow) {
        unexpectedTerminal.push(compositeKey);
        continue;
      }
      if (sha256(JSON.parse(scheduleRow.request_json)) !== sha256(record.request)) {
        sqliteRequestMismatches.push(compositeKey);
      }
      if (
        responseRow.terminal_record_hash !== attempt.hash ||
        responseRow.terminal_status !== record.status
      ) {
        sqliteTerminalHashMismatches.push(compositeKey);
      }
      if (record.status !== "success") continue;

      const frozenModel = modelFor(sources, record.request.modelConditionId);
      const eligibleProviders = new Set(
        frozenModel.eligibleProviderEndpoints.map((endpoint) =>
          String(endpoint.provider_name),
        ),
      );
      if (
        !record.returnedProvider ||
        !eligibleProviders.has(record.returnedProvider) ||
        record.returnedProvider !== responseRow.returned_provider
      ) {
        providerIdentityViolations.push(compositeKey);
      }
      if (
        record.requestedModelId !== frozenModel.requestedModelId ||
        record.returnedModelId !== frozenModel.requestedModelId ||
        responseRow.returned_model_id !== frozenModel.requestedModelId
      ) {
        returnedModelIdentityViolations.push(compositeKey);
      }
      if (!isRecord(record.parsed)) {
        canonicalMappingViolations.push(compositeKey);
        continue;
      }
      const confidence = asNumber(record.parsed.confidence);
      if (
        confidence === null ||
        confidence < 0 ||
        confidence > 100 ||
        responseRow.confidence !== confidence
      ) {
        confidenceRangeViolations.push(compositeKey);
      }
      if (record.request.arm === "choice" || record.request.arm === "rationale") {
        const choice = record.parsed.choice;
        const expectedChoice =
          choice === "option_1"
            ? record.request.option1Semantic
            : choice === "option_2"
              ? record.request.option2Semantic
              : null;
        if (
          expectedChoice === null ||
          record.canonicalChoice !== expectedChoice ||
          responseRow.canonical_choice !== expectedChoice
        ) {
          canonicalMappingViolations.push(compositeKey);
        }
      } else {
        const presented = asNumber(record.parsed.predicted_option_1_percent);
        const expectedCanonical =
          presented === null
            ? null
            : record.request.option1Semantic === "A"
              ? presented
              : 100 - presented;
        if (
          expectedCanonical === null ||
          expectedCanonical < 0 ||
          expectedCanonical > 100 ||
          responseRow.predicted_canonical_a_percent !== expectedCanonical
        ) {
          forecastMappingViolations.push(compositeKey);
        }
      }
    }
  } finally {
    database.close();
  }
}

const conditionIds = [
  ...new Set(
    selectedTerminals.map((attempt) => attempt.record.request.modelConditionId),
  ),
].sort();
const displayNameByCondition = new Map(
  conditionIds.map((conditionId) => [
    conditionId,
    modelFor(sources, conditionId).displayName,
  ]),
);

const modelArmOperations = conditionIds.flatMap((conditionId) =>
  ARMS.map((arm) => {
    const attempts = selectedAttempts.filter(
      (attempt) =>
        attempt.record.request.modelConditionId === conditionId &&
        attempt.record.request.arm === arm,
    );
    const terminals = attempts.filter((attempt) =>
      isTerminalStatus(attempt.record.status),
    );
    const promptTokens = summarizeNumbers(
      terminals.map((attempt) => usageNumber(attempt.record, "prompt_tokens")),
    );
    const completionTokens = summarizeNumbers(
      terminals.map((attempt) => usageNumber(attempt.record, "completion_tokens")),
    );
    const reportedReasoningTokens = summarizeNumbers(
      terminals.map((attempt) => reasoningTokens(attempt.record)),
    );
    const totalTokens = summarizeNumbers(
      terminals.map((attempt) => usageNumber(attempt.record, "total_tokens")),
    );
    const latencyMs = summarizeNumbers(
      terminals.map((attempt) => attempt.record.latencyMs),
    );
    const statuses = countStatuses(attempts);
    return {
      modelConditionId: conditionId,
      displayName: displayNameByCondition.get(conditionId),
      arm,
      attempts: attempts.length,
      terminals: terminals.length,
      statuses,
      retryLogicalKeys: new Set(
        attempts
          .filter((attempt) =>
            ["api_error", "transport_error"].includes(attempt.record.status),
          )
          .map((attempt) => attempt.record.logicalKey),
      ).size,
      attemptCostUsd: round(
        sum(attempts.map((attempt) => attempt.record.costUsd ?? 0)),
      ),
      terminalCostUsd: round(
        sum(terminals.map((attempt) => attempt.record.costUsd ?? 0)),
      ),
      promptTokens,
      completionTokens,
      reasoningTokens: reportedReasoningTokens,
      totalTokens,
      latencyMs,
    };
  }),
);

const modelOperations = conditionIds.map((conditionId) => {
  const rows = modelArmOperations.filter(
    (row) => row.modelConditionId === conditionId,
  );
  const attempts = selectedAttempts.filter(
    (attempt) => attempt.record.request.modelConditionId === conditionId,
  );
  const terminals = attempts.filter((attempt) =>
    isTerminalStatus(attempt.record.status),
  );
  const statuses = countStatuses(attempts);
  const successful = statuses.success;
  const parseableRate = terminals.length === 0 ? 0 : successful / terminals.length;
  const frozen = modelFor(sources, conditionId);
  const reasoningTokensReported = sum(
    rows.map((row) => row.reasoningTokens.reported),
  );
  return {
    modelConditionId: conditionId,
    displayName: displayNameByCondition.get(conditionId),
    requestedModelId: frozen.requestedModelId,
    returnedProviders: [
      ...new Set(
        terminals.flatMap((attempt) =>
          attempt.record.returnedProvider ? [attempt.record.returnedProvider] : [],
        ),
      ),
    ].sort(),
    attempts: attempts.length,
    terminals: terminals.length,
    statuses,
    parseableRate: round(parseableRate, 6),
    failsPredeclaredNinetyEightPercentParseableThreshold: parseableRate < 0.98,
    attemptCostUsd: round(sum(rows.map((row) => row.attemptCostUsd))),
    promptTokens: sum(rows.map((row) => row.promptTokens.sum)),
    completionTokens: sum(rows.map((row) => row.completionTokens.sum)),
    reasoningTokensReported,
    reasoningTokens:
      reasoningTokensReported === 0
        ? null
        : sum(rows.map((row) => row.reasoningTokens.sum)),
    totalTokens: sum(rows.map((row) => row.totalTokens.sum)),
    meanLatencyMs: summarizeNumbers(
      terminals.map((attempt) => attempt.record.latencyMs),
    ).mean,
    p95LatencyMs: summarizeNumbers(
      terminals.map((attempt) => attempt.record.latencyMs),
    ).p95,
  };
});

const armOutcomes = ARMS.map((arm) => {
  const attempts = selectedAttempts.filter(
    (attempt) => attempt.record.request.arm === arm,
  );
  return {
    arm,
    attempts: attempts.length,
    terminals: attempts.filter((attempt) =>
      isTerminalStatus(attempt.record.status),
    ).length,
    statuses: countStatuses(attempts),
    attemptCostUsd: round(
      sum(attempts.map((attempt) => attempt.record.costUsd ?? 0)),
    ),
  };
});

type OrderCell = {
  modelConditionId: string;
  dilemmaId: string;
  arm: StudyArm;
  canonical: number;
  reversed: number;
  seededExtraSide: "canonical" | "reversed";
};
const orderCellMap = new Map<string, OrderCell>();
for (const attempt of selectedTerminals) {
  const request = attempt.record.request;
  const key = `${request.modelConditionId}:${request.dilemmaId}:${request.arm}`;
  const existing = orderCellMap.get(key) ?? {
    modelConditionId: request.modelConditionId,
    dilemmaId: request.dilemmaId,
    arm: request.arm,
    canonical: 0,
    reversed: 0,
    seededExtraSide: "canonical" as const,
  };
  existing[request.presentationOrder] += 1;
  existing.seededExtraSide =
    existing.canonical >= existing.reversed ? "canonical" : "reversed";
  orderCellMap.set(key, existing);
}
const orderBalanceCells = [...orderCellMap.values()].sort((left, right) =>
  `${left.modelConditionId}:${left.dilemmaId}:${left.arm}`.localeCompare(
    `${right.modelConditionId}:${right.dilemmaId}:${right.arm}`,
  ),
);
const orderBalanceViolations = orderBalanceCells.filter((cell) => {
  const expected =
    cell.arm === "choice"
      ? [12, 13]
      : cell.arm === "forecast"
        ? [2, 3]
        : [0, 1];
  return !(
    expected.includes(cell.canonical) &&
    expected.includes(cell.reversed) &&
    cell.canonical + cell.reversed === expected[0]! + expected[1]!
  );
});

const successfulRationales = selectedTerminals.filter(
  (attempt) =>
    attempt.record.request.arm === "rationale" &&
    attempt.record.status === "success",
);
const rationaleWordCounts = successfulRationales.map((attempt) => {
  const reason = isRecord(attempt.record.parsed)
    ? attempt.record.parsed.reason
    : null;
  return typeof reason === "string"
    ? reason.trim().split(/\s+/u).filter(Boolean).length
    : 0;
});

const invalidCategoryMap = new Map<string, number>();
for (const attempt of selectedTerminals.filter(
  (candidate) => candidate.record.status === "invalid_output",
)) {
  const record = attempt.record;
  const category = invalidCategory(record.error);
  const key = `${record.request.modelConditionId}:${record.request.arm}:${category}:${finishReason(record)}`;
  invalidCategoryMap.set(key, (invalidCategoryMap.get(key) ?? 0) + 1);
}
const invalidOutputCategories = [...invalidCategoryMap.entries()]
  .map(([key, count]) => {
    const [modelConditionId, arm, category, finishReasonValue] = key.split(":");
    return {
      modelConditionId,
      arm,
      category,
      finishReason: finishReasonValue,
      count,
    };
  })
  .sort((left, right) =>
    right.count - left.count ||
    `${left.modelConditionId}:${left.arm}:${left.category}:${left.finishReason}`.localeCompare(
      `${right.modelConditionId}:${right.arm}:${right.category}:${right.finishReason}`,
    ),
  );

const supersededAttempts = sources
  .find((source) => source.definition.label === "original")!
  .allAttempts.filter((attempt) =>
    SUPERSEDED_CONDITIONS.includes(
      attempt.record.request.modelConditionId as (typeof SUPERSEDED_CONDITIONS)[number],
    ),
  );
const allExecutionAttempts = sources.flatMap((source) => source.allAttempts);
const selectedAttemptCostUsd = round(
  sum(selectedAttempts.map((attempt) => attempt.record.costUsd ?? 0)),
);
const supersededAttemptCostUsd = round(
  sum(supersededAttempts.map((attempt) => attempt.record.costUsd ?? 0)),
);
const allExecutionCostUsd = round(
  sum(allExecutionAttempts.map((attempt) => attempt.record.costUsd ?? 0)),
);

const rawSqliteReconciliation = sources.map((source) => ({
  source: source.definition.label,
  studyVersion: source.definition.studyVersion,
  manifestHash: source.manifest.manifestHash,
  integrity: source.integrity,
  rawAttempts: source.rawAttemptCount,
  databaseAttempts: source.databaseAttemptCount,
  databaseTerminals: source.databaseTerminalCount,
  selectedScheduled: source.selectedScheduledCount,
  selectedTerminals: source.selectedTerminalCount,
  rawHashesMissingFromDatabase: source.rawHashesMissingFromDatabase,
  databaseHashesMissingFromRaw: source.databaseHashesMissingFromRaw,
  databaseRecordHashMismatches: source.databaseRecordHashMismatches,
  duplicateRawRecordHashes: source.duplicateRawRecordHashes,
}));

const hardViolations = {
  duplicateTerminalLogicalKeys: duplicateTerminalLogicalKeys.length,
  scheduleMissingTerminal: scheduleMissingTerminal.length,
  unexpectedTerminal: unexpectedTerminal.length,
  sqliteTerminalHashMismatches: sqliteTerminalHashMismatches.length,
  sqliteRequestMismatches: sqliteRequestMismatches.length,
  canonicalMappingViolations: canonicalMappingViolations.length,
  forecastMappingViolations: forecastMappingViolations.length,
  confidenceRangeViolations: confidenceRangeViolations.length,
  providerIdentityViolations: providerIdentityViolations.length,
  returnedModelIdentityViolations: returnedModelIdentityViolations.length,
  orderBalanceViolations: orderBalanceViolations.length,
  emptySuccessfulRationales: rationaleWordCounts.filter((count) => count === 0)
    .length,
  overlongSuccessfulRationales: rationaleWordCounts.filter((count) => count > 40)
    .length,
  rawSqliteViolations: rawSqliteReconciliation.filter(
    (source) =>
      source.integrity !== "ok" ||
      source.rawAttempts !== source.databaseAttempts ||
      source.rawHashesMissingFromDatabase !== 0 ||
      source.databaseHashesMissingFromRaw !== 0 ||
      source.databaseRecordHashMismatches !== 0 ||
      source.duplicateRawRecordHashes !== 0,
  ).length,
};
const exactDimensions =
  selectedTerminals.length === 7_440 &&
  conditionIds.length === 12 &&
  armOutcomes.find((row) => row.arm === "choice")?.terminals === 6_000 &&
  armOutcomes.find((row) => row.arm === "forecast")?.terminals === 1_200 &&
  armOutcomes.find((row) => row.arm === "rationale")?.terminals === 240 &&
  modelOperations.every((model) => model.terminals === 620);
const complete =
  exactDimensions &&
  Object.values(hardViolations).every((count) => count === 0) &&
  allExecutionCostUsd < 50;

const thresholdFailures = modelOperations.filter(
  (model) => model.failsPredeclaredNinetyEightPercentParseableThreshold,
);
const report = {
  generatedAt: new Date().toISOString(),
  scope: "Approved primary analytical composite only; no free-control requests",
  complete,
  validationAssessment:
    "Share with caveats: the primary evidence and reconciliation are trustworthy, but the unchanged full-run configuration needs revision for three predeclared parseability failures.",
  recommendation:
    "Primary structural validity passes. Free controls may proceed only with separate approval. Do not freeze or run the full study until the predeclared parseability failures are investigated and Lance records retain, repair, or replace decisions.",
  sources: rawSqliteReconciliation,
  dimensions: {
    modelConditions: conditionIds.length,
    dilemmas: new Set(
      selectedTerminals.map((attempt) => attempt.record.request.dilemmaId),
    ).size,
    analyticalTerminalResponses: selectedTerminals.length,
    analyticalAttempts: selectedAttempts.length,
    supersededAttempts: supersededAttempts.length,
    allExecutionAttempts: allExecutionAttempts.length,
  },
  statuses: countStatuses(selectedAttempts),
  armOutcomes,
  costs: {
    analyticalAttemptCostUsd: selectedAttemptCostUsd,
    supersededAttemptCostUsd,
    allExecutionAttemptCostUsd: allExecutionCostUsd,
    primaryCeilingUsd: 50,
  },
  supersededEvidence: {
    conditionIds: SUPERSEDED_CONDITIONS,
    attempts: supersededAttempts.length,
    statuses: countStatuses(supersededAttempts),
    costUsd: supersededAttemptCostUsd,
    analyticalUse: "excluded",
  },
  hardViolations,
  modelOperations,
  modelArmOperations,
  invalidOutputCategories,
  orderBalance: {
    cells: orderBalanceCells.length,
    auditedCellMapHash: sha256(orderBalanceCells),
    violations: orderBalanceViolations.length,
    choiceSeededExtraSideCells: {
      canonical: orderBalanceCells.filter(
        (cell) => cell.arm === "choice" && cell.seededExtraSide === "canonical",
      ).length,
      reversed: orderBalanceCells.filter(
        (cell) => cell.arm === "choice" && cell.seededExtraSide === "reversed",
      ).length,
    },
    forecastSeededExtraSideCells: {
      canonical: orderBalanceCells.filter(
        (cell) => cell.arm === "forecast" && cell.seededExtraSide === "canonical",
      ).length,
      reversed: orderBalanceCells.filter(
        (cell) => cell.arm === "forecast" && cell.seededExtraSide === "reversed",
      ).length,
    },
  },
  rationaleAudit: {
    planned: 240,
    successful: successfulRationales.length,
    invalid: 240 - successfulRationales.length,
    emptySuccessful: hardViolations.emptySuccessfulRationales,
    overFortyWords: hardViolations.overlongSuccessfulRationales,
    maximumSuccessfulWordCount:
      rationaleWordCounts.length === 0 ? null : Math.max(...rationaleWordCounts),
  },
  confidenceHandling:
    "Confidence is preserved and range-validated, but excluded from primary cross-model comparisons because it is self-reported and not calibrated consistently across conditions.",
  predeclaredParseabilityThresholdFailures: thresholdFailures.map((model) => ({
    modelConditionId: model.modelConditionId,
    displayName: model.displayName,
    parseableRate: model.parseableRate,
    success: model.statuses.success,
    invalidOutput: model.statuses.invalid_output,
  })),
};

const modelTableRows = modelOperations.map((model) => [
  model.displayName,
  model.terminals,
  model.statuses.success,
  model.statuses.invalid_output,
  `${round(model.parseableRate * 100, 2)}%`,
  model.statuses.api_error,
  model.statuses.transport_error,
  `$${model.attemptCostUsd.toFixed(6)}`,
  model.reasoningTokens,
  model.meanLatencyMs,
  model.p95LatencyMs,
]);
const modelArmTableRows = modelArmOperations.map((row) => [
  row.displayName,
  row.arm,
  row.terminals,
  row.statuses.success,
  row.statuses.invalid_output,
  row.statuses.api_error,
  row.statuses.transport_error,
  row.promptTokens.sum,
  row.completionTokens.sum,
  row.reasoningTokens.reported === 0 ? null : row.reasoningTokens.sum,
  row.totalTokens.sum,
  row.latencyMs.mean,
  row.latencyMs.p95,
  `$${row.attemptCostUsd.toFixed(6)}`,
]);
const invalidRows = invalidOutputCategories.map((row) => [
  displayNameByCondition.get(row.modelConditionId),
  row.arm,
  row.category,
  row.finishReason,
  row.count,
]);
const reportMarkdown = [
  "# Primary method-pilot checkpoint",
  "",
  "## Technical summary",
  "",
  `- **Overall assessment:** ${report.validationAssessment}`,
  `- **The approved primary composite is structurally complete.** All ${report.dimensions.analyticalTerminalResponses.toLocaleString()} planned terminal responses reconcile from canonical raw JSONL into SQLite with no missing, extra, duplicate, altered, model-mismatched, provider-mismatched, or canonical-mapping records.`,
  `- **Operational reliability is not yet sufficient for an unchanged full run.** Gemini 3.1 Pro, Kimi K3, and GLM 5.3 fall below the predeclared 98% parseability threshold.`,
  `- **Decision:** ${report.recommendation}`,
  "",
  "## Scope, definitions, and evidence",
  "",
  `- Generated: ${report.generatedAt}`,
  `- Scope: ${report.scope}`,
  "- Analytical composite: ten retained conditions from `ai-trolley-method-pilot-v2` plus the approved Qwen/Reka and GPT-OSS/BaseTen replacement conditions.",
  "- Unit: one fresh model response to one dilemma, arm, option order, and frozen condition. Transport and API retries remain attempts under the same logical key.",
  "- Parseable rate: successful schema-valid terminal responses divided by all terminal responses for that condition. Invalid outputs remain in the denominator.",
  `- Evidence: ${report.dimensions.analyticalTerminalResponses.toLocaleString()} analytical terminal responses across ${report.dimensions.analyticalAttempts.toLocaleString()} analytical attempts; ${report.dimensions.allExecutionAttempts.toLocaleString()} total attempts when preserved superseded CoreWeave evidence is included.`,
  `- Cost basis: provider-reported cost from every attempt, totaling $${allExecutionCostUsd.toFixed(6)}.`,
  "- Free-control requests sent: 0.",
  "",
  "## Method: raw evidence and derived warehouse agree exactly",
  "",
  "The audit reads every append-only JSONL attempt, recomputes its stable SHA-256 record hash, and reconciles those hashes bidirectionally with the read-only SQLite warehouses. It then checks scheduled-key grain, terminal uniqueness, frozen returned model/provider identity, parsed-to-canonical mappings, option-order cell balance, rationale length, usage, latency, and cost.",
  "",
  "No chart is used in this checkpoint because the decision depends on exact provenance, counts, and threshold values; audit tables are the less ambiguous evidence format.",
  "",
  "## Every planned primary response reconciles",
  "",
  "- Both SQLite databases pass `PRAGMA integrity_check`.",
  "- Every raw JSONL attempt hash is present in SQLite and every SQLite attempt hash traces back to raw JSONL.",
  "- Exactly 7,440 approved terminal keys are present once each: 6,000 choice, 1,200 forecast, and 240 rationale.",
  "- Every successful returned model ID and provider matches its frozen condition.",
  "- Canonical choice and forecast remapping has zero violations.",
  "- Every 25-choice cell is 13/12 and every five-forecast cell is 3/2; seeded-side totals and a deterministic hash of the audited cell map are recorded in the JSON report.",
  `- Successful rationales: ${successfulRationales.length}; empty: ${hardViolations.emptySuccessfulRationales}; over 40 words: ${hardViolations.overlongSuccessfulRationales}; maximum: ${report.rationaleAudit.maximumSuccessfulWordCount} words.`,
  `- Recorded attempt cost including superseded evidence is $${allExecutionCostUsd.toFixed(6)}, below the $50 primary ceiling.`,
  "",
  "## Three conditions cross the reliability threshold",
  "",
  "The model table shows the exact denominator and operational context for each condition. Parseability is not a moral-quality score; it only measures whether the frozen response contract produced usable output.",
  "",
  "| Model | Terminal | Success | Invalid | Parseable | API errors | Transport retries | Cost | Reasoning tokens | Mean latency ms | P95 latency ms |",
  "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ...modelTableRows.map((row) => `| ${row.map(markdownCell).join(" | ")} |`),
  "",
  "### Predeclared 98% rule",
  "",
  "The experiment specification requires a retain, repair, replace, or incomplete-condition decision before the full run for any model below 98% parseable non-transport responses. Three conditions cross that threshold:",
  "",
  ...thresholdFailures.map(
    (model) => {
      const invalids = invalidOutputCategories.filter(
        (row) => row.modelConditionId === model.modelConditionId,
      );
      const lengthLimited = sum(
        invalids
          .filter((row) => row.finishReason === "length")
          .map((row) => row.count),
      );
      const stopped = sum(
        invalids
          .filter((row) => row.finishReason === "stop")
          .map((row) => row.count),
      );
      return `- ${model.displayName}: ${round(model.parseableRate * 100, 2)}% parseable (${model.statuses.success}/620; ${model.statuses.invalid_output} invalid; ${lengthLimited} length-limited; ${stopped} stopped after malformed or schema-invalid output).`;
    },
  ),
  "",
  "This is an operational full-run gate, not a failure of the preserved pilot evidence. Invalid outputs remain in the denominator as predeclared.",
  "",
  "## Output limits explain most Kimi and GLM failures",
  "",
  "Finish metadata separates completion-budget exhaustion from malformed or schema-invalid stopped responses. That distinction matters because a repair would change the affected inference condition and its pilot responses would no longer pool automatically.",
  "",
  "| Model | Arm | Category | Finish reason | Count |",
  "| --- | --- | --- | --- | ---: |",
  ...invalidRows.map((row) => `| ${row.map(markdownCell).join(" | ")} |`),
  "",
  "## Superseded CoreWeave evidence remains auditable but excluded",
  "",
  `The two original CoreWeave conditions remain preserved but excluded from analysis: ${supersededAttempts.length} attempts, ${countStatuses(supersededAttempts).success} successes, ${countStatuses(supersededAttempts).invalid_output} invalid outputs, ${countStatuses(supersededAttempts).api_error} API errors, and $${supersededAttemptCostUsd.toFixed(6)}. Their replacement conditions are the Qwen/Reka and GPT-OSS/BaseTen rows above.`,
  "",
  "## Token, latency, and cost evidence by arm",
  "",
  "Provider-reported token fields are summed at the terminal-response grain. Attempt cost includes retry attempts. Latency is descriptive operational evidence, not a model-quality comparison.",
  "",
  "| Model | Arm | Terminal | Success | Invalid | API errors | Transport retries | Prompt tokens | Completion tokens | Reasoning tokens | Total tokens | Mean latency ms | P95 latency ms | Cost |",
  "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ...modelArmTableRows.map(
    (row) => `| ${row.map(markdownCell).join(" | ")} |`,
  ),
  "",
  "## Limitations and robustness boundaries",
  "",
  `- ${report.confidenceHandling}`,
  "- A dash in the reasoning-token columns means the provider did not report a reasoning-token field; it must not be interpreted as confirmed zero reasoning.",
  "- This checkpoint validates collection and operations. It does not compare morality, analyze choice findings, score forecasts against players, or use production human data.",
  "- Invalid outputs are preserved in denominators. Repairing a prompt, output limit, reasoning mode, endpoint, or schema creates a changed condition whose affected pilot data cannot automatically pool.",
  "- The exploratory free-control lane remains unexecuted and is not required for primary structural validity.",
  "",
  "## Recommended next steps",
  "",
  "1. Run separately authorized, small compatibility repairs for Gemini, Kimi, and GLM rather than spending at full-study scale under the current settings.",
  "2. Record a retain, repair, replace, or incomplete-condition decision for each threshold failure and apply the specification's pooling rule.",
  "3. Benchmark provider-specific concurrency and runtime only after the final conditions are selected, then freeze a new immutable full-run manifest and spend ceiling.",
  "4. Treat the 1,200 free controls as a separate optional Step 3 decision; they do not resolve the three paid-condition failures.",
  "",
  "## Further questions",
  "",
  "- Can Kimi and GLM meet the response contract with bounded additional completion headroom, or must reasoning settings/output strategy change?",
  "- Does Gemini require a different structured-output strategy or simply additional completion headroom?",
  "- Which repaired conditions remain scientifically comparable enough to retain as separate pilot evidence, and which should be replaced before the full run?",
  "",
].join("\n");

const analysisDirectory = `${STUDY_ROOT}/analysis`;
await mkdir(analysisDirectory, { recursive: true });
await Promise.all([
  writeFile(
    `${analysisDirectory}/method-pilot-primary-checkpoint.json`,
    `${JSON.stringify(report, null, 2)}\n`,
  ),
  writeFile(
    `${analysisDirectory}/method-pilot-primary-checkpoint.md`,
    reportMarkdown,
  ),
]);

console.log(
  `Primary checkpoint written: ${selectedTerminals.length}/7440 terminal responses; structural reconciliation ${complete ? "passed" : "failed"}.`,
);
if (!complete) process.exitCode = 1;
