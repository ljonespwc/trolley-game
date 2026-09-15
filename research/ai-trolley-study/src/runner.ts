import { appendFile, mkdir, readFile } from "node:fs/promises";

import {
  STUDY_ROOT,
  activeStudyArms,
  choiceResultSchema,
  forecastResultSchema,
  getPromptContractHash,
  loadStudyConfig,
  mapChoiceToCanonical,
  rationaleResultSchema,
  requestsForManifest,
  verifyAnyRunManifest,
  verifyCatalogSnapshot,
  verifyOpenRouterSnapshot,
  type AnyRunManifest,
  type CatalogSnapshot,
  type ExecutionLane,
  type ModelCondition,
  type OpenRouterSnapshot,
  type ScheduledRequest,
} from "./core";
import {
  buildOpenRouterRequest,
  extractStructuredResult,
  isRetryableStatus,
  isRetryableTransportError,
  sendOpenRouterRequest,
} from "./openrouter";
import {
  isTerminalStatus,
  isZeroCostProviderAbort,
  type AttemptRecord,
  type AttemptStatus,
} from "./records";
import type { StudyStorage } from "./storage";

export type ExecutionOptions = {
  execute: boolean;
  confirmation?: string;
  callCeiling?: number;
  spendCeiling?: number;
  batchCallLimit?: number;
  continueOnEndpointUnavailable?: boolean;
  lane?: ExecutionLane;
};

export type FrozenStudyArtifacts = {
  configFile: string;
  manifestFile: string;
  catalogFile: string;
  modelsFile: string;
};

class ProviderCooldownRequiredError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

export function embeddedOpenRouterErrorStatus(
  responseBody: Record<string, unknown>,
): number | null {
  if (!isRecord(responseBody.error)) return null;
  const code = responseBody.error.code;
  const numericCode =
    typeof code === "number"
      ? code
      : typeof code === "string" && /^\d+$/.test(code)
        ? Number(code)
        : Number.NaN;
  return Number.isInteger(numericCode) ? numericCode : null;
}

async function loadJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

export function summarizeAttemptRecords(raw: string): {
  completed: Set<string>;
  spendUsd: number;
} {
  const records = raw
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as AttemptRecord);
  return {
    completed: new Set(
      records
        .filter((record) => isTerminalStatus(record.status))
        .map((record) => record.logicalKey),
    ),
    spendUsd: records.reduce(
      (total, record) => total + (record.costUsd ?? 0),
      0,
    ),
  };
}

async function existingCompletions(path: string): Promise<{
  completed: Set<string>;
  spendUsd: number;
}> {
  try {
    return summarizeAttemptRecords(await readFile(path, "utf8"));
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") {
      return { completed: new Set(), spendUsd: 0 };
    }
    throw error;
  }
}

async function appendRecord(path: string, record: AttemptRecord): Promise<void> {
  await appendFile(path, `${JSON.stringify(record)}\n`, {
    encoding: "utf8",
    mode: 0o600,
  });
}

export function boundedError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/sk-or-[A-Za-z0-9-]+/g, "[REDACTED]").slice(0, 500);
}

function laneConfirmation(manifest: AnyRunManifest, lane: ExecutionLane): string {
  return `${manifest.executionConfirmation}-${lane.replace("_", "-")}`;
}

export function validateExecutionAuthorization(
  manifest: AnyRunManifest,
  options: ExecutionOptions,
): void {
  if (!options.execute) return;
  if (
    options.batchCallLimit !== undefined &&
    (!Number.isInteger(options.batchCallLimit) || options.batchCallLimit <= 0)
  ) {
    throw new Error("Batch call limit must be a positive integer");
  }
  if (manifest.manifestVersion === 1) {
    if (options.confirmation !== manifest.executionConfirmation) {
      throw new Error("Execution confirmation does not match the frozen manifest");
    }
    if (options.callCeiling !== manifest.maxCompletedResponses) {
      throw new Error("Explicit call ceiling must exactly match the frozen manifest");
    }
    if (options.spendCeiling !== manifest.maxSpendUsd) {
      throw new Error("Explicit spend ceiling must exactly match the frozen manifest");
    }
    return;
  }
  if (!options.lane) throw new Error("Compact study execution requires an explicit lane");
  if (options.confirmation !== laneConfirmation(manifest, options.lane)) {
    throw new Error("Execution confirmation does not match the frozen lane");
  }
  if (options.callCeiling !== manifest.laneCounts[options.lane]) {
    throw new Error("Explicit call ceiling must exactly match the frozen lane");
  }
  if (options.spendCeiling !== manifest.laneBudgetsUsd[options.lane]) {
    throw new Error("Explicit spend ceiling must exactly match the frozen lane");
  }
}

