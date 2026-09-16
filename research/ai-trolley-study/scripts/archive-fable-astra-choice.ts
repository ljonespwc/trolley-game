import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import {
  access,
  chmod,
  copyFile,
  mkdir,
  readdir,
  readFile,
  stat,
  writeFile,
} from "node:fs/promises";
import { DatabaseSync, backup } from "node:sqlite";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

import { STUDY_ROOT } from "../src/core";

const archiveVersion = "ai-trolley-fable-astra-choice-extension-v3";
const gitCommit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const sources = [
  {
    studyVersion: "ai-trolley-fable-astra-choice-extension-v1",
    expectedScheduled: 8_000,
    expectedTerminal: 4,
    expectedAttempts: 8,
  },
  {
    studyVersion: "ai-trolley-fable-astra-choice-extension-v2",
    expectedScheduled: 8_000,
    expectedTerminal: 8,
    expectedAttempts: 8,
  },
  {
    studyVersion: archiveVersion,
    expectedScheduled: 8_000,
    expectedTerminal: 8_000,
    expectedAttempts: 8_002,
  },
] as const;
const frozenArtifacts = [
  "config/fable-astra-choice-extension-v1.json",
  "config/fable-astra-choice-extension-v2.json",
  "config/fable-astra-choice-extension-v3.json",
  "manifests/fable-astra-choice-extension-v1.json",
  "manifests/fable-astra-choice-extension-v2.json",
  "manifests/fable-astra-choice-extension-v3.json",
  "snapshots/scenarios.fable-astra-choice-extension-v1.json",
  "snapshots/scenarios.fable-astra-choice-extension-v2.json",
  "snapshots/scenarios.fable-astra-choice-extension-v3.json",
  "snapshots/openrouter-models.fable-astra-choice-extension-v1.json",
  "snapshots/openrouter-models.fable-astra-choice-extension-v2.json",
  "snapshots/openrouter-models.fable-astra-choice-extension-v3.json",
  "analysis/fable-astra-choice-compatibility-gate.json",
  "analysis/fable-astra-choice-compatibility-gate-v2.json",
  "analysis/fable-astra-choice-compatibility-gate-v3.json",
  "analysis/fable-astra-choice-extension-audit-v3.json",
  "fable-astra-choice-extension-plan.md",
] as const;

const stamp = new Date().toISOString().replaceAll(":", "-").replace(".", "-");
const archiveDirectory = `${STUDY_ROOT}/runs/${archiveVersion}/archives/${stamp}`;
await mkdir(`${archiveDirectory}/databases`, { recursive: true, mode: 0o700 });
await mkdir(`${archiveDirectory}/raw`, { recursive: true, mode: 0o700 });
await mkdir(`${archiveDirectory}/frozen`, { recursive: true, mode: 0o700 });

const sourceSummaries = [];
const archiveFiles: string[] = [];

for (const source of sources) {
  const runDirectory = `${STUDY_ROOT}/runs/${source.studyVersion}`;
  const databasePath = `${runDirectory}/study.sqlite`;
  const rawDirectory = `${runDirectory}/raw`;
  await Promise.all([access(databasePath), access(rawDirectory)]);
  const database = new DatabaseSync(databasePath);
  try {
    const integrity = database.prepare("PRAGMA integrity_check").get() as {
      integrity_check: string;
    };
    const counts = database.prepare(`
      SELECT
        (SELECT COUNT(*) FROM scheduled_requests) AS scheduled,
        (SELECT COUNT(*) FROM responses) AS terminal,
        (SELECT COUNT(*) FROM attempts) AS attempts,
        (SELECT COUNT(*) FROM responses WHERE terminal_status = 'success') AS success,
        (SELECT COUNT(*) FROM responses WHERE terminal_status = 'refusal') AS refusal,
        (SELECT COUNT(*) FROM responses WHERE terminal_status = 'invalid_output') AS invalid_output,
        (SELECT COUNT(*) FROM responses WHERE terminal_status = 'unavailable') AS unavailable
    `).get() as {
      scheduled: number;
      terminal: number;
      attempts: number;
      success: number;
      refusal: number;
      invalid_output: number;
      unavailable: number;
    };
    if (integrity.integrity_check !== "ok") {
      throw new Error(`${source.studyVersion} SQLite integrity is not ok`);
    }
    if (
      counts.scheduled !== source.expectedScheduled ||
      counts.terminal !== source.expectedTerminal ||
      counts.attempts !== source.expectedAttempts
    ) {
      throw new Error(
        `${source.studyVersion} counts changed: ${counts.terminal}/${counts.scheduled} terminal, ${counts.attempts} attempts`,
      );
    }

    database.exec("PRAGMA wal_checkpoint(TRUNCATE)");
    const databaseRelativePath = `databases/${source.studyVersion}.sqlite`;
    await backup(database, `${archiveDirectory}/${databaseRelativePath}`);
    await chmod(`${archiveDirectory}/${databaseRelativePath}`, 0o600);
    archiveFiles.push(databaseRelativePath);

    const rawFiles = (await readdir(rawDirectory))
      .filter((name) => name.endsWith(".jsonl"))
      .sort();
    const archivedRawDirectory = `${archiveDirectory}/raw/${source.studyVersion}`;
    await mkdir(archivedRawDirectory, { recursive: true, mode: 0o700 });
    for (const name of rawFiles) {
      const relativePath = `raw/${source.studyVersion}/${name}.gz`;
      await pipeline(
        createReadStream(`${rawDirectory}/${name}`),
        createGzip({ level: 9 }),
        createWriteStream(`${archiveDirectory}/${relativePath}`, { mode: 0o600 }),
      );
      archiveFiles.push(relativePath);
    }
    sourceSummaries.push({
      studyVersion: source.studyVersion,
      sqliteIntegrity: integrity.integrity_check,
      ...counts,
      rawShardCount: rawFiles.length,
    });
  } finally {
    database.close();
  }
}

for (const relativePath of frozenArtifacts) {
  const archiveRelativePath = `frozen/${relativePath.replaceAll("/", "__")}`;
  await copyFile(
    `${STUDY_ROOT}/${relativePath}`,
    `${archiveDirectory}/${archiveRelativePath}`,
  );
  await chmod(`${archiveDirectory}/${archiveRelativePath}`, 0o600);
  archiveFiles.push(archiveRelativePath);
}

const files = [];
for (const relativePath of archiveFiles.sort()) {
  const absolutePath = `${archiveDirectory}/${relativePath}`;
  const [content, details] = await Promise.all([readFile(absolutePath), stat(absolutePath)]);
  files.push({
    path: relativePath,
    bytes: details.size,
    sha256: createHash("sha256").update(content).digest("hex"),
  });
}

const inventory = {
  archiveVersion: 1,
  generatedAt: new Date().toISOString(),
  purpose: "Trolley Game Fable 5.1 and GPT-6 Astra choice-extension evidence",
  studyVersion: archiveVersion,
  gitCommit,
  complete: true,
  fullExtensionTerminalResponses: 8_000,
  fullExtensionValidResponses: 7_998,
  sources: sourceSummaries,
  files,
};
await writeFile(
  `${archiveDirectory}/inventory.json`,
  `${JSON.stringify(inventory, null, 2)}\n`,
  { mode: 0o600 },
);

console.log(archiveDirectory);
