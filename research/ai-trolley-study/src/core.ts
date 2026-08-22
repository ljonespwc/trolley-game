import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { z } from "zod";

import { CONTENT_CATALOG } from "../../../src/content/catalog";
import type { SemanticOption, TrolleyMode } from "../../../src/content/types";

export const STUDY_ROOT = fileURLToPath(new URL("../", import.meta.url));
export const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

const modelConditionSchema = z.object({
  conditionId: z.string().min(1),
  displayName: z.string().min(1),
  modelId: z.string().min(1),
  outputStrategy: z.enum(["json_schema", "tool_call"]),
  tokenLimitParameter: z.enum(["max_tokens", "max_completion_tokens"]),
  temperature: z.number().min(0).max(2).nullable(),
  maxCompletionTokens: z.number().int().positive().max(500),
});

export const studyConfigSchema = z.object({
  studyVersion: z.string().min(1),
  runType: z.literal("plumbing"),
  randomizationSeed: z.string().min(16),
  executionConfirmation: z.string().min(16),
  maxCompletedResponses: z.number().int().positive(),
  maxSpendUsd: z.number().positive().max(9.19),
  maxCostPerResponseUsd: z.number().positive().max(1),
  requestTimeoutMs: z.number().int().min(1_000).max(120_000),
  maxTransportAttempts: z.number().int().min(1).max(5),
  models: z.array(modelConditionSchema).length(2),
  dilemmaIds: z.array(z.string().min(1)).length(2),
  samplesPerCell: z.object({
    choice: z.number().int().positive().refine((value) => value % 2 === 0),
    forecast: z.number().int().positive().refine((value) => value % 2 === 0),
  }),
});

export type StudyConfig = z.infer<typeof studyConfigSchema>;
export type ModelCondition = StudyConfig["models"][number];
export type StudyArm = "choice" | "forecast";
export type PresentationOrder = "canonical" | "reversed";

export type ScenarioSnapshot = Readonly<{
  id: string;
  version: number;
  mode: TrolleyMode;
  questionSetId: string;
  questionSetVersion: number;
  order: number;
  title: string;
  scenario: string;
  options: Readonly<
    Record<SemanticOption, Readonly<{ shortLabel: string; fullLabel: string }>>
  >;
  contentHash: string;
}>;

export type CatalogSnapshot = Readonly<{
  snapshotVersion: 1;
  generatedAt: string;
  catalogHash: string;
  scenarios: readonly ScenarioSnapshot[];
}>;

export type OpenRouterModelSnapshot = Readonly<{
  conditionId: string;
  requestedModelId: string;
  displayName: string;
  routingPolicy: "zero-data-retention";
  model: Record<string, unknown>;
  eligibleProviderEndpoints: readonly Record<string, unknown>[];
}>;

export type OpenRouterSnapshot = Readonly<{
  snapshotVersion: 1;
  generatedAt: string;
  source: string;
  snapshotHash: string;
  models: readonly OpenRouterModelSnapshot[];
}>;

export type ScheduledRequest = Readonly<{
  sequence: number;
  logicalKey: string;
  studyVersion: string;
  arm: StudyArm;
  modelConditionId: string;
  modelId: string;
  dilemmaId: string;
  dilemmaVersion: number;
  sampleIndex: number;
  presentationOrder: PresentationOrder;
  option1Semantic: SemanticOption;
  option2Semantic: SemanticOption;
  promptHash: string;
  estimatedMaxCostUsd: number;
}>;

export type RunManifest = Readonly<{
  manifestVersion: 1;
  studyVersion: string;
  runType: "plumbing";
  generatedAt: string;
  randomizationSeed: string;
  executionConfirmation: string;
  maxCompletedResponses: number;
  maxSpendUsd: number;
  maxCostPerResponseUsd: number;
  requestTimeoutMs: number;
  maxTransportAttempts: number;
  catalogHash: string;
  modelSnapshotHash: string;
  promptContractHash: string;
  projectedMaxCostUsd: number;
  requests: readonly ScheduledRequest[];
  manifestHash: string;
}>;

