import { readFile } from "node:fs/promises";

import {
  OPENROUTER_BASE_URL,
  STUDY_ROOT,
  getPromptContractHash,
  getRenderedPromptHash,
  loadStudyConfig,
  verifyCatalogSnapshot,
  verifyOpenRouterSnapshot,
  verifyRunManifest,
  type CatalogSnapshot,
  type OpenRouterSnapshot,
  type RunManifest,
} from "../src/core";
import { buildOpenRouterRequest } from "../src/openrouter";

type KeyMetadata = {
  data?: {
    limit?: number | null;
    usage?: number;
    limit_remaining?: number | null;
    is_free_tier?: boolean;
  };
};

async function loadJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

async function main(): Promise<void> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is required for authenticated preflight");
  const [config, manifest, catalog, models] = await Promise.all([
    loadStudyConfig(),
    loadJson<RunManifest>(`${STUDY_ROOT}/manifests/plumbing-pilot-v3.json`),
    loadJson<CatalogSnapshot>(`${STUDY_ROOT}/snapshots/scenarios.plumbing-pilot-v3.json`),
    loadJson<OpenRouterSnapshot>(
      `${STUDY_ROOT}/snapshots/openrouter-models.plumbing-pilot-v3.json`,
    ),
  ]);
  verifyRunManifest(manifest);
  verifyCatalogSnapshot(catalog);
  verifyOpenRouterSnapshot(models);
  if (manifest.promptContractHash !== getPromptContractHash(config.models)) {
    throw new Error("Manifest prompt contract does not match current code");
  }
  if (manifest.catalogHash !== catalog.catalogHash) {
    throw new Error("Manifest does not reference the loaded catalog snapshot");
  }
  if (manifest.modelSnapshotHash !== models.snapshotHash) {
    throw new Error("Manifest does not reference the loaded model snapshot");
  }

  const keyResponse = await fetch(`${OPENROUTER_BASE_URL}/key`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(30_000),
  });
  if (!keyResponse.ok) throw new Error(`OpenRouter key preflight failed (${keyResponse.status})`);
  const keyMetadata = (await keyResponse.json()) as KeyMetadata;

  for (const request of manifest.requests) {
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
      throw new Error(`Missing request dependency: ${request.logicalKey}`);
    }
    const body = buildOpenRouterRequest(request, condition, scenario, modelSnapshot);
    if (
      condition.outputStrategy === "json_schema" &&
      (!body.response_format || typeof body.response_format !== "object")
    ) {
      throw new Error("JSON-schema output contract missing from a prepared request");
    }
    if (
      condition.outputStrategy === "tool_call" &&
      (!Array.isArray(body.tools) || !body.tool_choice)
    ) {
      throw new Error("Tool-call output contract missing from a prepared request");
    }
    if (
      getRenderedPromptHash(
        request.arm,
        scenario,
        request.presentationOrder,
        condition.outputStrategy,
      ) !==
      request.promptHash
    ) {
      throw new Error(`Rendered prompt hash mismatch: ${request.logicalKey}`);
    }
  }

  for (const condition of config.models) {
    const snapshot = models.models.find(
      (candidate) => candidate.conditionId === condition.conditionId,
    );
    if (!snapshot || snapshot.eligibleProviderEndpoints.length === 0) {
      throw new Error(`No frozen zero-retention provider: ${condition.conditionId}`);
    }
  }

  console.log("OpenRouter authentication: valid.");
  console.log(
    `Key limit: ${keyMetadata.data?.limit == null ? "provider did not report" : `$${keyMetadata.data.limit.toFixed(2)}`}.`,
  );
  console.log(
    `Key remaining: ${keyMetadata.data?.limit_remaining == null ? "provider did not report" : `$${keyMetadata.data.limit_remaining.toFixed(2)}`}.`,
  );
  const frozenProviders = [
    ...new Set(
      models.models.flatMap((model) =>
        model.eligibleProviderEndpoints.map((endpoint) => String(endpoint.provider_name)),
      ),
    ),
  ];
  console.log(`Frozen eligible ZDR providers: ${frozenProviders.join(", ")}.`);
  console.log(`Prepared request bodies validated: ${manifest.requests.length}.`);
  console.log("No chat-completion or other paid model request was sent.");
}

await main();
