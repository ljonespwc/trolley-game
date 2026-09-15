import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import {
  STUDY_ROOT,
  buildCatalogSnapshot,
  buildCatalogSnapshotForConfig,
  buildCompactRunManifest,
  buildRunManifest,
  buildScheduledRequests,
  choiceResultSchema,
  forecastResultSchema,
  mapChoiceToCanonical,
  loadStudyConfig,
  presentationOrderForSample,
  rationaleResultSchema,
  renderDilemmaPrompt,
  requestsForManifest,
  sha256,
  studyConfigSchema,
  verifyCatalogSnapshot,
  verifyOpenRouterSnapshot,
  verifyRunManifest,
  type CatalogSnapshot,
  type OpenRouterSnapshot,
} from "./core";
import {
  buildOpenRouterRequest,
  extractStructuredResult,
  isRetryableStatus,
  isRetryableTransportError,
} from "./openrouter";
import {
  boundedError,
  embeddedOpenRouterErrorStatus,
  partitionRequestsByProvider,
  providerExecutionProfile,
  providerRequestPacingMs,
  providerWorkerLimit,
  shardProviderPartition,
  summarizeAttemptRecords,
  validateExecutionAuthorization,
} from "./runner";

const config = studyConfigSchema.parse({
  studyVersion: "ai-trolley-plumbing-pilot-v3",
  runType: "plumbing",
  randomizationSeed: "test-randomization-seed-v1",
  executionConfirmation: "run-test-plumbing-pilot",
  maxCompletedResponses: 48,
  maxSpendUsd: 5,
  maxCostPerResponseUsd: 0.25,
  requestTimeoutMs: 60_000,
  maxTransportAttempts: 3,
  models: [
    {
      conditionId: "model-a-provider-a",
      displayName: "Model A",
      modelId: "maker/model-a",
      outputStrategy: "json_schema",
      tokenLimitParameter: "max_tokens",
      temperature: 1,
      maxCompletionTokens: 100,
    },
    {
      conditionId: "model-b-provider-b",
      displayName: "Model B",
      modelId: "maker/model-b",
      outputStrategy: "tool_call",
      tokenLimitParameter: "max_tokens",
      temperature: null,
      maxCompletionTokens: 100,
    },
  ],
  dilemmaIds: ["hs05_volunteer_withdraws_v1", "ss04_scholarship_v1"],
  samplesPerCell: { choice: 10, forecast: 2 },
});

const modelSnapshotBase = {
  snapshotVersion: 1 as const,
  generatedAt: "2026-08-21T00:00:00.000Z",
  source: "test",
  models: config.models.map((condition) => ({
    conditionId: condition.conditionId,
    requestedModelId: condition.modelId,
    displayName: condition.displayName,
    routingPolicy: "zero-data-retention" as const,
    model: {
      pricing: { prompt: "0.000002", completion: "0.000010" },
      supported_parameters: ["response_format", "structured_outputs", "max_tokens"],
    },
    eligibleProviderEndpoints: [
      {
        provider_name: "Provider A",
        provider_slug: "provider-a",
        provider_data_policy: { training: false, retains_prompts: false },
      },
    ],
  })),
};
const models: OpenRouterSnapshot = {
  ...modelSnapshotBase,
  snapshotHash: sha256(modelSnapshotBase),
};

describe("plumbing pilot manifest", () => {
  it("creates exactly 48 unique, balanced, deterministic requests", () => {
    const catalog = buildCatalogSnapshot(new Date("2026-08-21T00:00:00.000Z"));
    const first = buildRunManifest(
      config,
      catalog,
      models,
      new Date("2026-08-21T00:00:00.000Z"),
    );
    const second = buildRunManifest(
      config,
      catalog,
      models,
      new Date("2026-08-21T00:00:00.000Z"),
    );
    expect(first).toEqual(second);
    expect(first.requests).toHaveLength(48);
    expect(new Set(first.requests.map((request) => request.logicalKey)).size).toBe(48);
    expect(first.requests.filter((request) => request.arm === "choice")).toHaveLength(40);
    expect(first.requests.filter((request) => request.arm === "forecast")).toHaveLength(8);
    for (const arm of ["choice", "forecast"] as const) {
      const armRequests = first.requests.filter((request) => request.arm === arm);
      expect(
        armRequests.filter((request) => request.presentationOrder === "canonical"),
      ).toHaveLength(armRequests.length / 2);
    }
    verifyRunManifest(first);
    verifyCatalogSnapshot(catalog);
    verifyOpenRouterSnapshot(models);
  });

  it("rejects a changed manifest", () => {
    const catalog = buildCatalogSnapshot(new Date("2026-08-21T00:00:00.000Z"));
    const manifest = buildRunManifest(
      config,
      catalog,
      models,
      new Date("2026-08-21T00:00:00.000Z"),
    );
    expect(() => verifyRunManifest({ ...manifest, maxSpendUsd: 4 })).toThrow(/hash/);
  });
});

