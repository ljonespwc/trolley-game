import { execFile } from "node:child_process";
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
import { promisify } from "node:util";
import { createGzip } from "node:zlib";

import { STUDY_ROOT } from "../src/core";

const execFileAsync = promisify(execFile);
const archiveVersion = "ai-trolley-reasoning-expansion-v1";
const sources = [
  { studyVersion: "ai-trolley-reasoning-treatment-v1", expectedScheduled: 1_000, expectedTerminal: 48 },
  { studyVersion: "ai-trolley-reasoning-treatment-v2", expectedScheduled: 1_000, expectedTerminal: 48 },
  { studyVersion: "ai-trolley-reasoning-treatment-v3", expectedScheduled: 1_000, expectedTerminal: 48 },
  { studyVersion: "ai-trolley-reasoning-treatment-v4", expectedScheduled: 1_000, expectedTerminal: 1_000 },
  { studyVersion: "ai-trolley-reasoning-expansion-new-v1", expectedScheduled: 12_000, expectedTerminal: 12_000 },
  { studyVersion: "ai-trolley-reasoning-expansion-topup-v1", expectedScheduled: 3_000, expectedTerminal: 3_000 },
] as const;
const artifactStems = [
  "reasoning-treatment-v1",
  "reasoning-treatment-v2",
  "reasoning-treatment-v3",
  "reasoning-treatment-v4",
  "reasoning-expansion-new-v1",
  "reasoning-expansion-topup-v1",
] as const;
const frozenArtifacts = [
  ...artifactStems.flatMap((stem) => [
    `config/${stem}.json`,
    `manifests/${stem}.json`,
    `snapshots/scenarios.${stem}.json`,
    `snapshots/openrouter-models.${stem}.json`,
  ]),
  "analysis/reasoning-treatment-v4-summary.md",
  "analysis/reasoning-treatment-v4-summary.json",
  "analysis/reasoning-expansion-v1-summary.md",
  "analysis/reasoning-expansion-v1-summary.json",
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
        (SELECT COUNT(*) FROM attempts) AS attempts
    `).get() as { scheduled: number; terminal: number; attempts: number };
    if (integrity.integrity_check !== "ok") {
      throw new Error(`${source.studyVersion} SQLite integrity is not ok`);
    }
    if (
      counts.scheduled !== source.expectedScheduled ||
      counts.terminal !== source.expectedTerminal
    ) {
      throw new Error(
        `${source.studyVersion} counts changed: ${counts.terminal}/${counts.scheduled}`,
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

const repositoryBundle = "repository.bundle";
await execFileAsync("git", ["bundle", "create", `${archiveDirectory}/${repositoryBundle}`, "HEAD"]);
await chmod(`${archiveDirectory}/${repositoryBundle}`, 0o600);
archiveFiles.push(repositoryBundle);
const { stdout: commitStdout } = await execFileAsync("git", ["rev-parse", "HEAD"]);
const gitCommit = commitStdout.trim();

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
  purpose: "Trolley Game GPT-5.6 and Claude Opus 5 reasoning experiment evidence",
  studyVersion: archiveVersion,
  gitCommit,
  complete: true,
  matchedExperimentTerminalResponses: 16_000,
  matchedExperimentValidResponses: 15_999,
  sources: sourceSummaries,
  files,
};
await writeFile(
  `${archiveDirectory}/inventory.json`,
  `${JSON.stringify(inventory, null, 2)}\n`,
  { mode: 0o600 },
);

console.log(archiveDirectory);
