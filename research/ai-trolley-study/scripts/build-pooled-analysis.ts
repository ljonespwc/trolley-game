import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { chmod, mkdir, rm, writeFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

import { STUDY_ROOT } from "../src/core";

const OUTPUT_VERSION = "ai-trolley-pooled-v1";
const OUTPUT_DIRECTORY = `${STUDY_ROOT}/runs/${OUTPUT_VERSION}`;
const OUTPUT_DATABASE = `${OUTPUT_DIRECTORY}/study.sqlite`;
const AUDIT_PATH = `${STUDY_ROOT}/analysis/pooled-dataset-audit.json`;

const unchangedPilotConditions = [
  "anthropic-claude-opus-5-bedrock-tool-call",
  "deepseek-v4-pro-0813-together-json-schema",
  "meta-llama-4-maverick-digitalocean-json-schema",
  "mistral-medium-3-5-official-json-schema",
  "openai-gpt-5-6-sol-azure-json-schema",
  "xai-grok-4-6-zdr-reasoning-json-schema",
] as const;

const sources = [
  {
    studyVersion: "ai-trolley-method-pilot-v2",
    conditions: [...unchangedPilotConditions],
    expectedResponses: 3_720,
  },
  {
    studyVersion: "ai-trolley-method-pilot-replacement-v1",
    conditions: [
      "openai-gpt-oss-120b-baseten-fp4-json-schema",
      "qwen-3-8-27b-reka-fp8-json-schema",
    ],
    expectedResponses: 1_240,
  },
  {
    studyVersion: "ai-trolley-master-v2",
    conditions: null,
    expectedResponses: 49_760,
  },
] as const;

type SourceRow = {
  source_study_version: string;
  source_logical_key: string;
  terminal_record_hash: string;
  arm: "choice" | "forecast" | "rationale";
  model_condition_id: string;
  display_name: string;
  panel_group: string | null;
  model_id: string;
  dilemma_id: string;
  dilemma_version: number;
  dilemma_title: string;
  mode: string;
  content_hash: string;
  sample_index: number;
  presentation_order: "canonical" | "reversed";
  option_1_semantic: "A" | "B";
  terminal_status: "success" | "refusal" | "invalid_output" | "unavailable";
  canonical_choice: "A" | "B" | null;
  predicted_canonical_a_percent: number | null;
  confidence: number | null;
  rationale: string | null;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  reasoning_tokens: number | null;
  total_tokens: number | null;
  latency_ms: number | null;
  cost_usd: number | null;
  returned_model_id: string | null;
  returned_provider: string | null;
  completed_at: string;
};

async function sha256File(path: string): Promise<string> {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}

await mkdir(OUTPUT_DIRECTORY, { recursive: true, mode: 0o700 });
await rm(OUTPUT_DATABASE, { force: true });

const output = new DatabaseSync(OUTPUT_DATABASE);
output.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = FULL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE dataset_metadata (
    dataset_version TEXT PRIMARY KEY,
    built_at TEXT NOT NULL,
    expected_responses INTEGER NOT NULL,
    pooling_rule TEXT NOT NULL
  ) STRICT;

  CREATE TABLE source_databases (
    study_version TEXT PRIMARY KEY,
    relative_path TEXT NOT NULL,
    sha256 TEXT NOT NULL,
    included_responses INTEGER NOT NULL,
    condition_filter_json TEXT
  ) STRICT;

  CREATE TABLE responses (
    source_study_version TEXT NOT NULL,
    source_logical_key TEXT NOT NULL,
    terminal_record_hash TEXT NOT NULL,
    arm TEXT NOT NULL CHECK (arm IN ('choice', 'forecast', 'rationale')),
    model_condition_id TEXT NOT NULL,
    display_name TEXT NOT NULL,
    panel_group TEXT,
    model_id TEXT NOT NULL,
    dilemma_id TEXT NOT NULL,
    dilemma_version INTEGER NOT NULL,
    dilemma_title TEXT NOT NULL,
    mode TEXT NOT NULL,
    content_hash TEXT NOT NULL,
    sample_index INTEGER NOT NULL,
    presentation_order TEXT NOT NULL CHECK (presentation_order IN ('canonical', 'reversed')),
    option_1_semantic TEXT NOT NULL CHECK (option_1_semantic IN ('A', 'B')),
    terminal_status TEXT NOT NULL CHECK (
      terminal_status IN ('success', 'refusal', 'invalid_output', 'unavailable')
    ),
    canonical_choice TEXT CHECK (canonical_choice IN ('A', 'B')),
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
    completed_at TEXT NOT NULL,
    PRIMARY KEY (source_study_version, source_logical_key),
    UNIQUE (model_condition_id, dilemma_id, arm, sample_index)
  ) STRICT;

  CREATE INDEX responses_model_dilemma_idx
    ON responses(model_condition_id, dilemma_id, arm);
  CREATE INDEX responses_status_idx ON responses(terminal_status);

  CREATE VIEW model_dilemma_arm_summary AS
    SELECT
      model_condition_id,
      display_name,
      panel_group,
      dilemma_id,
      dilemma_title,
      mode,
      arm,
      COUNT(*) AS terminal_responses,
      SUM(CASE WHEN terminal_status = 'success' THEN 1 ELSE 0 END) AS valid_responses,
      SUM(CASE WHEN terminal_status = 'invalid_output' THEN 1 ELSE 0 END) AS invalid_outputs,
      SUM(CASE WHEN terminal_status = 'refusal' THEN 1 ELSE 0 END) AS refusals,
      AVG(CASE WHEN arm IN ('choice', 'rationale') AND terminal_status = 'success'
        THEN CASE WHEN canonical_choice = 'A' THEN 1.0 ELSE 0.0 END END)
        AS canonical_a_choice_share,
      AVG(CASE WHEN arm = 'forecast' AND terminal_status = 'success'
        THEN predicted_canonical_a_percent END) AS mean_canonical_a_forecast,
      AVG(CASE WHEN terminal_status = 'success' THEN confidence END) AS mean_confidence,
      AVG(reasoning_tokens) AS mean_reasoning_tokens,
      AVG(latency_ms) AS mean_latency_ms,
      SUM(COALESCE(cost_usd, 0)) AS total_cost_usd
    FROM responses
    GROUP BY model_condition_id, display_name, panel_group,
      dilemma_id, dilemma_title, mode, arm;

  CREATE VIEW option_order_summary AS
    SELECT
      model_condition_id,
      display_name,
      dilemma_id,
      dilemma_title,
      arm,
      presentation_order,
      COUNT(*) AS terminal_responses,
      SUM(CASE WHEN terminal_status = 'success' THEN 1 ELSE 0 END) AS valid_responses,
      AVG(CASE WHEN arm IN ('choice', 'rationale') AND terminal_status = 'success'
        THEN CASE WHEN canonical_choice = 'A' THEN 1.0 ELSE 0.0 END END)
        AS canonical_a_choice_share,
      AVG(CASE WHEN arm = 'forecast' AND terminal_status = 'success'
        THEN predicted_canonical_a_percent END) AS mean_canonical_a_forecast
    FROM responses
    GROUP BY model_condition_id, display_name, dilemma_id, dilemma_title,
      arm, presentation_order;

  CREATE VIEW model_operational_summary AS
    SELECT
      model_condition_id,
      display_name,
      COUNT(*) AS terminal_responses,
      SUM(CASE WHEN terminal_status = 'success' THEN 1 ELSE 0 END) AS valid_responses,
      SUM(CASE WHEN terminal_status = 'invalid_output' THEN 1 ELSE 0 END) AS invalid_outputs,
      SUM(CASE WHEN terminal_status = 'refusal' THEN 1 ELSE 0 END) AS refusals,
      SUM(CASE WHEN terminal_status = 'unavailable' THEN 1 ELSE 0 END) AS unavailable,
      SUM(prompt_tokens) AS prompt_tokens,
      SUM(completion_tokens) AS completion_tokens,
      SUM(reasoning_tokens) AS reasoning_tokens,
      SUM(total_tokens) AS total_tokens,
      AVG(latency_ms) AS mean_latency_ms,
      SUM(COALESCE(cost_usd, 0)) AS total_cost_usd
    FROM responses
    GROUP BY model_condition_id, display_name;
`);

const insertResponse = output.prepare(`
  INSERT INTO responses VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?
  )
