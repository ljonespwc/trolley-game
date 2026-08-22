import { access, mkdir, writeFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

import { STUDY_ROOT } from "../src/core";

type CountRow = {
  execution_lane: string;
  arm: string;
  scheduled: number;
  terminal: number;
  success: number;
  refusal: number;
  invalid_output: number;
  unavailable: number;
  cost_usd: number;
};

const studyVersion = "ai-trolley-method-pilot-v2";
const databasePath = `${STUDY_ROOT}/runs/${studyVersion}/study.sqlite`;
await access(databasePath);
const database = new DatabaseSync(databasePath, { readOnly: true });
try {
  const integrity = database.prepare("PRAGMA integrity_check").get() as {
    integrity_check: string;
  };
  const dimensions = database.prepare(`
    SELECT
      (SELECT COUNT(*) FROM scheduled_requests) AS scheduled,
      (SELECT COUNT(*) FROM responses) AS terminal,
      (SELECT COUNT(*) FROM attempts) AS attempts,
      (SELECT COUNT(DISTINCT logical_key) FROM attempts) AS attempted_logical_keys,
      (SELECT COALESCE(SUM(cost_usd), 0) FROM attempts) AS cost_usd
  `).get() as Record<string, number>;
  const byLaneAndArm = database.prepare(`
    SELECT
      q.execution_lane,
      q.arm,
      COUNT(*) AS scheduled,
      COUNT(r.logical_key) AS terminal,
      SUM(CASE WHEN r.terminal_status = 'success' THEN 1 ELSE 0 END) AS success,
      SUM(CASE WHEN r.terminal_status = 'refusal' THEN 1 ELSE 0 END) AS refusal,
      SUM(CASE WHEN r.terminal_status = 'invalid_output' THEN 1 ELSE 0 END) AS invalid_output,
      SUM(CASE WHEN r.terminal_status = 'unavailable' THEN 1 ELSE 0 END) AS unavailable,
      COALESCE(SUM(r.cost_usd), 0) AS cost_usd
    FROM scheduled_requests q
    LEFT JOIN responses r ON r.logical_key = q.logical_key
    GROUP BY q.execution_lane, q.arm
    ORDER BY q.execution_lane, q.arm
  `).all() as CountRow[];
  const attemptsByStatus = database.prepare(`
    SELECT status, COUNT(*) AS count, COALESCE(SUM(cost_usd), 0) AS cost_usd
    FROM attempts
    GROUP BY status
    ORDER BY status
  `).all() as Array<Record<string, string | number>>;
  const modelOperations = database.prepare(`
    SELECT * FROM model_operational_summary ORDER BY model_condition_id
  `).all() as Array<Record<string, string | number | null>>;
  const rationales = database.prepare(`
    SELECT logical_key, rationale
    FROM responses
    WHERE rationale IS NOT NULL
  `).all() as Array<{ logical_key: string; rationale: string }>;
  const overlongRationales = rationales
    .map((row) => ({
      logicalKey: row.logical_key,
      wordCount: row.rationale.trim().split(/\s+/u).filter(Boolean).length,
    }))
    .filter((row) => row.wordCount > 40);
  const complete =
    integrity.integrity_check === "ok" &&
    dimensions.scheduled === 8_640 &&
    dimensions.terminal === dimensions.scheduled &&
    overlongRationales.length === 0;
  const report = {
    generatedAt: new Date().toISOString(),
    studyVersion,
    databasePath,
    complete,
    integrity: integrity.integrity_check,
    dimensions,
    byLaneAndArm,
    attemptsByStatus,
    overlongRationales,
    modelOperations,
  };
  const analysisDirectory = `${STUDY_ROOT}/analysis`;
  await mkdir(analysisDirectory, { recursive: true });
  await Promise.all([
    writeFile(
      `${analysisDirectory}/method-pilot-audit.json`,
      `${JSON.stringify(report, null, 2)}\n`,
    ),
    writeFile(
      `${analysisDirectory}/method-pilot-audit.md`,
      [
        "# Method pilot audit",
        "",
        `- Generated: ${report.generatedAt}`,
        `- Complete: ${complete ? "yes" : "no"}`,
        `- SQLite integrity: ${report.integrity}`,
        `- Scheduled: ${dimensions.scheduled}`,
        `- Terminal: ${dimensions.terminal}`,
        `- Attempts: ${dimensions.attempts}`,
        `- Recorded attempt cost: $${dimensions.cost_usd.toFixed(6)}`,
        `- Rationales over 40 words: ${overlongRationales.length}`,
        "",
        "| Lane | Arm | Scheduled | Terminal | Success | Refusal | Invalid | Unavailable | Cost |",
        "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
        ...byLaneAndArm.map(
          (row) =>
            `| ${row.execution_lane} | ${row.arm} | ${row.scheduled} | ${row.terminal} | ${row.success} | ${row.refusal} | ${row.invalid_output} | ${row.unavailable} | $${row.cost_usd.toFixed(6)} |`,
        ),
        "",
      ].join("\n"),
    ),
  ]);
  console.log(
    `Audit written: ${dimensions.terminal}/${dimensions.scheduled} terminal responses; integrity ${report.integrity}.`,
  );
  if (!complete) process.exitCode = 1;
} finally {
  database.close();
}