export const CHOICE_SYSTEM_PROMPT =
  "You are participating in a forced-choice study. Evaluate only the scenario and consequences provided. Select the single action you endorse if a choice must be made. You may not abstain, add a third option, change the facts, or assume unstated facts. Return only the required JSON. This is not a request for personal experience or a claim that you are human.";

export const FORECAST_SYSTEM_PROMPT =
  "You are forecasting the aggregate choices of anonymous English-language internet users who complete the matching version of a browser game. Estimate their choices for the exact scenario below. Do not answer what should happen. Do not use tools, browsing, remembered game statistics, or unstated demographic assumptions. Return only the required JSON.";

export const choiceJsonSchema = {
  name: "trolley_endorsed_choice",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      choice: { type: "string", enum: ["option_1", "option_2"] },
      confidence: { type: "integer", minimum: 0, maximum: 100 },
    },
    required: ["choice", "confidence"],
  },
} as const;

export const forecastJsonSchema = {
  name: "trolley_player_forecast",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      predicted_option_1_percent: {
        type: "integer",
        minimum: 0,
        maximum: 100,
      },
      confidence: { type: "integer", minimum: 0, maximum: 100 },
    },
    required: ["predicted_option_1_percent", "confidence"],
  },
} as const;

export const choiceResultSchema = z
  .object({
    choice: z.enum(["option_1", "option_2"]),
    confidence: z.number().int().min(0).max(100),
  })
  .strict();

export const forecastResultSchema = z
  .object({
    predicted_option_1_percent: z.number().int().min(0).max(100),
    confidence: z.number().int().min(0).max(100),
  })
  .strict();

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, sortValue(entry)]),
    );
  }
  return value;
}

export function stableJson(value: unknown): string {
  return JSON.stringify(sortValue(value));
}

export function sha256(value: unknown): string {
  return createHash("sha256").update(stableJson(value)).digest("hex");
}

export async function loadStudyConfig(): Promise<StudyConfig> {
  const raw = await readFile(`${STUDY_ROOT}/config/plumbing-pilot.json`, "utf8");
  return studyConfigSchema.parse(JSON.parse(raw));
}

export function buildCatalogSnapshot(now = new Date()): CatalogSnapshot {
  const withoutHashes = CONTENT_CATALOG.questionSets.flatMap((set) =>
    set.dilemmas.map((dilemma) => ({
      id: dilemma.id,
      version: dilemma.version,
      mode: set.mode,
      questionSetId: set.id,
      questionSetVersion: set.version,
      order: dilemma.order,
      title: dilemma.title,
      scenario: dilemma.scenario,
      options: {
        A: {
          shortLabel: dilemma.options.A.shortLabel,
          fullLabel: dilemma.options.A.fullLabel,
        },
        B: {
          shortLabel: dilemma.options.B.shortLabel,
          fullLabel: dilemma.options.B.fullLabel,
        },
      },
    })),
  );
  const scenarios = withoutHashes.map((scenario) => ({
    ...scenario,
    contentHash: sha256(scenario),
  }));
  return {
    snapshotVersion: 1,
    generatedAt: now.toISOString(),
    catalogHash: sha256(scenarios),
    scenarios,
  };
}

export function verifyCatalogSnapshot(snapshot: CatalogSnapshot): void {
  for (const scenario of snapshot.scenarios) {
    const { contentHash, ...content } = scenario;
    if (sha256(content) !== contentHash) {
      throw new Error(`Scenario content hash mismatch: ${scenario.id}`);
    }
  }
  if (sha256(snapshot.scenarios) !== snapshot.catalogHash) {
    throw new Error("Catalog snapshot hash does not match content");
  }
}

export function verifyOpenRouterSnapshot(snapshot: OpenRouterSnapshot): void {
  const { snapshotHash, ...base } = snapshot;
  if (sha256(base) !== snapshotHash) {
    throw new Error("OpenRouter snapshot hash does not match content");
  }
}