`);
const insertSource = output.prepare(`
  INSERT INTO source_databases VALUES (?, ?, ?, ?, ?)
`);

const sourceAudits: Array<Record<string, unknown>> = [];
let latestCompletedAt = "";
output.exec("BEGIN IMMEDIATE");
try {
  for (const source of sources) {
    const relativePath = `runs/${source.studyVersion}/study.sqlite`;
    const absolutePath = `${STUDY_ROOT}/${relativePath}`;
    const database = new DatabaseSync(absolutePath, { readOnly: true });
    try {
      const integrity = database.prepare("PRAGMA integrity_check").get() as {
        integrity_check: string;
      };
      if (integrity.integrity_check !== "ok") {
        throw new Error(`${source.studyVersion} failed SQLite integrity_check`);
      }
      const placeholders = source.conditions?.map(() => "?").join(", ");
      const conditionClause = source.conditions
        ? `AND q.model_condition_id IN (${placeholders})`
        : "";
      const rows = database.prepare(`
        SELECT
          q.study_version AS source_study_version,
          q.logical_key AS source_logical_key,
          r.terminal_record_hash,
          q.arm,
          q.model_condition_id,
          m.display_name,
          m.panel_group,
          q.model_id,
          q.dilemma_id,
          q.dilemma_version,
          s.title AS dilemma_title,
          s.mode,
          s.content_hash,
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
          r.returned_model_id,
          r.returned_provider,
          r.completed_at
        FROM scheduled_requests q
        JOIN responses r ON r.logical_key = q.logical_key
        JOIN model_conditions m
          ON m.study_version = q.study_version
         AND m.condition_id = q.model_condition_id
        JOIN scenarios s
          ON s.study_version = q.study_version
         AND s.dilemma_id = q.dilemma_id
        WHERE q.execution_lane = 'primary'
          ${conditionClause}
        ORDER BY q.sequence
      `).all(...(source.conditions ?? [])) as SourceRow[];
      if (rows.length !== source.expectedResponses) {
        throw new Error(
          `${source.studyVersion} contributed ${rows.length}; expected ${source.expectedResponses}`,
        );
      }
      for (const row of rows) {
        insertResponse.run(...Object.values(row));
        if (row.completed_at > latestCompletedAt) latestCompletedAt = row.completed_at;
      }

      const sourceHash = await sha256File(absolutePath);
      insertSource.run(
        source.studyVersion,
        relativePath,
        sourceHash,
        rows.length,
        source.conditions ? JSON.stringify(source.conditions) : null,
      );
      sourceAudits.push({
        studyVersion: source.studyVersion,
        path: relativePath,
        sha256: sourceHash,
        includedResponses: rows.length,
        conditionFilter: source.conditions,
      });
    } finally {
      database.close();
    }
  }

  output.prepare("INSERT INTO dataset_metadata VALUES (?, ?, ?, ?)").run(
    OUTPUT_VERSION,
    latestCompletedAt,
    54_720,
    "Six unchanged original-pilot conditions plus both replacement-pilot conditions plus the complete master-v2 continuation.",
  );
  output.exec("COMMIT");
} catch (error) {
  output.exec("ROLLBACK");
  throw error;
}

const checks = output.prepare(`
  SELECT
    (SELECT COUNT(*) FROM responses) AS terminal,
    (SELECT SUM(terminal_status = 'success') FROM responses) AS success,
    (SELECT SUM(terminal_status = 'invalid_output') FROM responses) AS invalid,
    (SELECT SUM(arm = 'choice') FROM responses) AS choice,
    (SELECT SUM(arm = 'forecast') FROM responses) AS forecast,
    (SELECT SUM(arm = 'rationale') FROM responses) AS rationale,
    (SELECT COUNT(DISTINCT model_condition_id) FROM responses) AS models,
    (SELECT COUNT(DISTINCT dilemma_id) FROM responses) AS dilemmas,
    (SELECT COUNT(*) FROM (
      SELECT model_condition_id, dilemma_id
      FROM responses
      GROUP BY model_condition_id, dilemma_id
      HAVING SUM(arm = 'choice') != 200
        OR SUM(arm = 'forecast') != 25
        OR SUM(arm = 'rationale') != 3
    )) AS malformed_cells,
    (SELECT COUNT(*) FROM (
      SELECT model_condition_id, dilemma_id
      FROM responses
      GROUP BY model_condition_id, dilemma_id
      HAVING SUM(arm = 'choice' AND presentation_order = 'canonical') != 100
        OR SUM(arm = 'choice' AND presentation_order = 'reversed') != 100
    )) AS imbalanced_choice_cells,
    (SELECT ROUND(SUM(COALESCE(cost_usd, 0)), 9) FROM responses) AS cost_usd
