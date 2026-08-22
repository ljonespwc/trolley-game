import { createHash } from "node:crypto";
import {
  access,
  copyFile,
  mkdir,
  readdir,
  readFile,
  stat,
  writeFile,
} from "node:fs/promises";
import { createReadStream, createWriteStream } from "node:fs";
import { DatabaseSync, backup } from "node:sqlite";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

import { STUDY_ROOT } from "../src/core";

const studyVersion = "ai-trolley-method-pilot-v2";
const runDirectory = `${STUDY_ROOT}/runs/${studyVersion}`;
const databasePath = `${runDirectory}/study.sqlite`;
const rawDirectory = `${runDirectory}/raw`;
await Promise.all([access(databasePath), access(rawDirectory)]);

const database = new DatabaseSync(databasePath);
const stamp = new Date().toISOString().replaceAll(":", "-").replace(".", "-");
const archiveDirectory = `${runDirectory}/archives/${stamp}`;

try {
  const integrity = database.prepare("PRAGMA integrity_check").get() as {
    integrity_check: string;
  };
  const counts = database.prepare(`
    SELECT
      (SELECT COUNT(*) FROM scheduled_requests) AS scheduled,
      (SELECT COUNT(*) FROM responses) AS terminal
  `).get() as { scheduled: number; terminal: number };
  if (integrity.integrity_check !== "ok") {
    throw new Error(`SQLite integrity check failed: ${integrity.integrity_check}`);
  }
  if (counts.scheduled !== 8_640 || counts.terminal !== counts.scheduled) {
    throw new Error(
      `Refusing an incomplete archive: ${counts.terminal}/${counts.scheduled} terminal responses`,
    );
  }
  await mkdir(`${archiveDirectory}/raw`, { recursive: true, mode: 0o700 });
  database.exec("PRAGMA wal_checkpoint(TRUNCATE)");
  await backup(database, `${archiveDirectory}/study.sqlite`);

  const rawFiles = (await readdir(rawDirectory))
    .filter((name) => name.endsWith(".jsonl"))
    .sort();
  for (const name of rawFiles) {
    await pipeline(
      createReadStream(`${rawDirectory}/${name}`),
      createGzip({ level: 9 }),
      createWriteStream(`${archiveDirectory}/raw/${name}.gz`, { mode: 0o600 }),
    );
  }

  const frozenArtifacts = [
    "config/method-pilot.json",
    "manifests/method-pilot-v2.json",
    "snapshots/scenarios.method-pilot-v2.json",
    "snapshots/openrouter-models.method-pilot-v2.json",
  ];
  for (const relativePath of frozenArtifacts) {
    const name = relativePath.replaceAll("/", "__");
    await copyFile(`${STUDY_ROOT}/${relativePath}`, `${archiveDirectory}/${name}`);
  }

  const archiveFiles = [
    "study.sqlite",
    ...frozenArtifacts.map((path) => path.replaceAll("/", "__")),
    ...rawFiles.map((name) => `raw/${name}.gz`),
  ];
  const files = [];
  for (const relativePath of archiveFiles) {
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
    studyVersion,
    complete: true,
    scheduledResponses: counts.scheduled,
    terminalResponses: counts.terminal,
    sqliteIntegrity: integrity.integrity_check,
    files,
  };
  await writeFile(
    `${archiveDirectory}/inventory.json`,
    `${JSON.stringify(inventory, null, 2)}\n`,
    { mode: 0o600 },
  );
  console.log(`Complete verified archive created at ${archiveDirectory}`);
  console.log("The archive is ready for a separately authorized off-machine copy.");
} finally {
  database.close();
}
