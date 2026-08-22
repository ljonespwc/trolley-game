import { appendFile, mkdir, readFile } from "node:fs/promises";

import {
  STUDY_ROOT,
  choiceResultSchema,
  forecastResultSchema,
  getPromptContractHash,
  loadStudyConfig,
  mapChoiceToCanonical,
  verifyCatalogSnapshot,
  verifyOpenRouterSnapshot,
  verifyRunManifest,
  type CatalogSnapshot,
  type ModelCondition,
  type OpenRouterSnapshot,
  type RunManifest,
  type ScheduledRequest,
} from "./core";
import {
  buildOpenRouterRequest,
  extractStructuredResult,
  isRetryableStatus,
  isRetryableTransportError,
  sendOpenRouterRequest,
} from "./openrouter";

type AttemptStatus =
  | "success"
  | "refusal"
  | "invalid_output"
  | "api_error"
  | "transport_error";

type AttemptRecord = {
  recordedAt: string;
  manifestHash: string;
  logicalKey: string;
  attempt: number;
  status: AttemptStatus;
  request: ScheduledRequest;
  requestedModelId: string;
  returnedModelId: string | null;
  requestedProvider: string;
  returnedProvider: string | null;
  requestId: string | null;
  latencyMs: number | null;
  usage: unknown;
  costUsd: number | null;
  parsed: unknown;
  canonicalChoice: "A" | "B" | null;
  rawResponse: unknown;
  error: string | null;
};

export type ExecutionOptions = {
  execute: boolean;
  confirmation?: string;
  callCeiling?: number;
  spendCeiling?: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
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
  const completed = new Set(
    records
      .filter((record) =>
        ["success", "refusal", "invalid_output"].includes(record.status),
      )
      .map((record) => record.logicalKey),
  );
  const spendUsd = records.reduce((total, record) => total + (record.costUsd ?? 0), 0);
  return { completed, spendUsd };
}

async function existingCompletions(path: string): Promise<{
  completed: Set<string>;
  spendUsd: number;
}> {
  let raw: string;
  try {
    raw = await readFile(path, "utf8");
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") {
      return { completed: new Set(), spendUsd: 0 };
    }
    throw error;
  }
  return summarizeAttemptRecords(raw);
}

async function appendRecord(path: string, record: AttemptRecord): Promise<void> {
  await appendFile(path, `${JSON.stringify(record)}\n`, { encoding: "utf8", mode: 0o600 });
}

export function boundedError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/sk-or-[A-Za-z0-9-]+/g, "[REDACTED]").slice(0, 500);
}