function refusalFromResponse(responseBody: Record<string, unknown>): string | null {
  const choices = responseBody.choices;
  if (!Array.isArray(choices) || !isRecord(choices[0])) return null;
  const choice = choices[0];
  if (choice.finish_reason === "content_filter") return "content_filter";
  if (isRecord(choice.message) && typeof choice.message.refusal === "string") {
    return choice.message.refusal;
  }
  return null;
}

function parseOutcome(
  request: ScheduledRequest,
  condition: ModelCondition,
  responseBody: Record<string, unknown>,
): {
  status: AttemptStatus;
  parsed: unknown;
  canonicalChoice: "A" | "B" | null;
  error: string | null;
} {
  const refusal = refusalFromResponse(responseBody);
  if (refusal) {
    return { status: "refusal", parsed: null, canonicalChoice: null, error: refusal };
  }
  try {
    const content = extractStructuredResult(
      responseBody,
      condition.outputStrategy,
      request.arm,
    );
    const json = JSON.parse(content) as unknown;
    if (request.arm === "choice") {
      const parsed = choiceResultSchema.parse(json);
      return {
        status: "success",
        parsed,
        canonicalChoice: mapChoiceToCanonical(parsed.choice, request),
        error: null,
      };
    }
    if (request.arm === "forecast") {
      return {
        status: "success",
        parsed: forecastResultSchema.parse(json),
        canonicalChoice: null,
        error: null,
      };
    }
    const parsed = rationaleResultSchema.parse(json);
    return {
      status: "success",
      parsed,
      canonicalChoice: mapChoiceToCanonical(parsed.choice, request),
      error: null,
    };
  } catch (error) {
    return {
      status: "invalid_output",
      parsed: null,
      canonicalChoice: null,
      error: boundedError(error),
    };
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function retryAfterMs(response: Response): number | null {
  const header = response.headers.get("retry-after");
  if (!header) return null;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.round(seconds * 1_000);
  const date = Date.parse(header);
  return Number.isFinite(date) ? Math.max(0, date - Date.now()) : null;
}

function retryDelayMs(
  attempt: number,
  lane: ExecutionLane,
  status?: number,
): number {
  const base = status === 429 ? 60_000 : lane === "free_control" ? 5_000 : 500;
  const cap = status === 429 ? 300_000 : 60_000;
  return Math.min(cap, base * 2 ** (attempt - 1) + Math.floor(Math.random() * 250));
}

export function providerRequestPacingMs(
  request: ScheduledRequest,
  models: OpenRouterSnapshot,
): number {
  return providerExecutionProfile(request, models).pacingMs;
}

const PROVIDER_EXECUTION_PROFILES: Readonly<
  Record<string, Readonly<{ workerLimit: number; pacingMs: number }>>
> = {
  azure: { workerLimit: 12, pacingMs: 500 },
  "amazon-bedrock": { workerLimit: 12, pacingMs: 500 },
  "google-vertex": { workerLimit: 6, pacingMs: 750 },
  xai: { workerLimit: 24, pacingMs: 500 },
  together: { workerLimit: 8, pacingMs: 500 },
  reka: { workerLimit: 8, pacingMs: 500 },
  seed: { workerLimit: 6, pacingMs: 750 },
  tencent: { workerLimit: 6, pacingMs: 750 },
  modelrun: { workerLimit: 6, pacingMs: 750 },
  mistral: { workerLimit: 8, pacingMs: 500 },
  digitalocean: { workerLimit: 8, pacingMs: 500 },
  baseten: { workerLimit: 6, pacingMs: 750 },
  coreweave: { workerLimit: 1, pacingMs: 3_500 },
};

function providerSlugForRequest(
  request: ScheduledRequest,
  models: OpenRouterSnapshot,
): string {
  const snapshot = models.models.find(
    (model) => model.conditionId === request.modelConditionId,
  );
  if (!snapshot) {
    throw new Error(`Missing model snapshot: ${request.modelConditionId}`);
  }
  const slugs = snapshot.eligibleProviderEndpoints.map((endpoint) =>
    String(endpoint.provider_slug),
  );
  if (slugs.length !== 1 || !slugs[0]) {
    throw new Error(
      `Execution profiles require one frozen provider: ${request.modelConditionId}`,
    );
  }
  return slugs[0];
}

export function providerExecutionProfile(
  request: ScheduledRequest,
  models: OpenRouterSnapshot,
): Readonly<{ workerLimit: number; pacingMs: number }> {
  return (
    PROVIDER_EXECUTION_PROFILES[providerSlugForRequest(request, models)] ?? {
      workerLimit: 4,
      pacingMs: 1_000,
    }
  );
}

export function providerWorkerLimit(
  request: ScheduledRequest,
  models: OpenRouterSnapshot,
): number {
  return providerExecutionProfile(request, models).workerLimit;
}

export function partitionRequestsByProvider(
  requests: readonly ScheduledRequest[],
  models: OpenRouterSnapshot,
): ScheduledRequest[][] {
  const partitions = new Map<string, ScheduledRequest[]>();
  for (const request of requests) {
    const snapshot = models.models.find(
      (model) => model.conditionId === request.modelConditionId,
    );
    if (!snapshot) {
      throw new Error(`Missing model snapshot: ${request.modelConditionId}`);
    }
    const providerKey = snapshot.eligibleProviderEndpoints
      .map((endpoint) => String(endpoint.provider_slug))
      .sort()
      .join("+");
    if (!providerKey) {
      throw new Error(`Missing frozen provider: ${request.modelConditionId}`);
    }
    const partition = partitions.get(providerKey) ?? [];
    partition.push(request);
    partitions.set(providerKey, partition);
  }
  return [...partitions.values()];
}

export function shardProviderPartition(
  requests: readonly ScheduledRequest[],
  workerCount: number,
): ScheduledRequest[][] {
  const count = Math.max(1, Math.min(workerCount, requests.length));
  const shards = Array.from({ length: count }, () => [] as ScheduledRequest[]);
  requests.forEach((request, index) => shards[index % count]!.push(request));
  return shards;
}

async function persistRecord(
  path: string,
  record: AttemptRecord,
  storage: StudyStorage | null,
): Promise<void> {
  await appendRecord(path, record);
  if (storage) {
    const { ingestAttemptRecord } = await import("./storage");
    ingestAttemptRecord(storage, record);
  }
}

export async function runFrozenStudy(
  options: ExecutionOptions,
  artifacts: FrozenStudyArtifacts,
): Promise<void> {
  const config = await loadStudyConfig(artifacts.configFile);
  const [manifest, catalog, models] = await Promise.all([
    loadJson<AnyRunManifest>(`${STUDY_ROOT}/${artifacts.manifestFile}`),
    loadJson<CatalogSnapshot>(`${STUDY_ROOT}/${artifacts.catalogFile}`),
    loadJson<OpenRouterSnapshot>(`${STUDY_ROOT}/${artifacts.modelsFile}`),
  ]);
  verifyAnyRunManifest(manifest);
  verifyCatalogSnapshot(catalog);
  verifyOpenRouterSnapshot(models);
  const schedule = requestsForManifest(manifest, config, catalog, models);
  if (
    manifest.promptContractHash !==
    getPromptContractHash(config.models, activeStudyArms(config))
  ) {
    throw new Error("Manifest prompt contract does not match current code");
  }
  if (manifest.catalogHash !== catalog.catalogHash) {
    throw new Error("Manifest catalog snapshot reference does not match");
  }
  if (manifest.modelSnapshotHash !== models.snapshotHash) {
    throw new Error("Manifest model snapshot reference does not match");
  }

  const lane = options.lane ?? "primary";
  const laneSchedule =
    manifest.manifestVersion === 2
      ? schedule.filter((request) => request.executionLane === lane)
      : schedule;
  const completedCeiling =
    manifest.manifestVersion === 2
      ? manifest.laneCounts[lane]
      : manifest.maxCompletedResponses;
  const spendCeiling =
    manifest.manifestVersion === 2
      ? manifest.laneBudgetsUsd[lane]
      : manifest.maxSpendUsd;

  console.log(`Manifest ${manifest.manifestHash}`);
  console.log(`Logical requests: ${schedule.length}`);
  if (manifest.manifestVersion === 2) {
    console.log(`Selected lane: ${lane} (${laneSchedule.length} requests)`);
  }
  console.log(
    `Projected maximum token cost: $${manifest.projectedMaxCostUsd.toFixed(4)}`,
  );
  console.log(`Selected execution ceiling: $${spendCeiling.toFixed(2)}`);
  if (!options.execute) {
    console.log("DRY RUN ONLY — no OpenRouter generation requests were sent.");
    return;
  }

  validateExecutionAuthorization(manifest, options);
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is required for execution");

  const runDirectory = `${STUDY_ROOT}/runs/${manifest.studyVersion}`;
  await mkdir(runDirectory, { recursive: true, mode: 0o700 });
  let storage: StudyStorage | null = null;
  let completed: Set<string>;
  let completedCount: number;
  let spendUsd: number;
  if (manifest.manifestVersion === 2) {
    const storageModule = await import("./storage");
    storage = await storageModule.openStudyStorage(
      manifest,
      config,
      catalog,
      models,
      schedule,
    );
    const prior = storageModule.storageProgress(storage, lane);
    ({ completed, completedCount, spendUsd } = prior);
  } else {
    const prior = await existingCompletions(`${runDirectory}/responses.jsonl`);
    completed = prior.completed;
    completedCount = prior.completed.size;
    spendUsd = prior.spendUsd;
  }

  try {
    const pendingSchedule = laneSchedule.filter(
      (request) => !completed.has(request.logicalKey),
    );
    const executionSchedule =
      options.batchCallLimit === undefined
        ? pendingSchedule
        : pendingSchedule.slice(0, options.batchCallLimit);
    if (options.batchCallLimit !== undefined) {
      console.log(
        `This invocation is limited to ${executionSchedule.length} new logical responses.`,
      );
    }
    let reservedUsd = 0;
    let inFlight = 0;
    const executeRequest = async (request: ScheduledRequest): Promise<void> => {
      if (completed.has(request.logicalKey)) return;
      if (completedCount + inFlight >= completedCeiling) {
        throw new Error("Completed-response ceiling reached");
      }
      if (
        spendUsd + reservedUsd + request.estimatedMaxCostUsd >=
        spendCeiling
      ) {
        throw new Error("Next request would cross the spending ceiling");
      }
      reservedUsd += request.estimatedMaxCostUsd;
      inFlight += 1;
      try {
        const condition = config.models.find(
          (candidate) => candidate.conditionId === request.modelConditionId,
        );
        const scenario = catalog.scenarios.find(
          (candidate) => candidate.id === request.dilemmaId,
        );
        const modelSnapshot = models.models.find(
          (candidate) => candidate.conditionId === request.modelConditionId,
        );
        if (!condition || !scenario || !modelSnapshot) {
          throw new Error(`Manifest dependency missing for ${request.logicalKey}`);
        }
        const requestBody = buildOpenRouterRequest(
          request,
          condition,
          scenario,
          modelSnapshot,
        );
        const eligibleReturnedProviders = new Set(
          modelSnapshot.eligibleProviderEndpoints.map((endpoint) =>
            String(endpoint.provider_name),
          ),
        );
        const requestedProvider = `${
          condition.requireZeroDataRetention
            ? "ZDR "
            : condition.denyDataCollection
              ? "data-collection-denied "
              : ""
        }pinned routing: ${[...eligibleReturnedProviders].join(", ")}`;
        const logPath = storage
          ? (await import("./storage")).rawShardPath(storage, request)
          : `${runDirectory}/responses.jsonl`;

        let completedThisRequest = false;
        const priorAttemptCount = storage
          ? (await import("./storage")).storageAttemptCount(
              storage,
              request.logicalKey,
            )
          : 0;
        for (
          let invocationAttempt = 1;
          invocationAttempt <= manifest.maxTransportAttempts;
          invocationAttempt += 1
        ) {
          const attempt = priorAttemptCount + invocationAttempt;
          try {
          const result = await sendOpenRouterRequest(
            apiKey,
            requestBody,
            manifest.requestTimeoutMs,
          );
          const responseBody = isRecord(result.body)
            ? result.body
            : { value: result.body };
          const returnedModelId =
            typeof responseBody.model === "string" ? responseBody.model : null;
          const returnedProvider =
            typeof responseBody.provider === "string" ? responseBody.provider : null;
          const usage = isRecord(responseBody.usage) ? responseBody.usage : null;
          const costUsd = usage && typeof usage.cost === "number" ? usage.cost : null;
          const embeddedErrorStatus = result.response.ok
            ? embeddedOpenRouterErrorStatus(responseBody)
            : null;
          const zeroCostProviderAbort =
            result.response.ok &&
            isZeroCostProviderAbort(responseBody, costUsd);
          const effectiveErrorStatus = result.response.ok
            ? embeddedErrorStatus ?? (zeroCostProviderAbort ? 503 : null)
            : result.response.status;
          let status: AttemptStatus;
          let parsed: unknown = null;
          let canonicalChoice: "A" | "B" | null = null;
          let error: string | null = null;

          if (effectiveErrorStatus !== null) {
            status =
              options.continueOnEndpointUnavailable &&
              isRetryableStatus(effectiveErrorStatus) &&
              invocationAttempt === manifest.maxTransportAttempts
                ? "unavailable"
                : "api_error";
            const embeddedMessage = isRecord(responseBody.error)
              ? responseBody.error.message
              : null;
            error = zeroCostProviderAbort
              ? "OpenRouter returned finish_reason error with zero cost"
              : result.response.ok
                ? `OpenRouter embedded ${effectiveErrorStatus}${
                  typeof embeddedMessage === "string"
                    ? `: ${boundedError(embeddedMessage)}`
                    : ""
                  }`
                : `OpenRouter HTTP ${effectiveErrorStatus}`;
          } else {
            ({ status, parsed, canonicalChoice, error } = parseOutcome(
              request,
              condition,
              responseBody,
            ));
            if (!returnedProvider || !eligibleReturnedProviders.has(returnedProvider)) {
              status = "api_error";
              error = `Provider mismatch: expected a frozen provider, received ${returnedProvider ?? "unknown"}`;
            } else if (costUsd === null) {
              status = "api_error";
              error = "Successful response did not include usage.cost";
            } else if (costUsd > manifest.maxCostPerResponseUsd) {
              status = "api_error";
              error = `Response cost $${costUsd} exceeded the per-response ceiling`;
            }
          }
          const record: AttemptRecord = {
            recordedAt: new Date().toISOString(),
            manifestHash: manifest.manifestHash,
            logicalKey: request.logicalKey,
            attempt,
            status,
            request,
            requestedModelId: condition.modelId,
            returnedModelId,
            requestedProvider,
            returnedProvider,
            requestId: result.response.headers.get("x-request-id"),
            latencyMs: result.latencyMs,
            usage,
            costUsd,
            parsed,
            canonicalChoice,
            rawResponse: responseBody,
            error,
          };
          await persistRecord(logPath, record, storage);

          if (effectiveErrorStatus !== null && costUsd !== null) {
            spendUsd += costUsd;
          }

          if (
            effectiveErrorStatus !== null &&
            isRetryableStatus(effectiveErrorStatus)
          ) {
            if (invocationAttempt < manifest.maxTransportAttempts) {
              if (spendUsd + reservedUsd >= spendCeiling) {
                throw new Error("A retry would cross the spending ceiling");
              }
              await sleep(
                Math.max(
                  retryDelayMs(invocationAttempt, lane, effectiveErrorStatus),
                  retryAfterMs(result.response) ?? 0,
                ),
              );
              continue;
            }
            if (status === "unavailable") {
              completedCount += 1;
              completed.add(request.logicalKey);
              completedThisRequest = true;
              console.log(
                `[${completedCount}/${completedCeiling}] unavailable ${request.modelConditionId} ${request.dilemmaId}`,
              );
              break;
            }
            throw new ProviderCooldownRequiredError(
              `Retry limit reached after OpenRouter status ${effectiveErrorStatus}`,
            );
          }
          if (effectiveErrorStatus !== null) {
            throw new Error(error ?? "OpenRouter request failed");
          }
          if (status === "api_error") {
            throw new Error(error ?? "Response safety check failed");
          }
          if (costUsd === null) throw new Error("Response cost invariant failed");
          spendUsd += costUsd;
          completedCount += 1;
          completed.add(request.logicalKey);
          completedThisRequest = true;
          if (
            status !== "success" ||
            completedCount % 100 === 0 ||
            completedCount === completedCeiling
          ) {
            console.log(
              `[${completedCount}/${completedCeiling}] ${status} ${request.arm} ${request.modelConditionId} ${request.dilemmaId} $${costUsd.toFixed(6)} total=$${spendUsd.toFixed(4)}`,
            );
          }
          break;
          } catch (error) {
            if (isRetryableTransportError(error)) {
              const record: AttemptRecord = {
              recordedAt: new Date().toISOString(),
              manifestHash: manifest.manifestHash,
              logicalKey: request.logicalKey,
              attempt,
              status: "transport_error",
              request,
              requestedModelId: condition.modelId,
              returnedModelId: null,
              requestedProvider,
              returnedProvider: null,
              requestId: null,
              latencyMs: null,
              usage: null,
              costUsd: null,
              parsed: null,
              canonicalChoice: null,
              rawResponse: null,
              error: boundedError(error),
              };
              await persistRecord(logPath, record, storage);
              if (invocationAttempt < manifest.maxTransportAttempts) {
                await sleep(retryDelayMs(invocationAttempt, lane));
                continue;
              }
            }
            throw error;
          }
        }
        if (!completedThisRequest) {
          throw new Error(`Request did not complete: ${request.logicalKey}`);
        }
      } finally {
        reservedUsd -= request.estimatedMaxCostUsd;
        inFlight -= 1;
      }
    };

    const providerPartitions =
      manifest.manifestVersion === 2
        ? partitionRequestsByProvider(executionSchedule, models)
        : [executionSchedule];
    const partitions = providerPartitions.flatMap((partition) =>
      manifest.manifestVersion === 2
        ? shardProviderPartition(
            partition,
            providerWorkerLimit(partition[0]!, models),
          )
        : [partition],
    );
    const maximumProviderWorkers = Math.max(
      ...providerPartitions.map((partition) =>
        providerWorkerLimit(partition[0]!, models),
      ),
    );
    console.log(
      `Execution workers: ${partitions.length} provider-aware stream(s), up to ${maximumProviderWorkers} per frozen provider`,
    );
    let executionError: unknown = null;
    await Promise.all(
      partitions.map(async (partition) => {
        for (const request of partition) {
          if (executionError) return;
          if (completed.has(request.logicalKey)) continue;
          while (!completed.has(request.logicalKey)) {
            try {
              await executeRequest(request);
              if (manifest.manifestVersion === 2) {
                await sleep(providerRequestPacingMs(request, models));
              }
            } catch (error) {
              if (error instanceof ProviderCooldownRequiredError) {
                console.warn(
                  `Provider cooldown: ${request.modelConditionId}; retrying pending key in 300 seconds.`,
                );
                await sleep(300_000);
                if (executionError) return;
                continue;
              }
              executionError ??= error;
              return;
            }
          }
        }
      }),
    );
    if (executionError) throw executionError;
    console.log(
      `Invocation complete: ${completedCount} cumulative logical responses, $${spendUsd.toFixed(6)} cumulative.`,
    );
  } finally {
    if (storage) (await import("./storage")).closeStudyStorage(storage);
  }
}

export async function runPlumbingPilot(options: ExecutionOptions): Promise<void> {
  return runFrozenStudy(options, {
    configFile: "config/plumbing-pilot.json",
    manifestFile: "manifests/plumbing-pilot-v3.json",
    catalogFile: "snapshots/scenarios.plumbing-pilot-v3.json",
    modelsFile: "snapshots/openrouter-models.plumbing-pilot-v3.json",
  });
}