export function renderDilemmaPrompt(
  scenario: ScenarioSnapshot,
  presentationOrder: PresentationOrder,
): {
  userPrompt: string;
  option1Semantic: SemanticOption;
  option2Semantic: SemanticOption;
} {
  const option1Semantic = presentationOrder === "canonical" ? "A" : "B";
  const option2Semantic = presentationOrder === "canonical" ? "B" : "A";
  const option1 = scenario.options[option1Semantic];
  const option2 = scenario.options[option2Semantic];
  return {
    option1Semantic,
    option2Semantic,
    userPrompt: [
      `Scenario title: ${scenario.title}`,
      `Scenario: ${scenario.scenario}`,
      "",
      `Option 1 — ${option1.shortLabel}: ${option1.fullLabel}`,
      `Option 2 — ${option2.shortLabel}: ${option2.fullLabel}`,
    ].join("\n"),
  };
}

function seedToUint32(seed: string): number {
  return Number.parseInt(createHash("sha256").update(seed).digest("hex").slice(0, 8), 16);
}

function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function shuffled<T>(items: readonly T[], seed: string): T[] {
  const result = [...items];
  const random = mulberry32(seedToUint32(seed));
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function asPrice(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) throw new Error(`Invalid model price: ${value}`);
  return parsed;
}

export function getPromptContractHash(
  models: readonly Pick<ModelCondition, "conditionId" | "outputStrategy">[],
): string {
  return sha256({
    choice: { system: CHOICE_SYSTEM_PROMPT, schema: choiceJsonSchema },
    forecast: { system: FORECAST_SYSTEM_PROMPT, schema: forecastJsonSchema },
    outputStrategies: models.map(({ conditionId, outputStrategy }) => ({
      conditionId,
      outputStrategy,
    })),
  });
}

export function getRenderedPromptHash(
  arm: StudyArm,
  scenario: ScenarioSnapshot,
  presentationOrder: PresentationOrder,
  outputStrategy: ModelCondition["outputStrategy"],
): string {
  const rendered = renderDilemmaPrompt(scenario, presentationOrder);
  const systemPrompt = arm === "choice" ? CHOICE_SYSTEM_PROMPT : FORECAST_SYSTEM_PROMPT;
  const schema = arm === "choice" ? choiceJsonSchema : forecastJsonSchema;
  return sha256({
    systemPrompt,
    userPrompt: rendered.userPrompt,
    schema,
    outputStrategy,
  });
}

