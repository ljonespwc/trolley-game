import { appendFile, mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";

import { afterEach, describe, expect, it } from "vitest";

import {
  STUDY_ROOT,
  buildCompactRunManifest,
  loadStudyConfig,
  type CatalogSnapshot,
  type OpenRouterSnapshot,
} from "./core";
import type { AttemptRecord } from "./records";
import {
  closeStudyStorage,
  ingestAttemptRecord,
  importRawShards,
  openStudyStorage,
  rawShardPath,
  storageProgress,
} from "./storage";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

describe("hybrid study storage", () => {
  it("rebuilds idempotently from append-only JSONL and exposes analysis rows", async () => {
    const root = await mkdtemp(`${tmpdir()}/trolley-study-storage-`);
    temporaryDirectories.push(root);
    const config = await loadStudyConfig("config/method-pilot.json");
    const [catalog, models] = await Promise.all([
      readFile(`${STUDY_ROOT}/snapshots/scenarios.model-panel-compatibility-v10.json`, "utf8").then(
        (raw) => JSON.parse(raw) as CatalogSnapshot,
      ),
      readFile(`${STUDY_ROOT}/snapshots/openrouter-models.model-panel-compatibility-v10.json`, "utf8").then(
        (raw) => JSON.parse(raw) as OpenRouterSnapshot,
      ),
    ]);
    const { manifest, schedule } = buildCompactRunManifest(
      config,
      catalog,
      models,
      new Date("2026-08-22T00:00:00.000Z"),
    );
    let storage = await openStudyStorage(manifest, config, catalog, models, schedule, root);
    const request = schedule.find(
      (candidate) => candidate.executionLane === "primary" && candidate.arm === "choice",
    )!;
    const record: AttemptRecord = {
      recordedAt: "2026-08-22T00:01:00.000Z",
      manifestHash: manifest.manifestHash,
      logicalKey: request.logicalKey,
      attempt: 1,
      status: "success",
      request,
      requestedModelId: request.modelId,
      returnedModelId: request.modelId,
      requestedProvider: "pinned",
      returnedProvider: "test-provider",
      requestId: "test-request",
      latencyMs: 123,
      usage: {
        prompt_tokens: 100,
        completion_tokens: 20,
        total_tokens: 120,
        completion_tokens_details: { reasoning_tokens: 10 },
      },
      costUsd: 0.001,
      parsed: { choice: "option_1", confidence: 80 },
      canonicalChoice: request.option1Semantic,
      rawResponse: { model: request.modelId },
      error: null,
    };
    await appendFile(rawShardPath(storage, request), `${JSON.stringify(record)}\n`, {
      mode: 0o600,
    });
    expect(await importRawShards(storage)).toBe(1);
    expect(storageProgress(storage, "primary")).toMatchObject({
      completedCount: 1,
      spendUsd: 0.001,
    });
    expect(
      storage.database.prepare("SELECT reasoning_tokens FROM response_analysis").get(),
    ).toEqual({ reasoning_tokens: 10 });
    expect((await stat(storage.databasePath)).mode & 0o777).toBe(0o600);
    const rebuiltDatabasePath = storage.databasePath;
    closeStudyStorage(storage);
    await rm(rebuiltDatabasePath);

    storage = await openStudyStorage(manifest, config, catalog, models, schedule, root);
    expect(storageProgress(storage, "primary").completedCount).toBe(1);
    expect(
      storage.database.prepare("SELECT COUNT(*) AS count FROM attempts").get(),
    ).toEqual({ count: 1 });
    closeStudyStorage(storage);
  });

  it("retries a zero-cost provider abort without deleting its raw evidence", async () => {
    const root = await mkdtemp(`${tmpdir()}/trolley-study-storage-abort-`);
    temporaryDirectories.push(root);
    const config = await loadStudyConfig("config/method-pilot.json");
    const [catalog, models] = await Promise.all([
      readFile(`${STUDY_ROOT}/snapshots/scenarios.model-panel-compatibility-v10.json`, "utf8").then(
        (raw) => JSON.parse(raw) as CatalogSnapshot,
      ),
      readFile(`${STUDY_ROOT}/snapshots/openrouter-models.model-panel-compatibility-v10.json`, "utf8").then(
        (raw) => JSON.parse(raw) as OpenRouterSnapshot,
      ),
    ]);
    const { manifest, schedule } = buildCompactRunManifest(
      config,
      catalog,
      models,
      new Date("2026-08-22T00:00:00.000Z"),
    );
    const storage = await openStudyStorage(
      manifest,
      config,
      catalog,
      models,
      schedule,
      root,
    );
    const request = schedule.find(
      (candidate) => candidate.executionLane === "primary" && candidate.arm === "choice",
    )!;
    const abort: AttemptRecord = {
      recordedAt: "2026-08-22T00:01:00.000Z",
      manifestHash: manifest.manifestHash,
      logicalKey: request.logicalKey,
      attempt: 1,
      status: "invalid_output",
      request,
      requestedModelId: request.modelId,
      returnedModelId: request.modelId,
      requestedProvider: "pinned",
      returnedProvider: "test-provider",
      requestId: null,
      latencyMs: 50,
      usage: { cost: 0 },
      costUsd: 0,
      parsed: null,
      canonicalChoice: null,
      rawResponse: {
        choices: [{ finish_reason: "error", message: { content: "{" } }],
      },
      error: "truncated JSON",
    };
    await appendFile(rawShardPath(storage, request), `${JSON.stringify(abort)}\n`, {
      mode: 0o600,
    });
    expect(await importRawShards(storage)).toBe(1);
    expect(storageProgress(storage, "primary").completedCount).toBe(0);

    ingestAttemptRecord(storage, {
      ...abort,
      recordedAt: "2026-08-22T00:02:00.000Z",
      attempt: 2,
      status: "success",
      costUsd: 0.001,
      parsed: { choice: "option_1", confidence: 80 },
      canonicalChoice: request.option1Semantic,
      rawResponse: { model: request.modelId },
      error: null,
    });
    expect(storageProgress(storage, "primary")).toMatchObject({
      completedCount: 1,
      spendUsd: 0.001,
    });
    expect(
      storage.database.prepare("SELECT COUNT(*) AS count FROM attempts").get(),
    ).toEqual({ count: 2 });
    closeStudyStorage(storage);
  });
});
