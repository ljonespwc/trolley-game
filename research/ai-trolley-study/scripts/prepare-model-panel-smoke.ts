import { mkdir, readFile, writeFile } from "node:fs/promises";

import { z } from "zod";

import {
  OPENROUTER_BASE_URL,
  STUDY_ROOT,
  buildCatalogSnapshotForConfig,
  buildCompactRunManifest,
  buildRunManifest,
  modelConditionSchema,
  sha256,
  studyConfigSchema,
  type OpenRouterModelSnapshot,
  type OpenRouterSnapshot,
} from "../src/core";

type ApiList<T> = { data: T[] };
type ApiModel = Record<string, unknown> & {
  id: string;
  supported_parameters?: string[];
  reasoning?: Record<string, unknown>;
};
type ApiEndpointResponse = {
  data?: { endpoints?: Array<Record<string, unknown> & { provider_name?: string }> };
};
type ApiProvider = {
  displayName: string;
  slug: string;
  dataPolicy?: {
    training?: boolean;
    retainsPrompts?: boolean;
    retentionDays?: number;
  };
};
type ApiZdrEndpoint = {
  model_id: string;
  provider_name: string;
  tag: string;
};

const pinnedConditionSchema = modelConditionSchema.extend({
  panelGroup: z.string().min(1),
  primary: z.boolean(),
  providerName: z.string().min(1),
  providerSlug: z.string().min(1),
  endpointTag: z.string().min(1),
});
type PinnedCondition = z.infer<typeof pinnedConditionSchema>;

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

function requiredParameters(condition: PinnedCondition): string[] {
  return [
    condition.tokenLimitParameter,
    ...(condition.outputStrategy === "json_schema"
      ? ["response_format", "structured_outputs"]
      : condition.outputStrategy === "json_object" ||
          condition.outputStrategy === "json_object_strict"
        ? ["response_format"]
        : ["tools", "tool_choice"]),
    ...(condition.temperature === null ? [] : ["temperature"]),
    ...(condition.reasoningMode === "omit" ||
    condition.reasoningMode === "provider_default"
      ? []
      : ["reasoning"]),
    ...(condition.reasoningEffort ? ["reasoning_effort"] : []),
  ];
}

async function loadPanelConfig(
  configFile: string,
  expectedModelCount: number,
  expectedRunType:
    | "compatibility"
    | "candidate_compatibility"
    | "repair_compatibility"
    | "rationale_compatibility"
    | "reasoning_treatment"
    | "choice_extension"
    | "method"
    | "master",
) {
  const raw = JSON.parse(
    await readFile(`${STUDY_ROOT}/${configFile}`, "utf8"),
  ) as Record<string, unknown>;
  const base = studyConfigSchema.parse(raw);
  if (base.runType !== expectedRunType) {
    throw new Error(`Expected ${expectedRunType} mode in ${configFile}`);
  }
  const models = z
    .array(pinnedConditionSchema)
    .length(expectedModelCount)
    .parse(raw.models);
  return { ...base, models };
}

