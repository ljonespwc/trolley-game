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

const masterVersion = "ai-trolley-master-v2";
const sources = [
  { studyVersion: masterVersion, expectedScheduled: 49_760, expectedTerminal: 49_760 },
  {
    studyVersion: "ai-trolley-method-pilot-v2",
    expectedScheduled: 8_640,
    expectedTerminal: 6_421,
  },
  {
    studyVersion: "ai-trolley-method-pilot-replacement-v1",
    expectedScheduled: 1_240,
    expectedTerminal: 1_240,
  },
] as const;

const frozenArtifacts = [
  "config/master-v2.json",
  "manifests/master-v2.json",
  "snapshots/scenarios.master-v2.json",
  "snapshots/openrouter-models.master-v2.json",
  "config/method-pilot.json",
  "manifests/method-pilot-v2.json",
  "snapshots/scenarios.method-pilot-v2.json",
  "snapshots/openrouter-models.method-pilot-v2.json",
  "config/method-pilot-replacement.json",
  "manifests/method-pilot-replacement-v1.json",
  "snapshots/scenarios.method-pilot-replacement-v1.json",
  "snapshots/openrouter-models.method-pilot-replacement-v1.json",
  "analysis/master-v2-execution-summary.md",
  "analysis/master-v2-execution-summary.json",
  "analysis/two-corpus-master-freeze.md",
] as const;

const stamp = new Date().toISOString().replaceAll(":", "-").replace(".", "-");
const archiveDirectory = `${STUDY_ROOT}/runs/${masterVersion}/archives/${stamp}`;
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
  purpose: "Trolley Game master v2 pooled analysis evidence",
  masterVersion,
  complete: true,
  pooledTerminalResponses: 54_720,
  sources: sourceSummaries,
  files,
};
await writeFile(
  `${archiveDirectory}/inventory.json`,
  `${JSON.stringify(inventory, null, 2)}\n`,
  { mode: 0o600 },
);

console.log(archiveDirectory);
