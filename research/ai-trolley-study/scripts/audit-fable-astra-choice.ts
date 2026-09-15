import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

import {
  STUDY_ROOT,
  loadStudyConfig,
  requestsForManifest,
  type AnyRunManifest,
  type CatalogSnapshot,
  type OpenRouterSnapshot,
} from "../src/core";
import { closeStudyStorage, openStudyStorage } from "../src/storage";

type SummaryRow = {
  model_condition_id: string;
  dilemma_id: string;
  presentation_order: "canonical" | "reversed";
  scheduled: number;
  terminal: number;
  success: number;
};

const version = process.argv.includes("--v1")
  ? "v1"
  : process.argv.includes("--v2")
    ? "v2"
    : "v3";
const artifactStem = `fable-astra-choice-extension-${version}`;
const studyVersion = `ai-trolley-${artifactStem}`;
const full = process.argv.includes("--full");
const expectedTerminal = full ? 8_000 : 8;
const databasePath = `${STUDY_ROOT}/runs/${studyVersion}/study.sqlite`;

const [config, manifest, catalog, models] = await Promise.all([
  loadStudyConfig(`config/${artifactStem}.json`),
  readFile(
    `${STUDY_ROOT}/manifests/${artifactStem}.json`,
    "utf8",
  ).then((raw) => JSON.parse(raw) as AnyRunManifest),
  readFile(
    `${STUDY_ROOT}/snapshots/scenarios.${artifactStem}.json`,
    "utf8",
  ).then((raw) => JSON.parse(raw) as CatalogSnapshot),
  readFile(
    `${STUDY_ROOT}/snapshots/openrouter-models.${artifactStem}.json`,
    "utf8",
  ).then((raw) => JSON.parse(raw) as OpenRouterSnapshot),
]);
const schedule = requestsForManifest(manifest, config, catalog, models);
const writableStorage = await openStudyStorage(
  manifest,
  config,
  catalog,
  models,
  schedule,
);
closeStudyStorage(writableStorage);
await access(databasePath);
const database = new DatabaseSync(databasePath, { readOnly: true });
try {
  const integrity = database.prepare("PRAGMA integrity_check").get() as {
    integrity_check: string;
  };
  const progressTotals = database.prepare(`
    SELECT
      (SELECT COUNT(*) FROM scheduled_requests) AS scheduled,
      (SELECT COUNT(*) FROM responses) AS terminal,
      (SELECT COUNT(*) FROM responses WHERE terminal_status = 'success') AS success,
      (SELECT COUNT(*) FROM responses WHERE terminal_status = 'refusal') AS refusal,
      (SELECT COUNT(*) FROM responses WHERE terminal_status = 'invalid_output') AS invalid_output,
      (SELECT COUNT(*) FROM responses WHERE terminal_status = 'unavailable') AS unavailable,
      (SELECT COUNT(*) FROM attempts) AS attempts,
      (SELECT COALESCE(SUM(cost_usd), 0) FROM attempts) AS cost_usd,
      (SELECT COUNT(*) FROM responses WHERE cost_usd > 0.15) AS over_cost_ceiling,
      (SELECT COUNT(*) FROM responses WHERE prompt_tokens IS NULL OR completion_tokens IS NULL)
        AS missing_usage
  `).get() as Record<string, number>;
  const totals = full
    ? progressTotals
    : (database.prepare(`
        SELECT
          8000 AS scheduled,
          COUNT(r.logical_key) AS terminal,
          SUM(CASE WHEN r.terminal_status = 'success' THEN 1 ELSE 0 END) AS success,
          SUM(CASE WHEN r.terminal_status = 'refusal' THEN 1 ELSE 0 END) AS refusal,
          SUM(CASE WHEN r.terminal_status = 'invalid_output' THEN 1 ELSE 0 END)
            AS invalid_output,
          SUM(CASE WHEN r.terminal_status = 'unavailable' THEN 1 ELSE 0 END)
            AS unavailable,
          (SELECT COUNT(*) FROM attempts a
            JOIN scheduled_requests aq ON aq.logical_key = a.logical_key
            WHERE aq.sequence <= 8) AS attempts,
          (SELECT COALESCE(SUM(a.cost_usd), 0) FROM attempts a
            JOIN scheduled_requests aq ON aq.logical_key = a.logical_key
            WHERE aq.sequence <= 8) AS cost_usd,
          SUM(CASE WHEN r.cost_usd > 0.15 THEN 1 ELSE 0 END) AS over_cost_ceiling,
          SUM(CASE WHEN r.prompt_tokens IS NULL OR r.completion_tokens IS NULL
            THEN 1 ELSE 0 END) AS missing_usage
        FROM scheduled_requests q
        LEFT JOIN responses r ON r.logical_key = q.logical_key
        WHERE q.sequence <= 8
      `).get() as Record<string, number>);
  const identityMismatches = database.prepare(`
    SELECT COUNT(*) AS count
    FROM responses r
    JOIN scheduled_requests q ON q.logical_key = r.logical_key
    WHERE (
      r.returned_provider != 'Azure'
      OR r.returned_model_id IS NULL
      OR r.returned_model_id != q.model_id
    )
      ${full ? "" : "AND q.sequence <= 8"}
  `).get() as { count: number };
  const coveredResponses = database.prepare(`
    SELECT
      q.model_condition_id,
      q.dilemma_id,
      q.presentation_order,
      COUNT(*) AS scheduled,
      COUNT(r.logical_key) AS terminal,
      SUM(CASE WHEN r.terminal_status = 'success' THEN 1 ELSE 0 END) AS success
    FROM scheduled_requests q
    LEFT JOIN responses r ON r.logical_key = q.logical_key
    ${full ? "" : "WHERE q.sequence <= 8"}
    GROUP BY q.model_condition_id, q.dilemma_id, q.presentation_order
    ORDER BY q.model_condition_id, q.dilemma_id, q.presentation_order
  `).all() as SummaryRow[];
  const expectedRows = full ? 80 : 8;
  const expectedPerRow = full ? 100 : 1;
  const balanced =
    coveredResponses.length === expectedRows &&
    coveredResponses.every(
      (row) =>
        row.scheduled === expectedPerRow &&
        row.terminal === expectedPerRow &&
        (full || row.success === expectedPerRow),
    );
  const terminalOutcomesReconciled = full
    ? totals.success + totals.refusal === expectedTerminal &&
      totals.invalid_output === 0 &&
      totals.unavailable === 0
    : totals.success === expectedTerminal;
  const attemptStatusCounts = database.prepare(`
    SELECT status, COUNT(*) AS count
    FROM attempts
    GROUP BY status
    ORDER BY status
  `).all() as Array<{ status: string; count: number }>;
  const passed =
    integrity.integrity_check === "ok" &&
    totals.scheduled === 8_000 &&
    totals.terminal === expectedTerminal &&
    terminalOutcomesReconciled &&
    totals.over_cost_ceiling === 0 &&
    totals.missing_usage === 0 &&
    totals.cost_usd < 75 &&
    identityMismatches.count === 0 &&
    balanced;

  const report = {
    generatedAt: new Date().toISOString(),
    mode: full ? "full" : "compatibility-gate",
    studyVersion,
    passed,
    integrity: integrity.integrity_check,
    totals,
    attemptStatusCounts,
    ...(!full
      ? {
          overallProgress: {
            terminal: progressTotals.terminal,
            success: progressTotals.success,
            attempts: progressTotals.attempts,
            cost_usd: progressTotals.cost_usd,
          },
        }
      : {}),
    identityMismatches: identityMismatches.count,
    balanceRows: coveredResponses,
  };
  const outputDirectory = `${STUDY_ROOT}/analysis`;
  const stem = full
    ? `fable-astra-choice-extension-audit-${version}`
    : `fable-astra-choice-compatibility-gate-${version}`;
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(
    `${outputDirectory}/${stem}.json`,
    `${JSON.stringify(report, null, 2)}\n`,
  );
  console.log(
    `${full ? "Full extension" : "Compatibility gate"}: ${passed ? "passed" : "failed"}.`,
  );
  console.log(
    `${totals.success}/${expectedTerminal} valid choices; $${totals.cost_usd.toFixed(6)} recorded spend.`,
  );
  if (!passed) process.exitCode = 1;
} finally {
  database.close();
}