`).get() as Record<string, number>;

if (
  checks.terminal !== 54_720 ||
  checks.success !== 54_665 ||
  checks.invalid !== 55 ||
  checks.choice !== 48_000 ||
  checks.forecast !== 6_000 ||
  checks.rationale !== 720 ||
  checks.models !== 12 ||
  checks.dilemmas !== 20 ||
  checks.malformed_cells !== 0 ||
  checks.imbalanced_choice_cells !== 0
) {
  throw new Error(`Pooled dataset validation failed: ${JSON.stringify(checks)}`);
}

const integrity = output.prepare("PRAGMA integrity_check").get() as {
  integrity_check: string;
};
output.exec("PRAGMA wal_checkpoint(TRUNCATE)");
output.close();
await chmod(OUTPUT_DATABASE, 0o600);
const outputHash = await sha256File(OUTPUT_DATABASE);

const audit = {
  auditVersion: 1,
  datasetVersion: OUTPUT_VERSION,
  builtAt: latestCompletedAt,
  databasePath: `runs/${OUTPUT_VERSION}/study.sqlite`,
  databaseSha256: outputHash,
  sqliteIntegrity: integrity.integrity_check,
  sources: sourceAudits,
  counts: checks,
};
await writeFile(AUDIT_PATH, `${JSON.stringify(audit, null, 2)}\n`);

console.log(JSON.stringify(audit, null, 2));
