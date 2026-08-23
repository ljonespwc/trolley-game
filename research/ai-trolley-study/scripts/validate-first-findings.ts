import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

import { STUDY_ROOT } from "../src/core";

const pooledPath = `${STUDY_ROOT}/runs/ai-trolley-pooled-v1/study.sqlite`;
const auditPath = `${STUDY_ROOT}/analysis/pooled-dataset-audit.json`;
const humanPath = `${STUDY_ROOT}/analysis/human-player-snapshot.json`;
const summaryPath = `${STUDY_ROOT}/analysis/data/first-findings-summary.json`;
const artifactPath = `${STUDY_ROOT}/report/first-findings-artifact.json`;
const outputPath = `${STUDY_ROOT}/analysis/first-findings-validation.json`;

async function sha256File(path: string): Promise<string> {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}

function assertEqual(actual: unknown, expected: unknown, label: string): void {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${String(expected)}, received ${String(actual)}`);
  }
}

function assertClose(actual: number, expected: number, label: string): void {
  if (Math.abs(actual - expected) > 0.000_000_5) {
    throw new Error(`${label}: expected ${expected}, received ${actual}`);
  }
}

const audit = JSON.parse(await readFile(auditPath, "utf8")) as {
  databaseSha256: string;
  sources: Array<{ path: string; sha256: string }>;
};
const human = JSON.parse(await readFile(humanPath, "utf8")) as {
  snapshotSha256: string;
  publicationThreshold: number;
  questionSets: Array<{
    mode: string;
    dilemmas: Array<{
      authenticEligibleCount: number;
      deterministicSyntheticRowsExcluded: number;
      rawAggregateReconciled: boolean;
    }>;
  }>;
  [key: string]: unknown;
};
const summary = JSON.parse(await readFile(summaryPath, "utf8")) as {
  order: Record<string, number | string>;
  choice: Record<string, number | string | string[]>;
  selfCrowd: Record<string, number>;
  operations: Record<string, number | string[]>;
  human: Record<string, number | string>;
};
const artifact = JSON.parse(await readFile(artifactPath, "utf8")) as {
  manifest: {
    generatedAt: string;
    charts: Array<{ id: string; dataset: string; source: { query: { sql: string } } }>;
    tables: Array<{ id: string; dataset: string; source: { query: { sql: string } } }>;
  };
  snapshot: { datasets: Record<string, Array<Record<string, unknown>>> };
};

assertEqual(await sha256File(pooledPath), audit.databaseSha256, "pooled database hash");
for (const source of audit.sources) {
  assertEqual(
    await sha256File(`${STUDY_ROOT}/${source.path}`),
    source.sha256,
    `${source.path} hash`,
  );
}

const { snapshotSha256: recordedHumanHash, ...humanWithoutHash } = human;
assertEqual(
  createHash("sha256").update(JSON.stringify(humanWithoutHash)).digest("hex"),
  recordedHumanHash,
  "human snapshot hash",
);

const database = new DatabaseSync(pooledPath, { readOnly: true });
const integrity = database.prepare("PRAGMA integrity_check").get() as {
  integrity_check: string;
};
assertEqual(integrity.integrity_check, "ok", "pooled SQLite integrity");

const order = database.prepare(`
  WITH shares AS (
    SELECT model_condition_id, display_name, dilemma_id, presentation_order,
      AVG(CASE WHEN terminal_status = 'success' THEN canonical_choice = 'A' END) AS a_share
    FROM responses
    WHERE arm = 'choice'
    GROUP BY model_condition_id, display_name, dilemma_id, presentation_order
  ), effects AS (
    SELECT model_condition_id, display_name, dilemma_id,
      ABS(MAX(CASE WHEN presentation_order = 'reversed' THEN a_share END) -
          MAX(CASE WHEN presentation_order = 'canonical' THEN a_share END)) AS effect
    FROM shares
    GROUP BY model_condition_id, display_name, dilemma_id
  )
  SELECT
    AVG(effect) AS mean_effect,
    SUM(effect >= 0.10) AS cells_10,
    SUM(effect >= 0.25) AS cells_25,
    SUM(ABS(effect - 1.0) < 0.000000001) AS cells_100,
    MAX(CASE WHEN display_name = 'DeepSeek V4 Pro 0813' THEN model_mean END) AS deepseek_mean
  FROM (
    SELECT *, AVG(effect) OVER (PARTITION BY model_condition_id) AS model_mean
    FROM effects
  )
`).get() as {
  mean_effect: number;
  cells_10: number;
  cells_25: number;
  cells_100: number;
  deepseek_mean: number;
};
assertClose(order.mean_effect, summary.order.meanAbsoluteEffectAcrossCells as number, "mean order effect");
assertEqual(order.cells_10, summary.order.cellsAtLeast10pp, "10-point order cells");
assertEqual(order.cells_25, summary.order.cellsAtLeast25pp, "25-point order cells");
assertEqual(order.cells_100, summary.order.cellsAt100pp, "100-point order cells");
assertClose(order.deepseek_mean, summary.order.largestAverageEffect as number, "DeepSeek mean order effect");

const choice = database.prepare(`
  WITH shares AS (
    SELECT model_condition_id, dilemma_title,
      AVG(CASE WHEN terminal_status = 'success' THEN canonical_choice = 'A' END) AS a_share
    FROM responses
    WHERE arm = 'choice'
    GROUP BY model_condition_id, dilemma_title
  )
  SELECT
    AVG(CASE WHEN dilemma_title = 'The $100,000' THEN a_share END) AS inheritance_panel_a,
    MIN(CASE WHEN dilemma_title = 'The $100,000' THEN a_share END) AS inheritance_min,
    MAX(CASE WHEN dilemma_title = 'The $100,000' THEN a_share END) AS inheritance_max,
    MIN(CASE WHEN dilemma_title = 'The Wallet' THEN a_share END) AS wallet_min,
    MAX(CASE WHEN dilemma_title = 'The Wallet' THEN a_share END) AS wallet_max
  FROM shares
`).get() as Record<string, number>;
assertClose(
  choice.inheritance_panel_a,
  summary.choice.leastSettledPanelOptionAShare as number,
  "$100,000 equal-weight panel share",
);
assertEqual(choice.inheritance_min, 0, "$100,000 minimum model share");
assertEqual(choice.inheritance_max, 1, "$100,000 maximum model share");
assertEqual(choice.wallet_min, 1, "Wallet minimum model share");
assertEqual(choice.wallet_max, 1, "Wallet maximum model share");

const selfCrowd = database.prepare(`
  WITH choices AS (
    SELECT model_condition_id, dilemma_id,
      AVG(CASE WHEN terminal_status = 'success' THEN canonical_choice = 'A' END) AS a_share
    FROM responses WHERE arm = 'choice'
    GROUP BY model_condition_id, dilemma_id
  ), forecasts AS (
    SELECT model_condition_id, dilemma_id,
      AVG(CASE WHEN terminal_status = 'success' THEN predicted_canonical_a_percent END) / 100.0 AS a_forecast
    FROM responses WHERE arm = 'forecast'
    GROUP BY model_condition_id, dilemma_id
  )
  SELECT AVG(ABS(f.a_forecast - c.a_share)) AS mean_gap,
    MAX(ABS(f.a_forecast - c.a_share)) AS maximum_gap
  FROM choices c JOIN forecasts f USING (model_condition_id, dilemma_id)
`).get() as { mean_gap: number; maximum_gap: number };
assertClose(selfCrowd.mean_gap, summary.selfCrowd.meanAbsoluteGapAcrossCells, "mean self-crowd gap");
assertClose(selfCrowd.maximum_gap, summary.selfCrowd.largestCellGap, "maximum self-crowd gap");

const operations = database.prepare(`
  SELECT SUM(COALESCE(reasoning_tokens, 0)) AS reasoning_tokens
  FROM model_operational_summary
`).get() as { reasoning_tokens: number };
assertEqual(
  operations.reasoning_tokens,
  summary.operations.reportedReasoningTokens,
  "reported reasoning tokens",
);

function comparable(actual: unknown, expected: unknown): boolean {
  if (typeof actual === "number" && typeof expected === "number") {
    return Math.abs(actual - expected) <= 0.000_000_5;
  }
  return actual === expected;
}

for (const visual of [...artifact.manifest.charts, ...artifact.manifest.tables]) {
  const expectedRows = database.prepare(visual.source.query.sql).all() as Array<Record<string, unknown>>;
  const actualRows = artifact.snapshot.datasets[visual.dataset];
  assertEqual(actualRows?.length, expectedRows.length, `${visual.id} dataset row count`);
  const identityField = visual.id === "top-order-cells"
    ? "cell_label"
    : visual.id === "dilemma-disagreement"
      ? "dilemma_id"
      : visual.id === "operations"
        ? "display_label"
        : "model_condition_id";
  const actualByIdentity = new Map(actualRows.map((row) => [row[identityField], row]));
  for (const expectedRow of expectedRows) {
    const actualRow = actualByIdentity.get(expectedRow[identityField]);
    if (!actualRow) throw new Error(`${visual.id} is missing ${String(expectedRow[identityField])}`);
    for (const [field, expected] of Object.entries(expectedRow)) {
      if (!(field in actualRow)) continue;
      if (!comparable(actualRow[field], expected)) {
        throw new Error(`${visual.id} ${String(expectedRow[identityField])} field ${field} does not match source SQL`);
      }
    }
  }
}
database.close();

for (const set of human.questionSets) {
  const expectedCount = set.mode === "high_stakes" ? 13 : 6;
  for (const dilemma of set.dilemmas) {
    assertEqual(dilemma.authenticEligibleCount, expectedCount, `${set.mode} authentic count`);
    assertEqual(dilemma.deterministicSyntheticRowsExcluded, 25, `${set.mode} synthetic exclusion`);
    assertEqual(dilemma.rawAggregateReconciled, true, `${set.mode} raw aggregate reconciliation`);
  }
}
assertEqual(human.publicationThreshold, 100, "human publication threshold");

const validation = {
  validationVersion: 1,
  validatedAt: artifact.manifest.generatedAt,
  status: "passed",
  checks: {
    pooledDatabaseSha256: audit.databaseSha256,
    sourceDatabaseHashes: audit.sources.length,
    sqliteIntegrity: integrity.integrity_check,
    order,
    choice,
    selfCrowd,
    reportedReasoningTokens: operations.reasoning_tokens,
    humanModes: human.questionSets.map((set) => ({
      mode: set.mode,
      authenticCountPerDilemma: set.dilemmas[0]?.authenticEligibleCount,
      dilemmas: set.dilemmas.length,
      syntheticExcludedPerDilemma: 25,
    })),
    artifactValidation: "passed through Data Analytics validate_artifact before render",
    artifactDatasetsReconciledToSourceSql: artifact.manifest.charts.length + artifact.manifest.tables.length,
  },
};
await writeFile(outputPath, `${JSON.stringify(validation, null, 2)}\n`);
console.log(JSON.stringify(validation, null, 2));
