import { describe, expect, it } from "vitest";

import {
  buildCatalogSnapshot,
  buildRunManifest,
  choiceResultSchema,
  forecastResultSchema,
  mapChoiceToCanonical,
  renderDilemmaPrompt,
  sha256,
  studyConfigSchema,
  verifyCatalogSnapshot,
  verifyOpenRouterSnapshot,
  verifyRunManifest,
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

describe("retry classification", () => {
  it("retries only transport-shaped statuses and failures", () => {
    expect(isRetryableStatus(429)).toBe(true);
    expect(isRetryableStatus(503)).toBe(true);
    expect(isRetryableStatus(400)).toBe(false);
    expect(isRetryableTransportError(new TypeError("fetch failed"))).toBe(true);
    expect(isRetryableTransportError(new Error("invalid model response"))).toBe(false);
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
  });

  it("resumes only completed outcomes while retaining all incurred costs", () => {
    const lines = [
      { logicalKey: "success", status: "success", costUsd: 0.01 },
      { logicalKey: "refusal", status: "refusal", costUsd: 0.02 },
      { logicalKey: "invalid", status: "invalid_output", costUsd: 0.03 },
      { logicalKey: "transport", status: "transport_error", costUsd: null },
      { logicalKey: "fatal", status: "api_error", costUsd: 0.04 },
    ]
      .map((record) => JSON.stringify(record))
      .join("\n");
    const summary = summarizeAttemptRecords(lines);
    expect([...summary.completed]).toEqual(["success", "refusal", "invalid"]);
    expect(summary.spendUsd).toBeCloseTo(0.1);
  });

  it("redacts OpenRouter keys from bounded errors", () => {
    const redacted = boundedError(
      new Error(`request failed for sk-or-v1-${"a".repeat(64)}`),
    );
    expect(redacted).toContain("[REDACTED]");
    expect(redacted).not.toContain("sk-or-v1-");
  });

  it("rejects a configuration budget above the funded key maximum", () => {
    expect(() => studyConfigSchema.parse({ ...config, maxSpendUsd: 9.2 })).toThrow();
  });
});
