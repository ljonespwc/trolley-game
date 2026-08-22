import { mkdir, writeFile } from "node:fs/promises";

import {
  OPENROUTER_BASE_URL,
  STUDY_ROOT,
  buildCatalogSnapshot,
  buildRunManifest,
  loadStudyConfig,
  sha256,
  type OpenRouterModelSnapshot,
  type OpenRouterSnapshot,
} from "../src/core";

type ApiList<T> = { data: T[] };
type ApiModel = Record<string, unknown> & {
  id: string;
  supported_parameters?: string[];
};
type ApiEndpointResponse = {
  data?: { endpoints?: Array<Record<string, unknown> & { provider_name?: string }> };
};
type ApiProvider = {
  name: string;
  displayName: string;
  slug: string;
  dataPolicy?: {
    training?: boolean;
    retainsPrompts?: boolean;
    retentionDays?: number;
  };
};

function prettyJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`OpenRouter metadata request failed (${response.status})`);
  return (await response.json()) as T;
}

function normalizeModel(model: ApiModel): Record<string, unknown> {
  return {
    id: model.id,
    name: model.name,
    created: model.created,
    context_length: model.context_length,
    architecture: model.architecture,
    pricing: model.pricing,
    top_provider: model.top_provider,
    supported_parameters: model.supported_parameters ?? [],
  };
}

function normalizeEndpoint(endpoint: Record<string, unknown>): Record<string, unknown> {
  return {
    tag: endpoint.tag,
    provider_name: endpoint.provider_name,
    name: endpoint.name,
    model_id: endpoint.model_id,
    model_name: endpoint.model_name,
    status: endpoint.status,
    quantization: endpoint.quantization,
    context_length: endpoint.context_length,
    max_prompt_tokens: endpoint.max_prompt_tokens,
    max_completion_tokens: endpoint.max_completion_tokens,
    pricing: endpoint.pricing,
    supported_parameters: endpoint.supported_parameters,
    supports_implicit_caching: endpoint.supports_implicit_caching,
  };
}

async function snapshotModels(now: Date): Promise<OpenRouterSnapshot> {
  const config = await loadStudyConfig();
  const [catalog, providerCatalog] = await Promise.all([
    fetchJson<ApiList<ApiModel>>(`${OPENROUTER_BASE_URL}/models`),
    fetchJson<ApiList<ApiProvider>>("https://openrouter.ai/api/frontend/v1/all-providers"),
  ]);
  const models: OpenRouterModelSnapshot[] = [];

  for (const condition of config.models) {
    const model = catalog.data.find((candidate) => candidate.id === condition.modelId);
    if (!model) throw new Error(`OpenRouter model is unavailable: ${condition.modelId}`);
    const supported = new Set(model.supported_parameters ?? []);
    const outputParameters =
      condition.outputStrategy === "json_schema"
        ? ["response_format", "structured_outputs"]
        : ["tools", "tool_choice"];
    for (const required of [...outputParameters, condition.tokenLimitParameter]) {
      if (!supported.has(required)) {
        throw new Error(`${condition.modelId} does not advertise ${required}`);
      }
    }
    if (condition.temperature !== null && !supported.has("temperature")) {
      throw new Error(`${condition.modelId} does not advertise temperature`);
    }

    const endpointResponse = await fetchJson<ApiEndpointResponse>(
      `${OPENROUTER_BASE_URL}/models/${condition.modelId}/endpoints`,
    );
    const requiredEndpointParameters = new Set([
      ...outputParameters,
      condition.tokenLimitParameter,
    ]);
    const eligibleProviderEndpoints = (endpointResponse.data?.endpoints ?? [])
      .filter((endpoint) => Number(endpoint.status) === 0)
      .filter((endpoint) => {
        const supported = new Set(
          Array.isArray(endpoint.supported_parameters)
            ? endpoint.supported_parameters.map(String)
            : [],
        );
        return [...requiredEndpointParameters].every((parameter) => supported.has(parameter));
      })
      .map((endpoint) => ({
        endpoint,
        provider: providerCatalog.data.find(
          (candidate) => candidate.displayName === endpoint.provider_name,
        ),
      }))
      .filter(
        (candidate): candidate is { endpoint: Record<string, unknown>; provider: ApiProvider } =>
          candidate.provider !== undefined &&
          candidate.provider.dataPolicy?.training === false &&
          candidate.provider.dataPolicy?.retainsPrompts === false,
      )
      .map(({ endpoint, provider }) => ({
        ...normalizeEndpoint(endpoint),
        provider_slug: provider.slug,
        provider_data_policy: {
          training: provider.dataPolicy?.training,
          retains_prompts: provider.dataPolicy?.retainsPrompts,
          ...(provider.dataPolicy?.retentionDays === undefined
            ? {}
            : { retention_days: provider.dataPolicy.retentionDays }),
        },
      }));
    if (eligibleProviderEndpoints.length === 0) {
      throw new Error(`${condition.modelId} has no compatible zero-retention endpoint`);
    }
    models.push({
      conditionId: condition.conditionId,
      requestedModelId: condition.modelId,
      displayName: condition.displayName,
      routingPolicy: "zero-data-retention",
      model: normalizeModel(model),
      eligibleProviderEndpoints,
    });
  }

  const snapshotBase = {
    snapshotVersion: 1 as const,
    generatedAt: now.toISOString(),
    source: `${OPENROUTER_BASE_URL}/models and per-model /endpoints`,
    models,
  };
  return { ...snapshotBase, snapshotHash: sha256(snapshotBase) };
}

async function main(): Promise<void> {
  const now = new Date();
  const config = await loadStudyConfig();
  const catalog = buildCatalogSnapshot(now);
  const models = await snapshotModels(now);
  const manifest = buildRunManifest(config, catalog, models, now);

  await Promise.all([
    mkdir(`${STUDY_ROOT}/snapshots`, { recursive: true }),
    mkdir(`${STUDY_ROOT}/manifests`, { recursive: true }),
  ]);
  await Promise.all([
    writeFile(
      `${STUDY_ROOT}/snapshots/scenarios.plumbing-pilot-v3.json`,
      prettyJson(catalog),
    ),
    writeFile(
      `${STUDY_ROOT}/snapshots/openrouter-models.plumbing-pilot-v3.json`,
      prettyJson(models),
    ),
    writeFile(
      `${STUDY_ROOT}/manifests/plumbing-pilot-v3.json`,
      prettyJson(manifest),
    ),
  ]);

  const armCounts = Object.groupBy(manifest.requests, (request) => request.arm);
  const orderCounts = Object.groupBy(
    manifest.requests,
    (request) => `${request.arm}:${request.presentationOrder}`,
  );
  console.log(`Prepared ${manifest.requests.length} immutable logical requests.`);
  console.log(
    `Arms: choice=${armCounts.choice?.length ?? 0}, forecast=${armCounts.forecast?.length ?? 0}.`,
  );
  console.log(
    `Order: choice canonical=${orderCounts["choice:canonical"]?.length ?? 0}, choice reversed=${orderCounts["choice:reversed"]?.length ?? 0}, forecast canonical=${orderCounts["forecast:canonical"]?.length ?? 0}, forecast reversed=${orderCounts["forecast:reversed"]?.length ?? 0}.`,
  );
  console.log(`Projected maximum token cost: $${manifest.projectedMaxCostUsd.toFixed(4)}.`);
  console.log(`Hard runner ceiling: $${manifest.maxSpendUsd.toFixed(2)}.`);
  console.log(`Manifest hash: ${manifest.manifestHash}`);
}

await main();