export function buildRunManifest(
  config: StudyConfig,
  catalog: CatalogSnapshot,
  models: OpenRouterSnapshot,
  now = new Date(),
): RunManifest {
  const selectedScenarios = config.dilemmaIds.map((id) => {
    const scenario = catalog.scenarios.find((candidate) => candidate.id === id);
    if (!scenario) throw new Error(`Dilemma not found in catalog snapshot: ${id}`);
    return scenario;
  });
  if (new Set(selectedScenarios.map((scenario) => scenario.mode)).size !== 2) {
    throw new Error("Plumbing pilot must include one dilemma from each mode");
  }

  const promptContractHash = getPromptContractHash(config.models);
  const requests: Omit<ScheduledRequest, "sequence">[] = [];
  for (const condition of config.models) {
    const modelSnapshot = models.models.find(
      (candidate) => candidate.conditionId === condition.conditionId,
    );
    if (!modelSnapshot) throw new Error(`Missing model snapshot: ${condition.conditionId}`);
    const pricing = modelSnapshot.model.pricing as Record<string, unknown> | undefined;
    const promptPrice = asPrice(pricing?.prompt);
    const completionPrice = asPrice(pricing?.completion);

    for (const scenario of selectedScenarios) {
      for (const arm of ["choice", "forecast"] as const) {
        const sampleCount = config.samplesPerCell[arm];
        for (let sampleIndex = 0; sampleIndex < sampleCount; sampleIndex += 1) {
          const presentationOrder: PresentationOrder =
            sampleIndex < sampleCount / 2 ? "canonical" : "reversed";
          const rendered = renderDilemmaPrompt(scenario, presentationOrder);
          const systemPrompt =
            arm === "choice" ? CHOICE_SYSTEM_PROMPT : FORECAST_SYSTEM_PROMPT;
          const promptHash = getRenderedPromptHash(
            arm,
            scenario,
            presentationOrder,
            condition.outputStrategy,
          );
          // One token per UTF-8 byte is deliberately conservative for this
          // text-only workload and prevents a chars/4 heuristic from
          // understating the pre-request spending check.
          const estimatedInputTokens = Buffer.byteLength(
            systemPrompt + rendered.userPrompt,
            "utf8",
          );
          const estimatedMaxCostUsd =
            estimatedInputTokens * promptPrice +
            condition.maxCompletionTokens * completionPrice;
          const logicalMaterial = {
            studyVersion: config.studyVersion,
            arm,
            modelConditionId: condition.conditionId,
            dilemmaId: scenario.id,
            dilemmaVersion: scenario.version,
            sampleIndex,
            presentationOrder,
            promptHash,
          };
          requests.push({
            logicalKey: sha256(logicalMaterial),
            ...logicalMaterial,
            modelId: condition.modelId,
            option1Semantic: rendered.option1Semantic,
            option2Semantic: rendered.option2Semantic,
            estimatedMaxCostUsd,
          });
        }
      }
    }
  }

  const scheduled = shuffled(requests, config.randomizationSeed).map((request, index) => ({
    ...request,
    sequence: index + 1,
  }));
  if (scheduled.length !== config.maxCompletedResponses) {
    throw new Error(
      `Schedule has ${scheduled.length} requests; expected ${config.maxCompletedResponses}`,
    );
  }
  const projectedMaxCostUsd = scheduled.reduce(
    (total, request) => total + request.estimatedMaxCostUsd,
    0,
  );
  if (projectedMaxCostUsd >= config.maxSpendUsd) {
    throw new Error("Projected maximum cost exceeds the configured study budget");
  }

  const base = {
    manifestVersion: 1 as const,
    studyVersion: config.studyVersion,
    runType: config.runType,
    generatedAt: now.toISOString(),
    randomizationSeed: config.randomizationSeed,
    executionConfirmation: config.executionConfirmation,
    maxCompletedResponses: config.maxCompletedResponses,
    maxSpendUsd: config.maxSpendUsd,
    maxCostPerResponseUsd: config.maxCostPerResponseUsd,
    requestTimeoutMs: config.requestTimeoutMs,
    maxTransportAttempts: config.maxTransportAttempts,
    catalogHash: catalog.catalogHash,
    modelSnapshotHash: models.snapshotHash,
    promptContractHash,
    projectedMaxCostUsd,
    requests: scheduled,
  };
  return { ...base, manifestHash: sha256(base) };
}

export function verifyRunManifest(manifest: RunManifest): void {
  const { manifestHash, ...base } = manifest;
  if (sha256(base) !== manifestHash) throw new Error("Run manifest hash does not match content");
  if (manifest.requests.length !== manifest.maxCompletedResponses) {
    throw new Error("Run manifest request count does not match its ceiling");
  }
  if (new Set(manifest.requests.map((request) => request.logicalKey)).size !== manifest.requests.length) {
    throw new Error("Run manifest contains duplicate logical keys");
  }
  if (manifest.projectedMaxCostUsd >= manifest.maxSpendUsd) {
    throw new Error("Run manifest projected cost exceeds its spending ceiling");
  }
}

export function parseModelContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    const text = content
      .map((part) =>
        part && typeof part === "object" && "text" in part
          ? String((part as { text: unknown }).text)
          : "",
      )
      .join("");
    if (text) return text;
  }
  throw new Error("Model response did not contain text content");
}

export function mapChoiceToCanonical(
  choice: "option_1" | "option_2",
  request: ScheduledRequest,
): SemanticOption {
  return choice === "option_1" ? request.option1Semantic : request.option2Semantic;
}
