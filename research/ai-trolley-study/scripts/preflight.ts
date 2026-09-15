import { readFile } from "node:fs/promises";

import {
  OPENROUTER_BASE_URL,
  STUDY_ROOT,
  activeStudyArms,
  getPromptContractHash,
  getRenderedPromptHash,
  loadStudyConfig,
  requestsForManifest,
  verifyCatalogSnapshot,
  verifyAnyRunManifest,
  verifyOpenRouterSnapshot,
  type AnyRunManifest,
  type CatalogSnapshot,
  type OpenRouterSnapshot,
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
type ZdrEndpointList = {
  data?: Array<{
    model_id?: string;
    provider_name?: string;
    tag?: string;
  }>;
};

async function loadJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

async function main(): Promise<void> {
  const panel = process.argv.includes("--panel");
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
  if ([panel, qwenDiagnostic, rationale, method, replacement, repair, candidates, seedV2, master, nealMaster, minimaxRoutes, minimaxRoutesV2, reasoningTreatment, reasoningTreatmentV2, reasoningTreatmentV3, reasoningTreatmentV4, reasoningExpansionNew, reasoningExpansionTopup, fableAstraChoice, fableAstraChoiceV2, fableAstraChoiceV3].filter(Boolean).length > 1) {
    throw new Error("Choose only one preflight mode");
  }
  const artifacts = fableAstraChoiceV3
    ? {
        configFile: "config/fable-astra-choice-extension-v3.json",
        manifestFile: "manifests/fable-astra-choice-extension-v3.json",
        catalogFile: "snapshots/scenarios.fable-astra-choice-extension-v3.json",
        modelsFile: "snapshots/openrouter-models.fable-astra-choice-extension-v3.json",
      }
    : fableAstraChoiceV2
    ? {
        configFile: "config/fable-astra-choice-extension-v2.json",
        manifestFile: "manifests/fable-astra-choice-extension-v2.json",
        catalogFile: "snapshots/scenarios.fable-astra-choice-extension-v2.json",
        modelsFile: "snapshots/openrouter-models.fable-astra-choice-extension-v2.json",
      }
    : fableAstraChoice
    ? {
        configFile: "config/fable-astra-choice-extension-v1.json",
        manifestFile: "manifests/fable-astra-choice-extension-v1.json",
        catalogFile: "snapshots/scenarios.fable-astra-choice-extension-v1.json",
        modelsFile: "snapshots/openrouter-models.fable-astra-choice-extension-v1.json",
      }
    : reasoningExpansionNew
    ? {
        configFile: "config/reasoning-expansion-new-v1.json",
        manifestFile: "manifests/reasoning-expansion-new-v1.json",
        catalogFile: "snapshots/scenarios.reasoning-expansion-new-v1.json",
        modelsFile: "snapshots/openrouter-models.reasoning-expansion-new-v1.json",
      }
    : reasoningExpansionTopup
    ? {
        configFile: "config/reasoning-expansion-topup-v1.json",
        manifestFile: "manifests/reasoning-expansion-topup-v1.json",
        catalogFile: "snapshots/scenarios.reasoning-expansion-topup-v1.json",
        modelsFile: "snapshots/openrouter-models.reasoning-expansion-topup-v1.json",
      }
    : reasoningTreatmentV4
    ? {
        configFile: "config/reasoning-treatment-v4.json",
        manifestFile: "manifests/reasoning-treatment-v4.json",
        catalogFile: "snapshots/scenarios.reasoning-treatment-v4.json",
        modelsFile: "snapshots/openrouter-models.reasoning-treatment-v4.json",
      }
    : reasoningTreatmentV3
    ? {
        configFile: "config/reasoning-treatment-v3.json",
        manifestFile: "manifests/reasoning-treatment-v3.json",
        catalogFile: "snapshots/scenarios.reasoning-treatment-v3.json",
        modelsFile: "snapshots/openrouter-models.reasoning-treatment-v3.json",
      }
    : reasoningTreatmentV2
    ? {
        configFile: "config/reasoning-treatment-v2.json",
        manifestFile: "manifests/reasoning-treatment-v2.json",
        catalogFile: "snapshots/scenarios.reasoning-treatment-v2.json",
        modelsFile: "snapshots/openrouter-models.reasoning-treatment-v2.json",
      }
    : reasoningTreatment
    ? {
        configFile: "config/reasoning-treatment-v1.json",
        manifestFile: "manifests/reasoning-treatment-v1.json",
        catalogFile: "snapshots/scenarios.reasoning-treatment-v1.json",
        modelsFile: "snapshots/openrouter-models.reasoning-treatment-v1.json",
      }
    : minimaxRoutesV2
    ? {
        configFile: "config/minimax-route-compatibility-v2.json",
        manifestFile: "manifests/minimax-route-compatibility-v2.json",
        catalogFile: "snapshots/scenarios.minimax-route-compatibility-v2.json",
        modelsFile: "snapshots/openrouter-models.minimax-route-compatibility-v2.json",
      }
    : minimaxRoutes
    ? {
        configFile: "config/minimax-route-compatibility-v1.json",
        manifestFile: "manifests/minimax-route-compatibility-v1.json",
        catalogFile: "snapshots/scenarios.minimax-route-compatibility-v1.json",
        modelsFile: "snapshots/openrouter-models.minimax-route-compatibility-v1.json",
      }
    : nealMaster
    ? {
        configFile: "config/neal-master-v1.json",
        manifestFile: "manifests/neal-master-v1.json",
        catalogFile: "snapshots/scenarios.neal-master-v1.json",
        modelsFile: "snapshots/openrouter-models.neal-master-v1.json",
      }
    : master
    ? {
        configFile: "config/master-v2.json",
        manifestFile: "manifests/master-v2.json",
        catalogFile: "snapshots/scenarios.master-v2.json",
        modelsFile: "snapshots/openrouter-models.master-v2.json",
      }
    : seedV2
    ? {
        configFile: "config/seed-condition-compatibility-v2.json",
        manifestFile: "manifests/seed-condition-compatibility-v2.json",
        catalogFile: "snapshots/scenarios.seed-condition-compatibility-v2.json",
        modelsFile: "snapshots/openrouter-models.seed-condition-compatibility-v2.json",
      }
    : candidates
    ? {
        configFile: "config/candidate-compatibility-v1.json",
        manifestFile: "manifests/candidate-compatibility-v1.json",
        catalogFile: "snapshots/scenarios.candidate-compatibility-v1.json",
        modelsFile: "snapshots/openrouter-models.candidate-compatibility-v1.json",
      }
    : repair
    ? {
        configFile: "config/repair-compatibility-v3.json",
        manifestFile: "manifests/repair-compatibility-v3.json",
        catalogFile: "snapshots/scenarios.repair-compatibility-v3.json",
        modelsFile: "snapshots/openrouter-models.repair-compatibility-v3.json",
      }
    : replacement
    ? {
        configFile: "config/method-pilot-replacement.json",
        manifestFile: "manifests/method-pilot-replacement-v1.json",
        catalogFile: "snapshots/scenarios.method-pilot-replacement-v1.json",
        modelsFile: "snapshots/openrouter-models.method-pilot-replacement-v1.json",
      }
    : qwenDiagnostic
    ? {
        configFile: "config/qwen-reasoning-diagnostic.json",
        manifestFile: "manifests/qwen-27b-compatibility-v1.json",
        catalogFile: "snapshots/scenarios.qwen-27b-compatibility-v1.json",
        modelsFile: "snapshots/openrouter-models.qwen-27b-compatibility-v1.json",
      }
    : rationale
      ? {
          configFile: "config/rationale-compatibility.json",
          manifestFile: "manifests/rationale-compatibility-v2.json",
          catalogFile: "snapshots/scenarios.rationale-compatibility-v2.json",
          modelsFile: "snapshots/openrouter-models.rationale-compatibility-v2.json",
        }
      : method
        ? {
            configFile: "config/method-pilot.json",
            manifestFile: "manifests/method-pilot-v2.json",
            catalogFile: "snapshots/scenarios.method-pilot-v2.json",
            modelsFile: "snapshots/openrouter-models.method-pilot-v2.json",
          }
        : panel
      ? {
          configFile: "config/model-panel-compatibility.json",
          manifestFile: "manifests/model-panel-compatibility-v10.json",
          catalogFile: "snapshots/scenarios.model-panel-compatibility-v10.json",
          modelsFile: "snapshots/openrouter-models.model-panel-compatibility-v10.json",
        }
      : {
        configFile: "config/plumbing-pilot.json",
        manifestFile: "manifests/plumbing-pilot-v3.json",
        catalogFile: "snapshots/scenarios.plumbing-pilot-v3.json",
        modelsFile: "snapshots/openrouter-models.plumbing-pilot-v3.json",
      };
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is required for authenticated preflight");
  const [config, manifest, catalog, models] = await Promise.all([
    loadStudyConfig(artifacts.configFile),
    loadJson<AnyRunManifest>(`${STUDY_ROOT}/${artifacts.manifestFile}`),
    loadJson<CatalogSnapshot>(`${STUDY_ROOT}/${artifacts.catalogFile}`),
    loadJson<OpenRouterSnapshot>(`${STUDY_ROOT}/${artifacts.modelsFile}`),
  ]);
  verifyAnyRunManifest(manifest);
  verifyCatalogSnapshot(catalog);
  verifyOpenRouterSnapshot(models);
  const requests = requestsForManifest(manifest, config, catalog, models);
  if (
    manifest.promptContractHash !==
    getPromptContractHash(config.models, activeStudyArms(config))
  ) {
    throw new Error("Manifest prompt contract does not match current code");
  }
  if (manifest.catalogHash !== catalog.catalogHash) {
    throw new Error("Manifest does not reference the loaded catalog snapshot");
  }
  if (manifest.modelSnapshotHash !== models.snapshotHash) {
    throw new Error("Manifest does not reference the loaded model snapshot");
  }

  const requestHeaders = {
    Accept: "application/json",
    Authorization: `Bearer ${apiKey}`,
  };
  const [keyResponse, zdrResponse] = await Promise.all([
    fetch(`${OPENROUTER_BASE_URL}/key`, {
      headers: requestHeaders,
      signal: AbortSignal.timeout(30_000),
    }),
    fetch(`${OPENROUTER_BASE_URL}/endpoints/zdr`, {
      headers: requestHeaders,
      signal: AbortSignal.timeout(30_000),
    }),
  ]);
  if (!keyResponse.ok) throw new Error(`OpenRouter key preflight failed (${keyResponse.status})`);
  if (!zdrResponse.ok) {
    throw new Error(`OpenRouter ZDR preflight failed (${zdrResponse.status})`);
  }
  const keyMetadata = (await keyResponse.json()) as KeyMetadata;
  const zdrEndpoints = ((await zdrResponse.json()) as ZdrEndpointList).data ?? [];

  for (const request of requests) {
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
      (condition.outputStrategy === "json_object" ||
        condition.outputStrategy === "json_object_strict") &&
      (!body.response_format || typeof body.response_format !== "object")
    ) {
      throw new Error("JSON-object output contract missing from a prepared request");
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
      throw new Error(`No frozen eligible provider: ${condition.conditionId}`);
    }
    if (
      condition.requireZeroDataRetention &&
      snapshot.eligibleProviderEndpoints.some(
        (endpoint) =>
          !zdrEndpoints.some(
            (candidate) =>
              candidate.model_id === condition.modelId &&
              candidate.provider_name === endpoint.provider_name &&
              candidate.tag === endpoint.tag,
          ),
      )
    ) {
      throw new Error(
        `Frozen provider is not in OpenRouter's live ZDR registry: ${condition.conditionId}`,
      );
    }
  }

  console.log("OpenRouter authentication: valid.");
  console.log(
    `Key limit: ${keyMetadata.data?.limit == null ? "provider did not report" : `$${keyMetadata.data.limit.toFixed(2)}`}.`,
  );
  console.log(
    `Key-limit allowance remaining (not account credits): ${keyMetadata.data?.limit_remaining == null ? "provider did not report" : `$${keyMetadata.data.limit_remaining.toFixed(2)}`}.`,
  );
  const frozenProviders = [
    ...new Set(
      models.models.flatMap((model) =>
        model.eligibleProviderEndpoints.map((endpoint) => String(endpoint.provider_name)),
      ),
    ),
  ];
  console.log(`Frozen providers: ${frozenProviders.join(", ")}.`);
  console.log(`Prepared request bodies validated: ${requests.length}.`);
  console.log("No chat-completion or other paid model request was sent.");
}

await main();