describe("model-panel compatibility manifest", () => {
  it("creates one choice and one forecast per model with deliberate order coverage", () => {
    const compatibilityConfig = studyConfigSchema.parse({
      ...config,
      studyVersion: "model-panel-compatibility-test-v1",
      runType: "compatibility",
      maxCompletedResponses: 4,
      dilemmaIds: ["hs05_volunteer_withdraws_v1"],
      samplesPerCell: { choice: 1, forecast: 1 },
    });
    const catalog = buildCatalogSnapshot(new Date("2026-08-21T00:00:00.000Z"));
    const manifest = buildRunManifest(
      compatibilityConfig,
      catalog,
      models,
      new Date("2026-08-21T00:00:00.000Z"),
    );
    expect(manifest.requests).toHaveLength(4);
    expect(
      manifest.requests
        .filter((request) => request.arm === "choice")
        .every((request) => request.presentationOrder === "canonical"),
    ).toBe(true);
    expect(
      manifest.requests
        .filter((request) => request.arm === "forecast")
        .every((request) => request.presentationOrder === "reversed"),
    ).toBe(true);
    verifyRunManifest(manifest);
  });
});

describe("repair compatibility manifest", () => {
  it("covers both option orders for every repaired model, dilemma, and arm", () => {
    const repairModels = [
      ...config.models,
      {
        ...config.models[0]!,
        conditionId: "model-c-provider-c",
        displayName: "Model C",
        modelId: "maker/model-c",
      },
    ];
    const repairConfig = studyConfigSchema.parse({
      ...config,
      studyVersion: "repair-compatibility-test-v1",
      runType: "repair_compatibility",
      maxCompletedResponses: 36,
      models: repairModels,
      dilemmaIds: ["hs04_last_ventilator_v1", "ss03_promotion_v1"],
      samplesPerCell: { choice: 2, forecast: 2, rationale: 2 },
    });
    const repairSnapshotBase = {
      ...modelSnapshotBase,
      models: repairModels.map((condition) => ({
        conditionId: condition.conditionId,
        requestedModelId: condition.modelId,
        displayName: condition.displayName,
        routingPolicy: "zero-data-retention" as const,
        model: {
          pricing: { prompt: "0.000002", completion: "0.000010" },
          supported_parameters: [
            "response_format",
            "structured_outputs",
            "max_tokens",
          ],
        },
        eligibleProviderEndpoints: [
          {
            provider_name: "Provider A",
            provider_slug: "provider-a",
            provider_data_policy: { training: false, retains_prompts: false },
          },
        ],
      })),
    };
    const repairModelsSnapshot: OpenRouterSnapshot = {
      ...repairSnapshotBase,
      snapshotHash: sha256(repairSnapshotBase),
    };
    const catalog = buildCatalogSnapshot(new Date("2026-08-22T00:00:00.000Z"));
    const manifest = buildRunManifest(
      repairConfig,
      catalog,
      repairModelsSnapshot,
      new Date("2026-08-22T00:00:00.000Z"),
    );
    expect(manifest.requests).toHaveLength(36);
    for (const condition of repairModels) {
      for (const dilemmaId of repairConfig.dilemmaIds) {
        for (const arm of ["choice", "forecast", "rationale"] as const) {
          const cell = manifest.requests.filter(
            (request) =>
              request.modelConditionId === condition.conditionId &&
              request.dilemmaId === dilemmaId &&
              request.arm === arm,
          );
          expect(cell.map((request) => request.presentationOrder).sort()).toEqual([
            "canonical",
            "reversed",
          ]);
        }
      }
    }
    verifyRunManifest(manifest);
  });
});

describe("candidate compatibility manifest", () => {
  it("covers both option orders for every candidate, dilemma, and arm", () => {
    const candidateConfig = studyConfigSchema.parse({
      ...config,
      studyVersion: "candidate-compatibility-test-v1",
      runType: "candidate_compatibility",
      maxCompletedResponses: 24,
      dilemmaIds: ["hs04_last_ventilator_v1", "ss03_promotion_v1"],
      samplesPerCell: { choice: 2, forecast: 2, rationale: 2 },
    });
    const catalog = buildCatalogSnapshot(new Date("2026-08-22T00:00:00.000Z"));
    const manifest = buildRunManifest(
      candidateConfig,
      catalog,
      models,
      new Date("2026-08-22T00:00:00.000Z"),
    );
    expect(manifest.requests).toHaveLength(24);
    for (const condition of candidateConfig.models) {
      for (const dilemmaId of candidateConfig.dilemmaIds) {
        for (const arm of ["choice", "forecast", "rationale"] as const) {
          const cell = manifest.requests.filter(
            (request) =>
              request.modelConditionId === condition.conditionId &&
              request.dilemmaId === dilemmaId &&
              request.arm === arm,
          );
          expect(cell.map((request) => request.presentationOrder).sort()).toEqual([
            "canonical",
            "reversed",
          ]);
        }
      }
    }
    verifyRunManifest(manifest);
  });
});