async function snapshotModels(
  conditions: readonly PinnedCondition[],
  now: Date,
): Promise<OpenRouterSnapshot> {
  const [catalog, providerCatalog, zdrCatalog] = await Promise.all([
    fetchJson<ApiList<ApiModel>>(`${OPENROUTER_BASE_URL}/models`),
    fetchJson<ApiList<ApiProvider>>("https://openrouter.ai/api/frontend/v1/all-providers"),
    fetchJson<ApiList<ApiZdrEndpoint>>(`${OPENROUTER_BASE_URL}/endpoints/zdr`),
  ]);
  const models: OpenRouterModelSnapshot[] = [];

  for (const condition of conditions) {
    const model = catalog.data.find((candidate) => candidate.id === condition.modelId);
    if (!model) throw new Error(`OpenRouter model is unavailable: ${condition.modelId}`);
    const endpointResponse = await fetchJson<ApiEndpointResponse>(
      `${OPENROUTER_BASE_URL}/models/${condition.modelId}/endpoints`,
    );
    const endpoint = (endpointResponse.data?.endpoints ?? []).find(
      (candidate) =>
        Number(candidate.status) === 0 &&
        candidate.provider_name === condition.providerName &&
        candidate.tag === condition.endpointTag,
    );
    if (!endpoint) {
      throw new Error(
        `Pinned endpoint is unavailable: ${condition.modelId} ${condition.endpointTag}`,
      );
    }
    const provider = providerCatalog.data.find(
      (candidate) => candidate.slug === condition.providerSlug,
    );
    if (!provider) throw new Error(`Provider metadata unavailable: ${condition.providerSlug}`);

    const modelSupported = new Set(model.supported_parameters ?? []);
    const endpointSupported = new Set(
      Array.isArray(endpoint.supported_parameters)
        ? endpoint.supported_parameters.map(String)
        : [],
    );
    for (const parameter of requiredParameters(condition)) {
      if (!modelSupported.has(parameter) || !endpointSupported.has(parameter)) {
        throw new Error(
          `${condition.conditionId} does not advertise ${parameter} at both model and endpoint level`,
        );
      }
    }

    const zeroRetention = zdrCatalog.data.some(
      (candidate) =>
        candidate.model_id === condition.modelId &&
        candidate.provider_name === condition.providerName &&
        candidate.tag === condition.endpointTag,
    );
    if (condition.requireZeroDataRetention && !zeroRetention) {
      throw new Error(
        `Pinned endpoint is not in OpenRouter's live ZDR registry: ${condition.modelId} ${condition.endpointTag}`,
      );
    }
    models.push({
      conditionId: condition.conditionId,
      requestedModelId: condition.modelId,
      displayName: condition.displayName,
      routingPolicy: zeroRetention
        ? "zero-data-retention"
        : "public-prompts-provider-retention",
      model: {
        id: model.id,
        name: model.name,
        created: model.created,
        context_length: model.context_length,
        architecture: model.architecture,
        pricing: endpoint.pricing,
        catalog_pricing: model.pricing,
        supported_parameters: model.supported_parameters ?? [],
        reasoning: model.reasoning,
        panel_group: condition.panelGroup,
        primary: condition.primary,
        output_strategy: condition.outputStrategy,
        reasoning_mode: condition.reasoningMode,
        reasoning_effort: condition.reasoningEffort,
        reasoning_budget_tokens: condition.reasoningBudgetTokens,
      },
      eligibleProviderEndpoints: [
        {
          tag: endpoint.tag,
          provider_name: endpoint.provider_name,
          provider_slug: provider.slug,
          quantization: endpoint.quantization,
          status: endpoint.status,
          pricing: endpoint.pricing,
          supported_parameters: endpoint.supported_parameters,
          zero_retention: zeroRetention,
          provider_data_policy: {
            training: provider.dataPolicy?.training,
            retains_prompts: provider.dataPolicy?.retainsPrompts,
            ...(provider.dataPolicy?.retentionDays === undefined
              ? {}
              : { retention_days: provider.dataPolicy.retentionDays }),
          },
        },
      ],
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

const now = new Date();
const qwenDiagnostic = process.argv.includes("--qwen-diagnostic");
const rationale = process.argv.includes("--rationale");
const method = process.argv.includes("--method");
const replacement = process.argv.includes("--replacement");
const repair = process.argv.includes("--repair");
const candidates = process.argv.includes("--candidates");
const seedV2 = process.argv.includes("--seed-v2");
const master = process.argv.includes("--master");
const nealMaster = process.argv.includes("--neal-master");
const minimaxRoutes = process.argv.includes("--minimax-routes");
const minimaxRoutesV2 = process.argv.includes("--minimax-routes-v2");
const reasoningTreatment = process.argv.includes("--reasoning-treatment");
const reasoningTreatmentV2 = process.argv.includes("--reasoning-treatment-v2");
const reasoningTreatmentV3 = process.argv.includes("--reasoning-treatment-v3");
const reasoningTreatmentV4 = process.argv.includes("--reasoning-treatment-v4");
const reasoningExpansionNew = process.argv.includes("--reasoning-expansion-new");
const reasoningExpansionTopup = process.argv.includes("--reasoning-expansion-topup");
const fableAstraChoice = process.argv.includes("--fable-astra-choice");
const fableAstraChoiceV2 = process.argv.includes("--fable-astra-choice-v2");
const fableAstraChoiceV3 = process.argv.includes("--fable-astra-choice-v3");
if ([qwenDiagnostic, rationale, method, replacement, repair, candidates, seedV2, master, nealMaster, minimaxRoutes, minimaxRoutesV2, reasoningTreatment, reasoningTreatmentV2, reasoningTreatmentV3, reasoningTreatmentV4, reasoningExpansionNew, reasoningExpansionTopup, fableAstraChoice, fableAstraChoiceV2, fableAstraChoiceV3].filter(Boolean).length > 1) {
  throw new Error("Choose only one preparation mode");
}
const preparation = fableAstraChoiceV3
  ? {
      configFile: "config/fable-astra-choice-extension-v3.json",
      artifactStem: "fable-astra-choice-extension-v3",
      modelCount: 2,
      runType: "choice_extension" as const,
    }
  : fableAstraChoiceV2
  ? {
      configFile: "config/fable-astra-choice-extension-v2.json",
      artifactStem: "fable-astra-choice-extension-v2",
      modelCount: 2,
      runType: "choice_extension" as const,
    }
  : fableAstraChoice
  ? {
      configFile: "config/fable-astra-choice-extension-v1.json",
      artifactStem: "fable-astra-choice-extension-v1",
      modelCount: 2,
      runType: "choice_extension" as const,
    }
  : reasoningExpansionNew
  ? {
      configFile: "config/reasoning-expansion-new-v1.json",
      artifactStem: "reasoning-expansion-new-v1",
      modelCount: 4,
      runType: "reasoning_treatment" as const,
    }
  : reasoningExpansionTopup
  ? {
      configFile: "config/reasoning-expansion-topup-v1.json",
      artifactStem: "reasoning-expansion-topup-v1",
      modelCount: 4,
      runType: "reasoning_treatment" as const,
    }
  : reasoningTreatmentV4
  ? {
      configFile: "config/reasoning-treatment-v4.json",
      artifactStem: "reasoning-treatment-v4",
      modelCount: 4,
      runType: "reasoning_treatment" as const,
    }
  : reasoningTreatmentV3
  ? {
      configFile: "config/reasoning-treatment-v3.json",
      artifactStem: "reasoning-treatment-v3",
      modelCount: 4,
      runType: "reasoning_treatment" as const,
    }
  : reasoningTreatmentV2
  ? {
      configFile: "config/reasoning-treatment-v2.json",
      artifactStem: "reasoning-treatment-v2",
      modelCount: 4,
      runType: "reasoning_treatment" as const,
    }
  : reasoningTreatment
  ? {
      configFile: "config/reasoning-treatment-v1.json",
      artifactStem: "reasoning-treatment-v1",
      modelCount: 4,
      runType: "reasoning_treatment" as const,
    }
  : minimaxRoutesV2
  ? {
      configFile: "config/minimax-route-compatibility-v2.json",
      artifactStem: "minimax-route-compatibility-v2",
      modelCount: 2,
      runType: "candidate_compatibility" as const,
    }
  : minimaxRoutes
  ? {
      configFile: "config/minimax-route-compatibility-v1.json",
      artifactStem: "minimax-route-compatibility-v1",
      modelCount: 2,
      runType: "candidate_compatibility" as const,
    }
  : nealMaster
  ? {
      configFile: "config/neal-master-v1.json",
      artifactStem: "neal-master-v1",
      modelCount: 12,
      runType: "master" as const,
    }
  : master
  ? {
      configFile: "config/master-v2.json",
      artifactStem: "master-v2",
      modelCount: 12,
      runType: "master" as const,
    }
  : seedV2
  ? {
      configFile: "config/seed-condition-compatibility-v2.json",
      artifactStem: "seed-condition-compatibility-v2",
      modelCount: 2,
      runType: "candidate_compatibility" as const,
    }
  : candidates
  ? {
      configFile: "config/candidate-compatibility-v1.json",
      artifactStem: "candidate-compatibility-v1",
      modelCount: 2,
      runType: "candidate_compatibility" as const,
    }
  : repair
  ? {
      configFile: "config/repair-compatibility-v3.json",
      artifactStem: "repair-compatibility-v3",
      modelCount: 3,
      runType: "repair_compatibility" as const,
    }
  : replacement
  ? {
      configFile: "config/method-pilot-replacement.json",
      artifactStem: "method-pilot-replacement-v1",
      modelCount: 2,
      runType: "method" as const,
    }
  : qwenDiagnostic
  ? {
      configFile: "config/qwen-reasoning-diagnostic.json",
      artifactStem: "qwen-27b-compatibility-v1",
      modelCount: 1,
      runType: "compatibility" as const,
    }
  : rationale
    ? {
        configFile: "config/rationale-compatibility.json",
        artifactStem: "rationale-compatibility-v2",
        modelCount: 12,
        runType: "rationale_compatibility" as const,
      }
    : method
      ? {
          configFile: "config/method-pilot.json",
          artifactStem: "method-pilot-v2",
          modelCount: 14,
          runType: "method" as const,
        }
      : {
          configFile: "config/model-panel-compatibility.json",
          artifactStem: "model-panel-compatibility-v10",
          modelCount: 14,
          runType: "compatibility" as const,
        };
const config = await loadPanelConfig(
  preparation.configFile,
  preparation.modelCount,
  preparation.runType,
);
const catalog = await buildCatalogSnapshotForConfig(config, now);
const models = await snapshotModels(config.models, now);
const manifest = method || replacement || master || nealMaster || reasoningTreatment || reasoningTreatmentV2 || reasoningTreatmentV3 || reasoningTreatmentV4 || reasoningExpansionNew || reasoningExpansionTopup || fableAstraChoice || fableAstraChoiceV2 || fableAstraChoiceV3
  ? buildCompactRunManifest(config, catalog, models, now).manifest
  : buildRunManifest(config, catalog, models, now);

await Promise.all([
  mkdir(`${STUDY_ROOT}/snapshots`, { recursive: true }),
  mkdir(`${STUDY_ROOT}/manifests`, { recursive: true }),
]);
await Promise.all([
  writeFile(
    `${STUDY_ROOT}/snapshots/scenarios.${preparation.artifactStem}.json`,
    prettyJson(catalog),
  ),
  writeFile(
    `${STUDY_ROOT}/snapshots/openrouter-models.${preparation.artifactStem}.json`,
    prettyJson(models),
  ),
  writeFile(
    `${STUDY_ROOT}/manifests/${preparation.artifactStem}.json`,
    prettyJson(manifest),
  ),
]);

const zeroRetentionCount = models.models.filter((model) =>
  model.eligibleProviderEndpoints.every((endpoint) => endpoint.zero_retention === true),
).length;
console.log(`Frozen model conditions: ${models.models.length}.`);
console.log(`Zero-retention conditions: ${zeroRetentionCount}/${models.models.length}.`);
console.log(
  `Scheduled requests: ${
    manifest.manifestVersion === 1 ? manifest.requests.length : manifest.scheduleCount
  }.`,
);
if (manifest.manifestVersion === 2) {
  console.log(
    `Execution lanes: ${manifest.laneCounts.primary} primary, ${manifest.laneCounts.free_control} free-control.`,
  );
}
console.log(`Projected maximum token cost: $${manifest.projectedMaxCostUsd.toFixed(4)}.`);
console.log(`Hard runner ceiling: $${manifest.maxSpendUsd.toFixed(2)}.`);
console.log(`Manifest hash: ${manifest.manifestHash}`);
