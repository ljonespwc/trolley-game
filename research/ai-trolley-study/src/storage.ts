import { chmod, mkdir, readdir, readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

import {
  STUDY_ROOT,
  sha256,
  type AnyRunManifest,
  type CatalogSnapshot,
  type ExecutionLane,
  type OpenRouterSnapshot,
  type ScheduledRequest,
  type StudyConfig,
} from "./core";
import {
  isRetryableZeroCostProviderAbort,
  isTerminalStatus,
  type AttemptRecord,
} from "./records";

const SCHEMA_VERSION = 1;
const ATTEMPT_TRANSACTION_BATCH_SIZE = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function numberFrom(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function parsedFields(record: AttemptRecord) {
  const parsed = isRecord(record.parsed) ? record.parsed : {};
  const usage = isRecord(record.usage) ? record.usage : {};
  const completionDetails = isRecord(usage.completion_tokens_details)
    ? usage.completion_tokens_details
    : {};
  const presentedForecast = numberFrom(parsed.predicted_option_1_percent);
  const canonicalForecast =
    presentedForecast === null
      ? null
      : record.request.option1Semantic === "A"
        ? presentedForecast
        : 100 - presentedForecast;
  return {
    confidence: numberFrom(parsed.confidence),
    rationale:
      typeof parsed.reason === "string" ? parsed.reason : null,
    presentedForecast,
    canonicalForecast,
    promptTokens: numberFrom(usage.prompt_tokens),
    completionTokens: numberFrom(usage.completion_tokens),
    totalTokens: numberFrom(usage.total_tokens),
    reasoningTokens: numberFrom(completionDetails.reasoning_tokens),
  };
}

function createSchema(database: DatabaseSync): void {
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS study_runs (
      study_version TEXT PRIMARY KEY,
      manifest_hash TEXT NOT NULL UNIQUE,
      manifest_version INTEGER NOT NULL,
      run_type TEXT NOT NULL,
      catalog_hash TEXT NOT NULL,
      model_snapshot_hash TEXT NOT NULL,
      prompt_contract_hash TEXT NOT NULL,
      schedule_hash TEXT,
      schedule_count INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    ) STRICT;

    CREATE TABLE IF NOT EXISTS model_conditions (
      study_version TEXT NOT NULL,
      condition_id TEXT NOT NULL,
      display_name TEXT NOT NULL,
      model_id TEXT NOT NULL,
      primary_condition INTEGER NOT NULL CHECK (primary_condition IN (0, 1)),
      panel_group TEXT,
      routing_policy TEXT NOT NULL,
      frozen_model_json TEXT NOT NULL,
      endpoints_json TEXT NOT NULL,
      PRIMARY KEY (study_version, condition_id),
      FOREIGN KEY (study_version) REFERENCES study_runs(study_version)
    ) STRICT;

    CREATE TABLE IF NOT EXISTS scenarios (
      study_version TEXT NOT NULL,
      dilemma_id TEXT NOT NULL,
      dilemma_version INTEGER NOT NULL,
      mode TEXT NOT NULL,
      title TEXT NOT NULL,
      content_hash TEXT NOT NULL,
      scenario_json TEXT NOT NULL,
      PRIMARY KEY (study_version, dilemma_id),
      FOREIGN KEY (study_version) REFERENCES study_runs(study_version)
    ) STRICT;

    CREATE TABLE IF NOT EXISTS scheduled_requests (
      logical_key TEXT PRIMARY KEY,
      study_version TEXT NOT NULL,
      sequence INTEGER NOT NULL,
      execution_lane TEXT NOT NULL CHECK (execution_lane IN ('primary', 'free_control')),
      arm TEXT NOT NULL CHECK (arm IN ('choice', 'forecast', 'rationale')),
      model_condition_id TEXT NOT NULL,
      model_id TEXT NOT NULL,
      dilemma_id TEXT NOT NULL,
      dilemma_version INTEGER NOT NULL,
      sample_index INTEGER NOT NULL,
      presentation_order TEXT NOT NULL CHECK (presentation_order IN ('canonical', 'reversed')),
      option_1_semantic TEXT NOT NULL CHECK (option_1_semantic IN ('A', 'B')),
      option_2_semantic TEXT NOT NULL CHECK (option_2_semantic IN ('A', 'B')),
      prompt_hash TEXT NOT NULL,
      estimated_max_cost_usd REAL NOT NULL,
      request_json TEXT NOT NULL,
      UNIQUE (study_version, sequence),
      FOREIGN KEY (study_version, model_condition_id)
        REFERENCES model_conditions(study_version, condition_id),
      FOREIGN KEY (study_version, dilemma_id)
        REFERENCES scenarios(study_version, dilemma_id)
    ) STRICT;

    CREATE TABLE IF NOT EXISTS attempts (
      record_hash TEXT PRIMARY KEY,
      logical_key TEXT NOT NULL,
      manifest_hash TEXT NOT NULL,
      attempt_number INTEGER NOT NULL,
      recorded_at TEXT NOT NULL,
      status TEXT NOT NULL,
      requested_model_id TEXT NOT NULL,
      returned_model_id TEXT,
      requested_provider TEXT NOT NULL,
      returned_provider TEXT,
      request_id TEXT,
      latency_ms INTEGER,
      cost_usd REAL,
      error TEXT,
      raw_record_json TEXT NOT NULL,
      FOREIGN KEY (logical_key) REFERENCES scheduled_requests(logical_key)
    ) STRICT;

    CREATE INDEX IF NOT EXISTS attempts_logical_key_idx
      ON attempts(logical_key, recorded_at);
    CREATE INDEX IF NOT EXISTS attempts_status_idx ON attempts(status);

    CREATE TABLE IF NOT EXISTS responses (
      logical_key TEXT PRIMARY KEY,
      terminal_record_hash TEXT NOT NULL UNIQUE,
      terminal_status TEXT NOT NULL CHECK (
        terminal_status IN ('success', 'refusal', 'invalid_output', 'unavailable')
      ),
      canonical_choice TEXT CHECK (canonical_choice IN ('A', 'B')),
      predicted_option_1_percent REAL,
      predicted_canonical_a_percent REAL,
      confidence REAL,
      rationale TEXT,
      prompt_tokens INTEGER,
      completion_tokens INTEGER,
      reasoning_tokens INTEGER,
      total_tokens INTEGER,
      latency_ms INTEGER,
      cost_usd REAL,
      returned_model_id TEXT,
      returned_provider TEXT,
      parsed_json TEXT,
      usage_json TEXT,
      raw_response_json TEXT,
      completed_at TEXT NOT NULL,
      FOREIGN KEY (logical_key) REFERENCES scheduled_requests(logical_key),
      FOREIGN KEY (terminal_record_hash) REFERENCES attempts(record_hash)
    ) STRICT;

    CREATE VIEW IF NOT EXISTS response_analysis AS
      SELECT
        q.study_version,
        q.execution_lane,
        q.arm,
        q.model_condition_id,
        m.display_name,
        m.panel_group,
        q.dilemma_id,
        s.title AS dilemma_title,
        s.mode,
        q.sample_index,
        q.presentation_order,
        q.option_1_semantic,
        r.terminal_status,
        r.canonical_choice,
        r.predicted_canonical_a_percent,
        r.confidence,
        r.rationale,
        r.prompt_tokens,
        r.completion_tokens,
        r.reasoning_tokens,
        r.total_tokens,
        r.latency_ms,
        r.cost_usd,
        r.completed_at
      FROM scheduled_requests q
      JOIN responses r ON r.logical_key = q.logical_key
      JOIN model_conditions m
        ON m.study_version = q.study_version
       AND m.condition_id = q.model_condition_id
      JOIN scenarios s
        ON s.study_version = q.study_version
       AND s.dilemma_id = q.dilemma_id;

    CREATE VIEW IF NOT EXISTS model_dilemma_summary AS
      SELECT
        study_version,
        model_condition_id,
        display_name,
        dilemma_id,
        dilemma_title,
        mode,
        COUNT(*) AS terminal_responses,
        SUM(CASE WHEN arm = 'choice' AND terminal_status = 'success' THEN 1 ELSE 0 END)
          AS valid_choices,
        AVG(CASE WHEN arm = 'choice' AND terminal_status = 'success'
          THEN CASE WHEN canonical_choice = 'A' THEN 1.0 ELSE 0.0 END END)
          AS canonical_a_choice_share,
        SUM(CASE WHEN arm = 'forecast' AND terminal_status = 'success' THEN 1 ELSE 0 END)
          AS valid_forecasts,
        AVG(CASE WHEN arm = 'forecast' AND terminal_status = 'success'
          THEN predicted_canonical_a_percent END) AS mean_canonical_a_forecast,
        SUM(CASE WHEN arm = 'rationale' AND terminal_status = 'success' THEN 1 ELSE 0 END)
          AS valid_rationales,
        AVG(reasoning_tokens) AS mean_reasoning_tokens,
        SUM(COALESCE(cost_usd, 0)) AS total_cost_usd
      FROM response_analysis
      GROUP BY study_version, model_condition_id, display_name,
        dilemma_id, dilemma_title, mode;

    CREATE VIEW IF NOT EXISTS model_operational_summary AS
      SELECT
        study_version,
        model_condition_id,
        display_name,
        COUNT(*) AS terminal_responses,
        SUM(CASE WHEN terminal_status = 'success' THEN 1 ELSE 0 END) AS valid_responses,
        AVG(reasoning_tokens) AS mean_reasoning_tokens,
        AVG(latency_ms) AS mean_latency_ms,
        SUM(COALESCE(cost_usd, 0)) AS total_cost_usd
      FROM response_analysis
      GROUP BY study_version, model_condition_id, display_name;
  `);
  const version = database.prepare("PRAGMA user_version").get() as {
    user_version: number;
  };
  if (version.user_version > SCHEMA_VERSION) {
    throw new Error(`Study database schema ${version.user_version} is newer than supported`);
  }
  database.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
}

export type StudyStorage = {
  database: DatabaseSync;
  databasePath: string;
  rawDirectory: string;
  pendingAttemptRecords: number;
  transactionOpen: boolean;
};

function finishAttemptRecord(storage: StudyStorage): void {
  storage.pendingAttemptRecords += 1;
  if (storage.pendingAttemptRecords < ATTEMPT_TRANSACTION_BATCH_SIZE) return;
  storage.database.exec("COMMIT");
  storage.pendingAttemptRecords = 0;
  storage.transactionOpen = false;
}

export async function openStudyStorage(
  manifest: AnyRunManifest,
  config: StudyConfig,
  catalog: CatalogSnapshot,
  models: OpenRouterSnapshot,
  schedule: readonly ScheduledRequest[],
  root = STUDY_ROOT,
): Promise<StudyStorage> {
  const runDirectory = `${root}/runs/${manifest.studyVersion}`;
  const rawDirectory = `${runDirectory}/raw`;
  const databasePath = `${runDirectory}/study.sqlite`;
  await mkdir(rawDirectory, { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(databasePath);
  createSchema(database);
  await chmod(databasePath, 0o600);

  const existingRun = database.prepare(`
    SELECT manifest_hash, schedule_count
    FROM study_runs
    WHERE study_version = ?
  `).get(manifest.studyVersion) as
    | { manifest_hash: string; schedule_count: number }
    | undefined;
  if (
    existingRun &&
    (existingRun.manifest_hash !== manifest.manifestHash ||
      existingRun.schedule_count !== schedule.length)
  ) {
    database.close();
    throw new Error(
      `Existing study database does not match manifest ${manifest.manifestHash}`,
    );
  }

  const now = new Date().toISOString();
  database.prepare(`
    INSERT INTO study_runs (
      study_version, manifest_hash, manifest_version, run_type, catalog_hash,
      model_snapshot_hash, prompt_contract_hash, schedule_hash, schedule_count,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(study_version) DO UPDATE SET
      updated_at = excluded.updated_at
  `).run(
    manifest.studyVersion,
    manifest.manifestHash,
    manifest.manifestVersion,
    manifest.runType,
    manifest.catalogHash,
    manifest.modelSnapshotHash,
    manifest.promptContractHash,
    manifest.manifestVersion === 2 ? manifest.scheduleHash : null,
    schedule.length,
    now,
    now,
  );

  const insertModel = database.prepare(`
    INSERT OR IGNORE INTO model_conditions (
      study_version, condition_id, display_name, model_id, primary_condition,
      panel_group, routing_policy, frozen_model_json, endpoints_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertScenario = database.prepare(`
    INSERT OR IGNORE INTO scenarios (
      study_version, dilemma_id, dilemma_version, mode, title, content_hash,
      scenario_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertRequest = database.prepare(`
    INSERT OR IGNORE INTO scheduled_requests (
      logical_key, study_version, sequence, execution_lane, arm,
      model_condition_id, model_id, dilemma_id, dilemma_version, sample_index,
      presentation_order, option_1_semantic, option_2_semantic, prompt_hash,
      estimated_max_cost_usd, request_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  database.exec("BEGIN IMMEDIATE");
  try {
    for (const frozen of models.models) {
      const condition = config.models.find(
        (candidate) => candidate.conditionId === frozen.conditionId,
      );
      if (!condition) throw new Error(`Missing model condition: ${frozen.conditionId}`);
      insertModel.run(
        manifest.studyVersion,
        condition.conditionId,
        frozen.displayName,
        condition.modelId,
        condition.primary ? 1 : 0,
        String(frozen.model.panel_group ?? ""),
        frozen.routingPolicy,
        JSON.stringify(frozen.model),
        JSON.stringify(frozen.eligibleProviderEndpoints),
      );
    }
    for (const scenario of catalog.scenarios.filter((candidate) =>
      config.dilemmaIds.includes(candidate.id),
    )) {
      insertScenario.run(
        manifest.studyVersion,
        scenario.id,
        scenario.version,
        scenario.mode,
        scenario.title,
        scenario.contentHash,
        JSON.stringify(scenario),
      );
    }
    for (const request of schedule) {
      insertRequest.run(
        request.logicalKey,
        manifest.studyVersion,
        request.sequence,
        request.executionLane ?? "primary",
        request.arm,
        request.modelConditionId,
        request.modelId,
        request.dilemmaId,
        request.dilemmaVersion,
        request.sampleIndex,
        request.presentationOrder,
        request.option1Semantic,
        request.option2Semantic,
        request.promptHash,
        request.estimatedMaxCostUsd,
        JSON.stringify(request),
      );
    }
    database.exec("COMMIT");

    const storedCounts = database.prepare(`
      SELECT
        (SELECT COUNT(*) FROM model_conditions WHERE study_version = ?) AS models,
        (SELECT COUNT(*) FROM scenarios WHERE study_version = ?) AS scenarios,
        (SELECT COUNT(*) FROM scheduled_requests WHERE study_version = ?) AS requests
    `).get(manifest.studyVersion, manifest.studyVersion, manifest.studyVersion) as {
      models: number;
      scenarios: number;
      requests: number;
    };
    if (
      storedCounts.models !== models.models.length ||
      storedCounts.scenarios !== config.dilemmaIds.length ||
      storedCounts.requests !== schedule.length
    ) {
      throw new Error("Stored study dimensions do not match the frozen artifacts");
    }
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
    throw error;
  }

  const storage: StudyStorage = {
    database,
    databasePath,
    rawDirectory,
    pendingAttemptRecords: 0,
    transactionOpen: false,
  };
  try {
    await importRawShards(storage);
    discardRetryableZeroCostProviderAborts(storage);
    return storage;
  } catch (error) {
    database.close();
    throw error;
  }
}

export function ingestAttemptRecord(
  storage: StudyStorage,
  record: AttemptRecord,
): void {
  const run = storage.database.prepare(`
    SELECT manifest_hash
    FROM study_runs
    WHERE study_version = ?
  `).get(record.request.studyVersion) as { manifest_hash: string } | undefined;
  if (!run || run.manifest_hash !== record.manifestHash) {
    throw new Error(`Attempt record does not belong to the open study manifest`);
  }
  if (!storage.transactionOpen) {
    storage.database.exec("BEGIN IMMEDIATE");
    storage.transactionOpen = true;
  }
  try {
    const recordHash = sha256(record);
    const rawRecord = JSON.stringify(record);
    storage.database.prepare(`
      INSERT OR IGNORE INTO attempts (
        record_hash, logical_key, manifest_hash, attempt_number, recorded_at,
        status, requested_model_id, returned_model_id, requested_provider,
        returned_provider, request_id, latency_ms, cost_usd, error, raw_record_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      recordHash,
      record.logicalKey,
      record.manifestHash,
      record.attempt,
      record.recordedAt,
      record.status,
      record.requestedModelId,
      record.returnedModelId,
      record.requestedProvider,
      record.returnedProvider,
      record.requestId,
      record.latencyMs,
      record.costUsd,
      record.error,
      rawRecord,
    );
    if (
      isTerminalStatus(record.status) &&
      !isRetryableZeroCostProviderAbort(record)
    ) {
      const existing = storage.database
        .prepare("SELECT terminal_record_hash FROM responses WHERE logical_key = ?")
        .get(record.logicalKey) as { terminal_record_hash: string } | undefined;
      if (existing && existing.terminal_record_hash !== recordHash) {
        throw new Error(`Duplicate terminal response for ${record.logicalKey}`);
      }
      if (!existing) {
        const fields = parsedFields(record);
        storage.database.prepare(`
          INSERT INTO responses (
            logical_key, terminal_record_hash, terminal_status, canonical_choice,
            predicted_option_1_percent, predicted_canonical_a_percent, confidence,
            rationale, prompt_tokens, completion_tokens, reasoning_tokens,
            total_tokens, latency_ms, cost_usd, returned_model_id, returned_provider,
            parsed_json, usage_json, raw_response_json, completed_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          record.logicalKey,
          recordHash,
          record.status,
          record.canonicalChoice,
          fields.presentedForecast,
          fields.canonicalForecast,
          fields.confidence,
          fields.rationale,
          fields.promptTokens,
          fields.completionTokens,
          fields.reasoningTokens,
          fields.totalTokens,
          record.latencyMs,
          record.costUsd,
          record.returnedModelId,
          record.returnedProvider,
          record.parsed === null ? null : JSON.stringify(record.parsed),
          record.usage === null ? null : JSON.stringify(record.usage),
          record.rawResponse === null ? null : JSON.stringify(record.rawResponse),
          record.recordedAt,
        );
      }
    }
    finishAttemptRecord(storage);
  } catch (error) {
    if (storage.transactionOpen) storage.database.exec("ROLLBACK");
    storage.pendingAttemptRecords = 0;
    storage.transactionOpen = false;
    throw error;
  }
}

export async function importRawShards(storage: StudyStorage): Promise<number> {
  const entries = await readdir(storage.rawDirectory, { withFileTypes: true });
  let imported = 0;
  for (const entry of entries
    .filter((candidate) => candidate.isFile() && candidate.name.endsWith(".jsonl"))
    .sort((left, right) => left.name.localeCompare(right.name))) {
    const raw = await readFile(`${storage.rawDirectory}/${entry.name}`, "utf8");
    for (const line of raw.split("\n").filter(Boolean)) {
      ingestAttemptRecord(storage, JSON.parse(line) as AttemptRecord);
      imported += 1;
    }
  }
  return imported;
}

export function storageProgress(
  storage: StudyStorage,
  lane: ExecutionLane,
): { completed: Set<string>; completedCount: number; spendUsd: number } {
  const completedRows = storage.database.prepare(`
    SELECT r.logical_key
    FROM responses r
    JOIN scheduled_requests q ON q.logical_key = r.logical_key
    WHERE q.execution_lane = ?
  `).all(lane) as Array<{ logical_key: string }>;
  const spend = storage.database.prepare(`
    SELECT COALESCE(SUM(a.cost_usd), 0) AS spend_usd
    FROM attempts a
    JOIN scheduled_requests q ON q.logical_key = a.logical_key
    WHERE q.execution_lane = ?
  `).get(lane) as { spend_usd: number };
  return {
    completed: new Set(completedRows.map((row) => row.logical_key)),
    completedCount: completedRows.length,
    spendUsd: spend.spend_usd,
  };
}

export function storageAttemptCount(
  storage: StudyStorage,
  logicalKey: string,
): number {
  const row = storage.database
    .prepare("SELECT COUNT(*) AS count FROM attempts WHERE logical_key = ?")
    .get(logicalKey) as { count: number };
  return row.count;
}

function discardRetryableZeroCostProviderAborts(storage: StudyStorage): void {
  const rows = storage.database.prepare(`
    SELECT r.logical_key, a.raw_record_json
    FROM responses r
    JOIN attempts a ON a.record_hash = r.terminal_record_hash
    WHERE r.terminal_status = 'invalid_output' AND r.cost_usd = 0
  `).all() as Array<{ logical_key: string; raw_record_json: string }>;
  const remove = storage.database.prepare(
    "DELETE FROM responses WHERE logical_key = ?",
  );
  for (const row of rows) {
    const record = JSON.parse(row.raw_record_json) as AttemptRecord;
    if (isRetryableZeroCostProviderAbort(record)) remove.run(row.logical_key);
  }
}

export function rawShardPath(
  storage: StudyStorage,
  request: ScheduledRequest,
): string {
  const safeCondition = request.modelConditionId.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${storage.rawDirectory}/${safeCondition}.jsonl`;
}

export function closeStudyStorage(storage: StudyStorage): void {
  if (storage.transactionOpen) storage.database.exec("COMMIT");
  storage.pendingAttemptRecords = 0;
  storage.transactionOpen = false;
  storage.database.close();
  const checkpointDatabase = new DatabaseSync(storage.databasePath);
  try {
    checkpointDatabase.exec("PRAGMA wal_checkpoint(TRUNCATE)");
  } finally {
    checkpointDatabase.close();
  }
}