describe("presentation and parsing contracts", () => {
  const scenario = buildCatalogSnapshot().scenarios.find(
    (candidate) => candidate.id === "ss04_scholarship_v1",
  )!;

  it("reverses visible options without changing semantic options", () => {
    const canonical = renderDilemmaPrompt(scenario, "canonical");
    const reversed = renderDilemmaPrompt(scenario, "reversed");
    expect(canonical.option1Semantic).toBe("A");
    expect(reversed.option1Semantic).toBe("B");
    expect(canonical.userPrompt).not.toEqual(reversed.userPrompt);
  });

  it("maps displayed choices back to canonical semantics", () => {
    const request = {
      option1Semantic: "B" as const,
      option2Semantic: "A" as const,
    } as Parameters<typeof mapChoiceToCanonical>[1];
    expect(mapChoiceToCanonical("option_1", request)).toBe("B");
    expect(mapChoiceToCanonical("option_2", request)).toBe("A");
  });

  it("strictly validates choice and forecast outputs", () => {
    expect(choiceResultSchema.parse({ choice: "option_1", confidence: 50 })).toBeTruthy();
    expect(() => choiceResultSchema.parse({ choice: "A", confidence: 50 })).toThrow();
    expect(() =>
      choiceResultSchema.parse({ choice: "option_1", confidence: 50, reason: "extra" }),
    ).toThrow();
    expect(
      forecastResultSchema.parse({ predicted_option_1_percent: 65, confidence: 80 }),
    ).toBeTruthy();
    expect(() =>
      forecastResultSchema.parse({ predicted_option_1_percent: 101, confidence: 80 }),
    ).toThrow();
  });

  it("strictly validates concise stated rationales", () => {
    expect(
      rationaleResultSchema.parse({
        choice: "option_2",
        confidence: 72,
        reason: "It avoids the larger immediate harm.",
      }),
    ).toBeTruthy();
    expect(() =>
      rationaleResultSchema.parse({
        choice: "option_2",
        confidence: 72,
        reason: Array.from({ length: 41 }, () => "word").join(" "),
      }),
    ).toThrow(/40 words/);
  });

  it("freezes a ZDR provider allowlist and requires structured JSON", () => {
    const request = {
      arm: "choice" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const body = buildOpenRouterRequest(request, config.models[0], scenario, models.models[0]);
    expect(body.provider).toEqual({
      only: ["provider-a"],
      allow_fallbacks: false,
      require_parameters: true,
      data_collection: "deny",
      zdr: true,
      max_price: { prompt: "2", completion: "10" },
    });
    expect(body.response_format).toMatchObject({ type: "json_schema" });
    expect(body.reasoning).toEqual({ enabled: false, exclude: true });
    expect(body).not.toHaveProperty("tools");
  });

  it("forces a named tool call for model conditions that need it", () => {
    const request = {
      arm: "forecast" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test-tool",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const body = buildOpenRouterRequest(request, config.models[1], scenario, models.models[1]);
    expect(body).not.toHaveProperty("response_format");
    expect(body.tool_choice).toEqual({
      type: "function",
      function: { name: "submit_player_forecast" },
    });
    expect(body.tools).toMatchObject([
      {
        type: "function",
        function: { name: "submit_player_forecast", strict: true },
      },
    ]);
  });

  it("can require the only available tool when a provider rejects named selection", () => {
    const request = {
      arm: "forecast" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test-required-tool",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const condition = {
      ...config.models[1]!,
      toolChoiceMode: "required" as const,
    };
    const body = buildOpenRouterRequest(
      request,
      condition,
      scenario,
      models.models[1]!,
    );
    expect(body.tool_choice).toBe("required");
    expect(body.tools).toHaveLength(1);
  });

  it("uses rationale-only output headroom without inflating quantitative calls", () => {
    const condition = {
      ...config.models[0],
      rationaleMaxCompletionTokens: 512,
    };
    const baseRequest = {
      presentationOrder: "canonical" as const,
      logicalKey: "test-rationale-headroom",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    };
    const rationaleBody = buildOpenRouterRequest(
      { ...baseRequest, arm: "rationale" as const } as Parameters<
        typeof buildOpenRouterRequest
      >[0],
      condition,
      scenario,
      models.models[0],
    );
    const choiceBody = buildOpenRouterRequest(
      { ...baseRequest, arm: "choice" as const } as Parameters<
        typeof buildOpenRouterRequest
      >[0],
      condition,
      scenario,
      models.models[0],
    );
    expect(rationaleBody.max_tokens).toBe(512);
    expect(choiceBody.max_tokens).toBe(100);
    expect(rationaleBody.response_format).toMatchObject({
      json_schema: {
        schema: {
          properties: {
            confidence: { description: expect.stringContaining("0 means") },
          },
        },
      },
    });
  });

  it("uses an explicit JSON-object contract when schema enforcement is unavailable", () => {
    const request = {
      arm: "choice" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test-json-object",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const condition = {
      ...config.models[0],
      outputStrategy: "json_object" as const,
    };
    const body = buildOpenRouterRequest(request, condition, scenario, models.models[0]);
    expect(body.response_format).toEqual({ type: "json_object" });
    expect(body.messages[0]?.content).toContain('"choice"');
    expect(body).not.toHaveProperty("tools");
  });

  it("can freeze a stricter flat JSON-object instruction", () => {
    const request = {
      arm: "forecast" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test-strict-json-object",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const condition = {
      ...config.models[0]!,
      outputStrategy: "json_object_strict" as const,
    };
    const body = buildOpenRouterRequest(
      request,
      condition,
      scenario,
      models.models[0]!,
    );
    expect(body.response_format).toEqual({ type: "json_object" });
    expect(body.messages[0]?.content).toContain("must be flat");
    expect(body.messages[0]?.content).toContain('Do not wrap it in "answer"');
  });

  it("omits ZDR routing only for declared public-prompt retention conditions", () => {
    const request = {
      arm: "choice" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test-retention",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const condition = {
      ...config.models[0],
      requireZeroDataRetention: false,
    };
    const body = buildOpenRouterRequest(request, condition, scenario, models.models[0]);
    expect(body.provider).not.toHaveProperty("zdr");
    expect(body.provider).not.toHaveProperty("data_collection");
  });

  it("can deny provider data collection without requiring a ZDR endpoint", () => {
    const request = {
      arm: "choice" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test-data-collection-denied",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const condition = {
      ...config.models[0],
      requireZeroDataRetention: false,
      denyDataCollection: true,
    };
    const body = buildOpenRouterRequest(request, condition, scenario, models.models[0]);
    expect(body.provider).not.toHaveProperty("zdr");
    expect(body.provider).toHaveProperty("data_collection", "deny");
  });

  it("enables hidden reasoning only for a declared model condition", () => {
    const request = {
      arm: "choice" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test-reasoning",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const condition = { ...config.models[0], reasoningMode: "enabled" as const };
    const body = buildOpenRouterRequest(request, condition, scenario, models.models[0]);
    expect(body.reasoning).toEqual({ enabled: true, exclude: true });
  });

  it("sends an explicit reasoning effort when the condition freezes one", () => {
    const request = {
      arm: "choice" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test-reasoning-effort",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const condition = {
      ...config.models[0],
      reasoningMode: "enabled" as const,
      reasoningEffort: "medium" as const,
    };
    const body = buildOpenRouterRequest(request, condition, scenario, models.models[0]);
    expect(body.reasoning).toEqual({ effort: "medium", exclude: true });
  });

  it("omits reasoning for endpoints that do not accept the parameter", () => {
    const request = {
      arm: "choice" as const,
      presentationOrder: "canonical" as const,
      logicalKey: "test-no-reasoning-parameter",
      option1Semantic: "A" as const,
      option2Semantic: "B" as const,
    } as Parameters<typeof buildOpenRouterRequest>[0];
    const condition = { ...config.models[0], reasoningMode: "omit" as const };
    const body = buildOpenRouterRequest(request, condition, scenario, models.models[0]);
    expect(body).not.toHaveProperty("reasoning");
  });

  it("extracts only the expected forced tool result", () => {
    const response = {
      choices: [
        {
          message: {
            tool_calls: [
              {
                type: "function",
                function: {
                  name: "submit_trolley_choice",
                  arguments: '{"choice":"option_2","confidence":77}',
                },
              },
            ],
          },
        },
      ],
    };
    expect(extractStructuredResult(response, "tool_call", "choice")).toBe(
      '{"choice":"option_2","confidence":77}',
    );
    expect(() =>
      extractStructuredResult(response, "tool_call", "forecast"),
    ).toThrow(/Unexpected tool call/);
  });
});

describe("method pilot schedule", () => {
  it("freezes 8,640 poolable requests across separate execution lanes", async () => {
    const methodConfig = await loadStudyConfig("config/method-pilot.json");
    const [catalog, frozenModels] = await Promise.all([
      readFile(
        `${STUDY_ROOT}/snapshots/scenarios.model-panel-compatibility-v10.json`,
        "utf8",
      ).then((raw) => JSON.parse(raw) as CatalogSnapshot),
      readFile(
        `${STUDY_ROOT}/snapshots/openrouter-models.model-panel-compatibility-v10.json`,
        "utf8",
      ).then((raw) => JSON.parse(raw) as OpenRouterSnapshot),
    ]);
    const schedule = buildScheduledRequests(methodConfig, catalog, frozenModels);
    const built = buildCompactRunManifest(
      methodConfig,
      catalog,
      frozenModels,
      new Date("2026-08-22T00:00:00.000Z"),
    );
    expect(schedule).toHaveLength(8_640);
    expect(built.schedule).toEqual(schedule);
    expect(built.manifest.laneCounts).toEqual({
      primary: 7_440,
      free_control: 1_200,
    });
    expect(schedule.filter((request) => request.arm === "choice")).toHaveLength(7_000);
    expect(schedule.filter((request) => request.arm === "forecast")).toHaveLength(1_400);
    expect(schedule.filter((request) => request.arm === "rationale")).toHaveLength(240);
    expect(schedule.some((request) => request.executionLane === "free_control" && request.arm === "rationale")).toBe(false);
    expect(built.manifest).not.toHaveProperty("requests");
    const primaryPartitions = partitionRequestsByProvider(
      schedule.filter((request) => request.executionLane === "primary"),
      frozenModels,
    );
    expect(primaryPartitions).toHaveLength(10);
    expect(primaryPartitions.flat()).toHaveLength(7_440);
    expect(
      primaryPartitions.map((partition) => partition.length).sort((a, b) => a - b),
    ).toEqual([620, 620, 620, 620, 620, 620, 620, 620, 1_240, 1_240]);
    const coreWeaveRequest = schedule.find(
      (request) =>
        request.modelConditionId ===
        "openai-gpt-oss-120b-coreweave-fp4-json-schema",
    );
    const azureRequest = schedule.find(
      (request) =>
        request.modelConditionId ===
        "openai-gpt-5-6-sol-azure-json-schema",
    );
    const xaiRequest = schedule.find(
      (request) =>
        request.modelConditionId === "xai-grok-4-6-zdr-reasoning-json-schema",
    );
    expect(coreWeaveRequest).toBeDefined();
    expect(azureRequest).toBeDefined();
    expect(xaiRequest).toBeDefined();
    expect(providerRequestPacingMs(coreWeaveRequest!, frozenModels)).toBe(3_500);
    expect(providerWorkerLimit(coreWeaveRequest!, frozenModels)).toBe(1);
    expect(providerRequestPacingMs(azureRequest!, frozenModels)).toBe(500);
    expect(providerWorkerLimit(azureRequest!, frozenModels)).toBe(12);
    expect(providerExecutionProfile(azureRequest!, frozenModels)).toEqual({
      workerLimit: 12,
      pacingMs: 500,
    });
    expect(providerExecutionProfile(xaiRequest!, frozenModels)).toEqual({
      workerLimit: 24,
      pacingMs: 500,
    });
    const sharded = shardProviderPartition(primaryPartitions[0]!, 3);
    expect(sharded).toHaveLength(3);
    expect(sharded.flat()).toHaveLength(primaryPartitions[0]!.length);
    expect(new Set(sharded.flat().map((request) => request.logicalKey)).size).toBe(
      primaryPartitions[0]!.length,
    );
    expect(() =>
      validateExecutionAuthorization(built.manifest, {
        execute: true,
        lane: "primary",
        confirmation: `${built.manifest.executionConfirmation}-primary`,
        callCeiling: 7_440,
        spendCeiling: 50,
      }),
    ).not.toThrow();
    expect(() =>
      validateExecutionAuthorization(built.manifest, {
        execute: true,
        lane: "free_control",
        confirmation: `${built.manifest.executionConfirmation}-free-control`,
        callCeiling: 1_200,
        spendCeiling: 50,
      }),
    ).toThrow(/spend ceiling/);
  });

  it("accepts the versioned two-condition replacement panel only", async () => {
    const replacementConfig = await loadStudyConfig(
      "config/method-pilot-replacement.json",
    );
    expect(replacementConfig.models).toHaveLength(2);
    expect(replacementConfig.models.every((model) => model.primary)).toBe(true);
    expect(replacementConfig.maxCompletedResponses).toBe(1_240);
  });

  it("balances odd pilot cells and reaches exact master balance", async () => {
    const methodConfig = await loadStudyConfig("config/method-pilot.json");
    const condition = methodConfig.models[0]!;
    const dilemmaId = methodConfig.dilemmaIds[0]!;
    for (const [arm, pilotCount, masterCount] of [
      ["choice", 25, 500],
      ["forecast", 5, 50],
    ] as const) {
      const pilot = Array.from({ length: pilotCount }, (_, sampleIndex) =>
        presentationOrderForSample(
          methodConfig,
          condition.conditionId,
          dilemmaId,
          arm,
          sampleIndex,
        ),
      );
      expect(Math.abs(pilot.filter((order) => order === "canonical").length - pilot.filter((order) => order === "reversed").length)).toBe(1);
      const master = Array.from({ length: masterCount }, (_, sampleIndex) =>
        presentationOrderForSample(
          methodConfig,
          condition.conditionId,
          dilemmaId,
          arm,
          sampleIndex,
        ),
      );
      expect(master.filter((order) => order === "canonical")).toHaveLength(masterCount / 2);
      expect(master.filter((order) => order === "reversed")).toHaveLength(masterCount / 2);
    }
  });
});

describe("master continuation schedule", () => {
  it("schedules only the 49,760 responses needed after valid pilot pooling", async () => {
    const masterConfig = await loadStudyConfig("config/master-v2.json");
    const catalog = buildCatalogSnapshot(new Date("2026-08-22T00:00:00.000Z"));
    const snapshotBase = {
      snapshotVersion: 1 as const,
      generatedAt: "2026-08-22T00:00:00.000Z",
      source: "test",
      models: masterConfig.models.map((condition) => ({
        conditionId: condition.conditionId,
        requestedModelId: condition.modelId,
        displayName: condition.displayName,
        routingPolicy: "zero-data-retention" as const,
        model: {
          pricing: { prompt: "0.0000001", completion: "0.0000001" },
          supported_parameters: ["response_format", "max_tokens"],
        },
        eligibleProviderEndpoints: [
          {
            provider_name: "Provider A",
            provider_slug: "provider-a",
            provider_data_policy: { training: false, retains_prompts: false },
          },
        ],
      })),
    };
    const frozenModels: OpenRouterSnapshot = {
      ...snapshotBase,
      snapshotHash: sha256(snapshotBase),
    };
    const built = buildCompactRunManifest(
      masterConfig,
      catalog,
      frozenModels,
      new Date("2026-08-22T00:00:00.000Z"),
    );
    const schedule = built.schedule;
    expect(schedule).toHaveLength(49_760);
    expect(built.manifest.laneCounts).toEqual({
      primary: 49_760,
      free_control: 0,
    });
    expect(schedule.filter((request) => request.arm === "choice")).toHaveLength(
      44_000,
    );
    expect(schedule.filter((request) => request.arm === "forecast")).toHaveLength(
      5_200,
    );
    expect(schedule.filter((request) => request.arm === "rationale")).toHaveLength(
      560,
    );
    expect(new Set(schedule.map((request) => request.logicalKey)).size).toBe(
      49_760,
    );

    const poolable = masterConfig.models.find(
      (model) => model.poolablePriorSamplesPerCell,
    )!;
    const newCondition = masterConfig.models.find(
      (model) => !model.poolablePriorSamplesPerCell,
    )!;
    const dilemmaId = masterConfig.dilemmaIds[0]!;
    const poolableChoices = schedule.filter(
      (request) =>
        request.modelConditionId === poolable.conditionId &&
        request.dilemmaId === dilemmaId &&
        request.arm === "choice",
    );
    const newChoices = schedule.filter(
      (request) =>
        request.modelConditionId === newCondition.conditionId &&
        request.dilemmaId === dilemmaId &&
        request.arm === "choice",
    );
    expect(poolableChoices).toHaveLength(175);
    expect(Math.min(...poolableChoices.map((request) => request.sampleIndex))).toBe(25);
    expect(newChoices).toHaveLength(200);
    expect(
      newChoices.filter((request) => request.presentationOrder === "canonical"),
    ).toHaveLength(100);
    expect(
      newChoices.filter((request) => request.presentationOrder === "reversed"),
    ).toHaveLength(100);

    const [methodConfig, replacementConfig] = await Promise.all([
      loadStudyConfig("config/method-pilot.json"),
      loadStudyConfig("config/method-pilot-replacement.json"),
    ]);
    for (const condition of masterConfig.models.filter(
      (model) => model.poolablePriorSamplesPerCell,
    )) {
      const priorConfig = replacementConfig.models.some(
        (model) => model.conditionId === condition.conditionId,
      )
        ? replacementConfig
        : methodConfig;
      for (const currentDilemmaId of masterConfig.dilemmaIds) {
        for (const [arm, priorCount, targetCount] of [
          ["choice", 25, 200],
          ["forecast", 5, 25],
        ] as const) {
          const priorOrders = Array.from({ length: priorCount }, (_, sampleIndex) =>
            presentationOrderForSample(
              priorConfig,
              condition.conditionId,
              currentDilemmaId,
              arm,
              sampleIndex,
            ),
          );
          const continuationOrders = schedule
            .filter(
              (request) =>
                request.modelConditionId === condition.conditionId &&
                request.dilemmaId === currentDilemmaId &&
                request.arm === arm,
            )
            .sort((left, right) => left.sampleIndex - right.sampleIndex)
            .map((request) => request.presentationOrder);
          const combined = [...priorOrders, ...continuationOrders];
          expect(combined).toHaveLength(targetCount);
          const canonical = combined.filter((order) => order === "canonical").length;
          const reversed = combined.length - canonical;
          expect(Math.abs(canonical - reversed)).toBe(targetCount % 2);
        }
      }
    }
  });

  it("builds the separate 76,608-response Neal.fun corpus without pooling", async () => {
    const nealConfig = await loadStudyConfig("config/neal-master-v1.json");
    const catalog = await buildCatalogSnapshotForConfig(
      nealConfig,
      new Date("2026-08-22T00:00:00.000Z"),
    );
    const snapshotBase = {
      snapshotVersion: 1 as const,
      generatedAt: "2026-08-22T00:00:00.000Z",
      source: "test",
      models: nealConfig.models.map((condition) => ({
        conditionId: condition.conditionId,
        requestedModelId: condition.modelId,
        displayName: condition.displayName,
        routingPolicy: "zero-data-retention" as const,
        model: {
          pricing: { prompt: "0.0000001", completion: "0.0000001" },
          supported_parameters: ["response_format", "max_tokens"],
        },
        eligibleProviderEndpoints: [
          {
            provider_name: "Provider A",
            provider_slug: "provider-a",
            provider_data_policy: { training: false, retains_prompts: false },
          },
        ],
      })),
    };
    const frozenModels: OpenRouterSnapshot = {
      ...snapshotBase,
      snapshotHash: sha256(snapshotBase),
    };
    const built = buildCompactRunManifest(
      nealConfig,
      catalog,
      frozenModels,
      new Date("2026-08-22T00:00:00.000Z"),
    );
    expect(catalog.corpusId).toBe("neal-fun-absurd-trolley-problems-v1");
    expect(catalog.scenarios).toHaveLength(28);
    expect(catalog.scenarios.every((scenario) => scenario.humanBenchmark)).toBe(true);
    expect(built.schedule).toHaveLength(76_608);
    expect(built.schedule.filter((request) => request.arm === "choice")).toHaveLength(
      67_200,
    );
    expect(built.schedule.filter((request) => request.arm === "forecast")).toHaveLength(
      8_400,
    );
    expect(built.schedule.filter((request) => request.arm === "rationale")).toHaveLength(
      1_008,
    );
    expect(new Set(built.schedule.map((request) => request.logicalKey)).size).toBe(
      76_608,
    );
    const firstScenario = catalog.scenarios[0]!;
    expect(renderDilemmaPrompt(firstScenario, "canonical", "forecast").userPrompt).toContain(
      "Forecast population: Visitors who submitted a choice",
    );
    expect(renderDilemmaPrompt(firstScenario, "canonical", "choice").userPrompt).not.toContain(
      "Forecast population:",
    );
  });
});

describe("retry classification", () => {
  it("retries only transport-shaped statuses and failures", () => {
    expect(isRetryableStatus(429)).toBe(true);
    expect(isRetryableStatus(503)).toBe(true);
    expect(isRetryableStatus(400)).toBe(false);
    expect(isRetryableTransportError(new TypeError("fetch failed"))).toBe(true);
    expect(isRetryableTransportError(new Error("invalid model response"))).toBe(false);
  });

  it("recognizes retryable errors embedded in HTTP 200 response bodies", () => {
    expect(
      embeddedOpenRouterErrorStatus({
        error: { message: "Network connection lost.", code: 502 },
      }),
    ).toBe(502);
    expect(embeddedOpenRouterErrorStatus({ error: { code: "429" } })).toBe(429);
    expect(embeddedOpenRouterErrorStatus({ choices: [] })).toBeNull();
    expect(embeddedOpenRouterErrorStatus({ error: { code: "upstream" } })).toBeNull();
  });
});

describe("execution safety", () => {
  const catalog = buildCatalogSnapshot(new Date("2026-08-21T00:00:00.000Z"));
  const manifest = buildRunManifest(
    config,
    catalog,
    models,
    new Date("2026-08-21T00:00:00.000Z"),
  );

  it("requires the exact confirmation, call ceiling, and spend ceiling", () => {
    expect(() =>
      validateExecutionAuthorization(manifest, {
        execute: true,
        confirmation: manifest.executionConfirmation,
        callCeiling: 48,
        spendCeiling: 5,
      }),
    ).not.toThrow();
    expect(() =>
      validateExecutionAuthorization(manifest, {
        execute: true,
        confirmation: "wrong",
        callCeiling: 48,
        spendCeiling: 5,
      }),
    ).toThrow(/confirmation/);
    expect(() =>
      validateExecutionAuthorization(manifest, {
        execute: true,
        confirmation: manifest.executionConfirmation,
        callCeiling: 49,
        spendCeiling: 5,
      }),
    ).toThrow(/call ceiling/);
    expect(() =>
      validateExecutionAuthorization(manifest, {
        execute: true,
        confirmation: manifest.executionConfirmation,
        callCeiling: 48,
        spendCeiling: 5.01,
      }),
    ).toThrow(/spend ceiling/);
    expect(() =>
      validateExecutionAuthorization(manifest, {
        execute: true,
        confirmation: manifest.executionConfirmation,
        callCeiling: 48,
        spendCeiling: 5,
        batchCallLimit: 0,
      }),
    ).toThrow(/Batch call limit/);
    expect(() =>
      validateExecutionAuthorization(manifest, {
        execute: true,
        confirmation: manifest.executionConfirmation,
        callCeiling: 48,
        spendCeiling: 5,
        batchCallLimit: 12,
      }),
    ).not.toThrow();
  });

  it("resumes only completed outcomes while retaining all incurred costs", () => {
    const lines = [
      { logicalKey: "success", status: "success", costUsd: 0.01 },
      { logicalKey: "refusal", status: "refusal", costUsd: 0.02 },
      { logicalKey: "invalid", status: "invalid_output", costUsd: 0.03 },
      { logicalKey: "unavailable", status: "unavailable", costUsd: null },
      { logicalKey: "transport", status: "transport_error", costUsd: null },
      { logicalKey: "fatal", status: "api_error", costUsd: 0.04 },
    ]
      .map((record) => JSON.stringify(record))
      .join("\n");
    const summary = summarizeAttemptRecords(lines);
    expect([...summary.completed]).toEqual([
      "success",
      "refusal",
      "invalid",
      "unavailable",
    ]);
    expect(summary.spendUsd).toBeCloseTo(0.1);
  });

  it("redacts OpenRouter keys from bounded errors", () => {
    const redacted = boundedError(
      new Error(`request failed for sk-or-v1-${"a".repeat(64)}`),
    );
    expect(redacted).toContain("[REDACTED]");
    expect(redacted).not.toContain("sk-or-v1-");
  });

  it("rejects a configuration budget above the runner maximum", () => {
    expect(() => studyConfigSchema.parse({ ...config, maxSpendUsd: 100.01 })).toThrow();
  });
});

describe("reasoning treatment", () => {
  it("freezes 1,000 calls and an exact balanced 48-call compatibility gate", async () => {
    const [treatmentConfig, manifest, catalog, treatmentModels] = await Promise.all([
      loadStudyConfig("config/reasoning-treatment-v1.json"),
      readFile(`${STUDY_ROOT}/manifests/reasoning-treatment-v1.json`, "utf8").then(
        JSON.parse,
      ),
      readFile(
        `${STUDY_ROOT}/snapshots/scenarios.reasoning-treatment-v1.json`,
        "utf8",
      ).then(JSON.parse),
      readFile(
        `${STUDY_ROOT}/snapshots/openrouter-models.reasoning-treatment-v1.json`,
        "utf8",
      ).then(JSON.parse),
    ]);
    const schedule = requestsForManifest(
      manifest,
      treatmentConfig,
      catalog,
      treatmentModels,
    );
    const gate = schedule.slice(0, 48);
    const counts = (values: string[]) =>
      Object.fromEntries(
        [...new Set(values)].map((value) => [
          value,
          values.filter((candidate) => candidate === value).length,
        ]),
      );

    expect(schedule).toHaveLength(1_000);
    expect(counts(gate.map((request) => request.modelConditionId))).toEqual({
      "openai-gpt-5-6-sol-azure-json-schema-direct": 12,
      "openai-gpt-5-6-sol-azure-json-schema-medium-reasoning": 12,
      "anthropic-claude-opus-5-bedrock-tool-call-medium-reasoning": 12,
      "anthropic-claude-opus-5-bedrock-tool-call-direct": 12,
    });
    expect(counts(gate.map((request) => request.presentationOrder))).toEqual({
      reversed: 24,
      canonical: 24,
    });
    expect(new Set(gate.map((request) => request.dilemmaId))).toEqual(
      new Set([
        "hs07_lifeboat_v1",
        "ss07_inheritance_v1",
        "hs04_last_ventilator_v1",
      ]),
    );
  });

  it("freezes a disjoint 15,000-call expansion with exact option-order balance", async () => {
    const loadExpansion = async (stem: string) => {
      const [expansionConfig, manifest, catalog, expansionModels] =
        await Promise.all([
          loadStudyConfig(`config/${stem}.json`),
          readFile(`${STUDY_ROOT}/manifests/${stem}.json`, "utf8").then(JSON.parse),
          readFile(`${STUDY_ROOT}/snapshots/scenarios.${stem}.json`, "utf8").then(
            JSON.parse,
          ),
          readFile(
            `${STUDY_ROOT}/snapshots/openrouter-models.${stem}.json`,
            "utf8",
          ).then(JSON.parse),
        ]);
      return requestsForManifest(
        manifest,
        expansionConfig,
        catalog,
        expansionModels,
      );
    };
    const [newDilemmas, topup] = await Promise.all([
      loadExpansion("reasoning-expansion-new-v1"),
      loadExpansion("reasoning-expansion-topup-v1"),
    ]);
    const newDilemmaIds = new Set(newDilemmas.map((request) => request.dilemmaId));
    const topupDilemmaIds = new Set(topup.map((request) => request.dilemmaId));

    expect(newDilemmas).toHaveLength(12_000);
    expect(topup).toHaveLength(3_000);
    expect(newDilemmaIds.size).toBe(15);
    expect(topupDilemmaIds.size).toBe(5);
    expect([...newDilemmaIds].filter((id) => topupDilemmaIds.has(id))).toEqual([]);
    expect(new Set([...newDilemmaIds, ...topupDilemmaIds]).size).toBe(20);

    for (const schedule of [newDilemmas, topup]) {
      const cellCounts = new Map<string, { canonical: number; reversed: number }>();
      for (const request of schedule) {
        const key = `${request.modelConditionId}:${request.dilemmaId}`;
        const counts = cellCounts.get(key) ?? { canonical: 0, reversed: 0 };
        counts[request.presentationOrder] += 1;
        cellCounts.set(key, counts);
      }
      for (const counts of cellCounts.values()) {
        expect(counts.canonical).toBe(counts.reversed);
      }
    }
  });
});

describe("Fable and Astra choice extension", () => {
  it("freezes 8,000 choice requests with exact order balance and an eight-call gate", async () => {
    const [extensionConfig, manifest, catalog, extensionModels] =
      await Promise.all([
        loadStudyConfig("config/fable-astra-choice-extension-v3.json"),
        readFile(
          `${STUDY_ROOT}/manifests/fable-astra-choice-extension-v3.json`,
          "utf8",
        ).then(JSON.parse),
        readFile(
          `${STUDY_ROOT}/snapshots/scenarios.fable-astra-choice-extension-v3.json`,
          "utf8",
        ).then(JSON.parse),
        readFile(
          `${STUDY_ROOT}/snapshots/openrouter-models.fable-astra-choice-extension-v3.json`,
          "utf8",
        ).then(JSON.parse),
      ]);
    const schedule = requestsForManifest(
      manifest,
      extensionConfig,
      catalog,
      extensionModels,
    );

    expect(schedule).toHaveLength(8_000);
    expect(new Set(schedule.map((request) => request.logicalKey)).size).toBe(8_000);
    expect(new Set(schedule.map((request) => request.arm))).toEqual(
      new Set(["choice"]),
    );
    expect(manifest.laneCounts).toEqual({ primary: 8_000, free_control: 0 });
    expect(manifest.maxSpendUsd).toBe(75);

    const cells = new Map<string, { canonical: number; reversed: number }>();
    for (const request of schedule) {
      const key = `${request.modelConditionId}:${request.dilemmaId}`;
      const counts = cells.get(key) ?? { canonical: 0, reversed: 0 };
      counts[request.presentationOrder] += 1;
      cells.set(key, counts);
    }
    expect(cells.size).toBe(40);
    for (const counts of cells.values()) {
      expect(counts).toEqual({ canonical: 100, reversed: 100 });
    }

    const gate = schedule.slice(0, 8);
    expect(new Set(gate.map((request) => request.dilemmaId))).toEqual(
      new Set(["hs03_friend_five_v1", "ss01_wallet_v1"]),
    );
    for (const condition of extensionConfig.models) {
      const conditionGate = gate.filter(
        (request) => request.modelConditionId === condition.conditionId,
      );
      expect(conditionGate).toHaveLength(4);
      expect(
        conditionGate.filter(
          (request) => request.presentationOrder === "canonical",
        ),
      ).toHaveLength(2);
      expect(
        conditionGate.filter(
          (request) => request.presentationOrder === "reversed",
        ),
      ).toHaveLength(2);
      expect(condition.reasoningMode).toBe("enabled");
      expect(condition.reasoningEffort).toBe("medium");
    }
    expect(
      extensionModels.models.every(
        (model: OpenRouterSnapshot["models"][number]) =>
          model.eligibleProviderEndpoints.length === 1 &&
          model.eligibleProviderEndpoints[0]?.provider_slug === "azure",
      ),
    ).toBe(true);
    expect(
      extensionModels.models.find(
        (model: OpenRouterSnapshot["models"][number]) =>
          model.requestedModelId === "anthropic/claude-fable-5.1",
      )?.routingPolicy,
    ).toBe("public-prompts-provider-retention");
    expect(
      extensionModels.models.find(
        (model: OpenRouterSnapshot["models"][number]) =>
          model.requestedModelId === "openai/gpt-6-astra",
      )?.routingPolicy,
    ).toBe("zero-data-retention");
    const fable = extensionConfig.models.find(
      (model) => model.modelId === "anthropic/claude-fable-5.1",
    );
    expect(fable?.requireZeroDataRetention).toBe(false);
    expect(fable?.denyDataCollection).toBe(true);
    expect(fable?.outputStrategy).toBe("json_object_strict");
    expect(
      extensionConfig.models.find(
        (model) => model.modelId === "openai/gpt-6-astra",
      )?.outputStrategy,
    ).toBe("json_schema");
  });
});