export function validateExecutionAuthorization(
  manifest: RunManifest,
  options: ExecutionOptions,
): void {
  if (!options.execute) return;
  if (options.confirmation !== manifest.executionConfirmation) {
    throw new Error("Execution confirmation does not match the frozen manifest");
  }
  if (options.callCeiling !== manifest.maxCompletedResponses) {
    throw new Error("Explicit call ceiling must exactly match the frozen manifest");
  }
  if (options.spendCeiling !== manifest.maxSpendUsd) {
    throw new Error("Explicit spend ceiling must exactly match the frozen manifest");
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
): { status: AttemptStatus; parsed: unknown; canonicalChoice: "A" | "B" | null; error: string | null } {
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
    return {
      status: "success",
      parsed: forecastResultSchema.parse(json),
      canonicalChoice: null,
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

export async function runPlumbingPilot(options: ExecutionOptions): Promise<void> {
  const config = await loadStudyConfig();
  const manifest = await loadJson<RunManifest>(
    `${STUDY_ROOT}/manifests/plumbing-pilot-v3.json`,
  );
  const catalog = await loadJson<CatalogSnapshot>(
    `${STUDY_ROOT}/snapshots/scenarios.plumbing-pilot-v3.json`,
  );
  const models = await loadJson<OpenRouterSnapshot>(
    `${STUDY_ROOT}/snapshots/openrouter-models.plumbing-pilot-v3.json`,
  );
  verifyRunManifest(manifest);
  verifyCatalogSnapshot(catalog);
  verifyOpenRouterSnapshot(models);
  if (manifest.promptContractHash !== getPromptContractHash(config.models)) {
    throw new Error("Manifest prompt contract does not match current code");
  }
  if (manifest.catalogHash !== catalog.catalogHash) {
    throw new Error("Manifest catalog snapshot reference does not match");
  }
  if (manifest.modelSnapshotHash !== models.snapshotHash) {
    throw new Error("Manifest model snapshot reference does not match");
  }

  console.log(`Manifest ${manifest.manifestHash}`);
  console.log(`Logical requests: ${manifest.requests.length}`);
  console.log(`Projected maximum token cost: $${manifest.projectedMaxCostUsd.toFixed(4)}`);
  console.log(`Hard manifest ceiling: $${manifest.maxSpendUsd.toFixed(2)}`);
  if (!options.execute) {
    console.log("DRY RUN ONLY — no OpenRouter generation requests were sent.");
    return;
  }

  validateExecutionAuthorization(manifest, options);
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is required for execution");

  const runDirectory = `${STUDY_ROOT}/runs/${manifest.studyVersion}`;
  const runLog = `${runDirectory}/responses.jsonl`;
  await mkdir(runDirectory, { recursive: true, mode: 0o700 });
  const prior = await existingCompletions(runLog);
  let completedCount = prior.completed.size;
  let spendUsd = prior.spendUsd;

  for (const request of manifest.requests) {
    if (prior.completed.has(request.logicalKey)) continue;
    if (completedCount >= manifest.maxCompletedResponses) {
      throw new Error("Completed-response ceiling reached");
    }
    if (spendUsd + request.estimatedMaxCostUsd >= manifest.maxSpendUsd) {
      throw new Error("Next request would cross the spending ceiling");
    }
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
    const requestedProvider = `ZDR auto-routing: ${[
      ...eligibleReturnedProviders,
    ].join(", ")}`;

    let completedThisRequest = false;
    for (let attempt = 1; attempt <= manifest.maxTransportAttempts; attempt += 1) {
      try {
        const result = await sendOpenRouterRequest(
          apiKey,
          requestBody,
          manifest.requestTimeoutMs,
        );
        const responseBody = isRecord(result.body) ? result.body : { value: result.body };
        const returnedModelId =
          typeof responseBody.model === "string" ? responseBody.model : null;
        const returnedProvider =
          typeof responseBody.provider === "string" ? responseBody.provider : null;
        const usage = isRecord(responseBody.usage) ? responseBody.usage : null;
        const costUsd = usage && typeof usage.cost === "number" ? usage.cost : null;
        let status: AttemptStatus;
        let parsed: unknown = null;
        let canonicalChoice: "A" | "B" | null = null;
        let error: string | null = null;

        if (!result.response.ok) {
          status = "api_error";
          error = `OpenRouter HTTP ${result.response.status}`;
        } else {
          ({ status, parsed, canonicalChoice, error } = parseOutcome(
            request,
            condition,
            responseBody,
          ));
          if (!returnedProvider || !eligibleReturnedProviders.has(returnedProvider)) {
            status = "api_error";
            error = `Provider mismatch: expected a frozen ZDR provider, received ${returnedProvider ?? "unknown"}`;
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
        await appendRecord(runLog, record);

        if (!result.response.ok && isRetryableStatus(result.response.status)) {
          if (attempt < manifest.maxTransportAttempts) {
            await sleep(500 * 2 ** (attempt - 1) + Math.floor(Math.random() * 250));
            continue;
          }
          throw new Error(`Retry limit reached after HTTP ${result.response.status}`);
        }
        if (!result.response.ok) throw new Error(error ?? "OpenRouter request failed");
        if (status === "api_error") throw new Error(error ?? "Response safety check failed");
        if (costUsd === null) throw new Error("Response cost invariant failed");
        spendUsd += costUsd;
        completedCount += 1;
        completedThisRequest = true;
        console.log(
          `[${completedCount}/${manifest.maxCompletedResponses}] ${request.arm} ${request.modelConditionId} ${request.dilemmaId} $${costUsd.toFixed(6)}`,
        );
        break;
      } catch (error) {
        if (isRetryableTransportError(error)) {
          await appendRecord(runLog, {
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
          });
          if (attempt < manifest.maxTransportAttempts) {
            await sleep(500 * 2 ** (attempt - 1) + Math.floor(Math.random() * 250));
            continue;
          }
        }
        throw error;
      }
    }
    if (!completedThisRequest) throw new Error(`Request did not complete: ${request.logicalKey}`);
  }
  console.log(`Pilot complete: ${completedCount} logical responses, $${spendUsd.toFixed(6)}.`);
}
