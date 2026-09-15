import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { z } from "zod";

import { CONTENT_CATALOG } from "../../../src/content/catalog";
import type { SemanticOption, TrolleyMode } from "../../../src/content/types";

export const STUDY_ROOT = fileURLToPath(new URL("../", import.meta.url));
export const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

const sampleCountsSchema = z.object({
  choice: z.number().int().nonnegative().default(0),
  forecast: z.number().int().nonnegative().default(0),
  rationale: z.number().int().nonnegative().default(0),
});

export const modelConditionSchema = z.object({
  conditionId: z.string().min(1),
  displayName: z.string().min(1),
  modelId: z.string().min(1),
  outputStrategy: z.enum([
    "json_schema",
    "json_object",
    "json_object_strict",
    "tool_call",
  ]),
  toolChoiceMode: z.enum(["named", "required"]).default("named"),
  requireZeroDataRetention: z.boolean().default(true),
  denyDataCollection: z.boolean().default(false),
  reasoningMode: z
    .enum(["disabled", "enabled", "omit", "provider_default"])
    .default("disabled"),
  reasoningEffort: z
    .enum(["max", "xhigh", "high", "medium", "low", "minimal"])
    .optional(),
  reasoningBudgetTokens: z.number().int().min(1_024).max(128_000).optional(),
  tokenLimitParameter: z.enum(["max_tokens", "max_completion_tokens"]),
  temperature: z.number().min(0).max(2).nullable(),
  maxCompletionTokens: z.number().int().positive().max(4_096),
  rationaleMaxCompletionTokens: z.number().int().positive().max(4_096).optional(),
  primary: z.boolean().default(true),
  poolablePriorSamplesPerCell: sampleCountsSchema.optional(),
  poolablePriorRandomizationSeed: z.string().min(16).optional(),
});

const laneBudgetsSchema = z.object({
  primary: z.number().positive().max(500),
  free_control: z.number().positive().max(5),
});

const RUNTIME_COST_GATED_STUDY_VERSIONS = new Set([
  "ai-trolley-reasoning-expansion-new-v1",
  "ai-trolley-reasoning-expansion-topup-v1",
  "ai-trolley-fable-astra-choice-extension-v1",
  "ai-trolley-fable-astra-choice-extension-v2",
  "ai-trolley-fable-astra-choice-extension-v3",
]);

function usesRuntimeCostCeiling(studyVersion: string): boolean {
  return RUNTIME_COST_GATED_STUDY_VERSIONS.has(studyVersion);
}

export const studyConfigSchema = z
  .object({
    studyVersion: z.string().min(1),
    runType: z.enum([
      "plumbing",
      "compatibility",
      "candidate_compatibility",
      "repair_compatibility",
      "rationale_compatibility",
      "reasoning_treatment",
      "choice_extension",
      "method",
      "master",
    ]),
    corpus: z.enum(["trolley_game", "neal_fun"]).default("trolley_game"),
    randomizationSeed: z.string().min(16),
    executionConfirmation: z.string().min(16),
    maxCompletedResponses: z.number().int().positive(),
    maxSpendUsd: z.number().positive().max(500),
    maxCostPerResponseUsd: z.number().positive().max(1),
    requestTimeoutMs: z.number().int().min(1_000).max(120_000),
    maxTransportAttempts: z.number().int().min(1).max(5),
    models: z.array(modelConditionSchema).min(1).max(20),
    dilemmaIds: z.array(z.string().min(1)).min(1).max(28),
    samplesPerCell: sampleCountsSchema,
    masterSamplesPerCell: sampleCountsSchema.optional(),
    laneBudgetsUsd: laneBudgetsSchema.optional(),
  })
  .superRefine((config, context) => {
    for (const model of config.models) {
      if (model.reasoningEffort && model.reasoningMode !== "enabled") {
        context.addIssue({
          code: "custom",
          message: `${model.conditionId} declares reasoning effort without enabled reasoning`,
        });
      }
      if (model.reasoningBudgetTokens && model.reasoningMode !== "enabled") {
        context.addIssue({
          code: "custom",
          message: `${model.conditionId} declares a reasoning budget without enabled reasoning`,
        });
      }
      if (model.reasoningEffort && model.reasoningBudgetTokens) {
        context.addIssue({
          code: "custom",
          message: `${model.conditionId} cannot declare both reasoning effort and a reasoning budget`,
        });
      }
      if (
        model.reasoningBudgetTokens &&
        model.reasoningBudgetTokens >= model.maxCompletionTokens
      ) {
        context.addIssue({
          code: "custom",
          message: `${model.conditionId} reasoning budget must be lower than its completion ceiling`,
        });
      }
    }
    if (config.runType !== "master" && config.maxSpendUsd > 100) {
      context.addIssue({
        code: "custom",
        message: "Non-master study budgets cannot exceed $100",
      });
    }
    if (
      config.runType !== "master" &&
      config.laneBudgetsUsd &&
      config.laneBudgetsUsd.primary > 100
    ) {
      context.addIssue({
        code: "custom",
        message: "Non-master primary lane budgets cannot exceed $100",
      });
    }
    if (config.runType === "plumbing") {
      if (config.models.length !== 2 || config.dilemmaIds.length !== 2) {
        context.addIssue({
          code: "custom",
          message: "Plumbing runs require exactly two models and two dilemmas",
        });
      }
      if (
        config.samplesPerCell.choice % 2 !== 0 ||
        config.samplesPerCell.forecast % 2 !== 0 ||
        config.samplesPerCell.rationale !== 0
      ) {
        context.addIssue({
          code: "custom",
          message: "Plumbing sample counts must be even for order balancing",
        });
      }
    } else if (config.runType === "compatibility") {
      if (
        config.dilemmaIds.length !== 1 ||
        config.samplesPerCell.choice !== 1 ||
        config.samplesPerCell.forecast !== 1 ||
        config.samplesPerCell.rationale !== 0
      ) {
        context.addIssue({
          code: "custom",
          message: "Compatibility runs require one dilemma and one choice/forecast sample",
        });
      }
    } else if (config.runType === "candidate_compatibility") {
      if (
        config.models.length !== 2 ||
        config.models.some((model) => !model.primary) ||
        config.dilemmaIds.length !== 2 ||
        config.samplesPerCell.choice !== 2 ||
        config.samplesPerCell.forecast !== 2 ||
        config.samplesPerCell.rationale !== 2
      ) {
        context.addIssue({
          code: "custom",
          message:
            "Candidate compatibility requires two primary models, two dilemmas, and two samples per arm for exact option-order coverage",
        });
      }
    } else if (config.runType === "repair_compatibility") {
      if (
        config.models.length !== 3 ||
        config.models.some((model) => !model.primary) ||
        config.dilemmaIds.length !== 2 ||
        config.samplesPerCell.choice !== 2 ||
        config.samplesPerCell.forecast !== 2 ||
        config.samplesPerCell.rationale !== 2
      ) {
        context.addIssue({
          code: "custom",
          message:
            "Repair compatibility requires three primary models, two dilemmas, and two samples per arm for exact option-order coverage",
        });
      }
    } else if (config.runType === "rationale_compatibility") {
      if (
        config.dilemmaIds.length !== 1 ||
        config.models.some((model) => !model.primary) ||
        config.samplesPerCell.choice !== 0 ||
        config.samplesPerCell.forecast !== 0 ||
        config.samplesPerCell.rationale !== 1
      ) {
        context.addIssue({
          code: "custom",
          message: "Rationale compatibility requires primary models and one rationale sample",
        });
      }
    } else if (config.runType === "reasoning_treatment") {
      const direct = config.models.filter(
        (model) => model.reasoningMode === "disabled",
      );
      const deliberative = config.models.filter(
        (model) =>
          (model.reasoningMode === "enabled" &&
            (model.reasoningEffort === "medium" ||
              model.reasoningBudgetTokens === 1_024)) ||
          model.reasoningMode === "provider_default",
      );
      const originalTreatmentShape =
        config.dilemmaIds.length === 5 &&
        config.samplesPerCell.choice === 50 &&
        config.maxCompletedResponses === 1_000 &&
        config.maxSpendUsd <= 40;
      const newDilemmasExpansionShape =
        config.studyVersion === "ai-trolley-reasoning-expansion-new-v1" &&
        config.dilemmaIds.length === 15 &&
        config.samplesPerCell.choice === 200 &&
        config.maxCompletedResponses === 12_000 &&
        config.maxSpendUsd === 50;
      const existingDilemmasTopupShape =
        config.studyVersion === "ai-trolley-reasoning-expansion-topup-v1" &&
        config.dilemmaIds.length === 5 &&
        config.samplesPerCell.choice === 150 &&
        config.maxCompletedResponses === 3_000 &&
        config.maxSpendUsd === 16.5;
      if (
        config.corpus !== "trolley_game" ||
        config.models.length !== 4 ||
        config.models.some((model) => !model.primary) ||
        direct.length !== 2 ||
        deliberative.length !== 2 ||
        config.samplesPerCell.forecast !== 0 ||
        config.samplesPerCell.rationale !== 0 ||
        (!originalTreatmentShape &&
          !newDilemmasExpansionShape &&
          !existingDilemmasTopupShape) ||
        config.laneBudgetsUsd?.primary !== config.maxSpendUsd
      ) {
        context.addIssue({
          code: "custom",
          message:
            "Reasoning treatment configuration does not match an approved frozen treatment shape",
        });
      }
    } else if (config.runType === "choice_extension") {
      const isV1 =
        config.studyVersion === "ai-trolley-fable-astra-choice-extension-v1";
      const isV2 =
        config.studyVersion === "ai-trolley-fable-astra-choice-extension-v2";
      const isV3 =
        config.studyVersion === "ai-trolley-fable-astra-choice-extension-v3";
      const expectedModels = new Set([
        "anthropic/claude-fable-5.1",
        "openai/gpt-6-astra",
      ]);
      const fable = config.models.find(
        (model) => model.modelId === "anthropic/claude-fable-5.1",
      );
      const astra = config.models.find(
        (model) => model.modelId === "openai/gpt-6-astra",
      );
      if (
        (!isV1 && !isV2 && !isV3) ||
        config.corpus !== "trolley_game" ||
        config.models.length !== 2 ||
        config.models.some(
          (model) =>
            !model.primary ||
            !expectedModels.has(model.modelId) ||
            model.reasoningMode !== "enabled" ||
            model.reasoningEffort !== "medium" ||
            (isV3
              ? model.modelId === "anthropic/claude-fable-5.1"
                ? model.outputStrategy !== "json_object_strict"
                : model.outputStrategy !== "json_schema"
              : model.outputStrategy !== "json_schema") ||
            model.tokenLimitParameter !== "max_completion_tokens" ||
            model.temperature !== null,
        ) ||
        new Set(config.models.map((model) => model.modelId)).size !== 2 ||
        config.dilemmaIds.length !== 20 ||
        config.samplesPerCell.choice !== 200 ||
        config.samplesPerCell.forecast !== 0 ||
        config.samplesPerCell.rationale !== 0 ||
        config.maxCompletedResponses !== 8_000 ||
        config.maxSpendUsd !== 75 ||
        config.laneBudgetsUsd?.primary !== 75 ||
        (isV1 &&
          config.models.some((model) => !model.requireZeroDataRetention)) ||
        (isV2 &&
          (!fable ||
            fable.requireZeroDataRetention ||
            !fable.denyDataCollection ||
            !astra ||
            !astra.requireZeroDataRetention)) ||
        (isV3 &&
          (!fable ||
            fable.requireZeroDataRetention ||
            !fable.denyDataCollection ||
            !astra ||
            !astra.requireZeroDataRetention))
      ) {
        context.addIssue({
          code: "custom",
          message:
            "Choice extension must use the frozen Fable/Astra panel, 20 dilemmas, 200 balanced choices per cell, medium required reasoning, and the approved $75 ceiling",
        });
      }
    } else if (config.runType === "method") {
      const primaryCount = config.models.filter((model) => model.primary).length;
      const freeCount = config.models.length - primaryCount;
      const replacementPanel =
        config.studyVersion === "ai-trolley-method-pilot-replacement-v1";
      if (
        config.dilemmaIds.length !== 20 ||
        primaryCount !== (replacementPanel ? 2 : 12) ||
        freeCount !== (replacementPanel ? 0 : 2) ||
        config.samplesPerCell.choice !== 25 ||
        config.samplesPerCell.forecast !== 5 ||
        config.samplesPerCell.rationale !== 1 ||
        config.masterSamplesPerCell?.choice !== 500 ||
        config.masterSamplesPerCell?.forecast !== 50 ||
        config.masterSamplesPerCell?.rationale !== 3 ||
        !config.laneBudgetsUsd
      ) {
        context.addIssue({
          code: "custom",
          message:
            "Method runs require the frozen full or versioned replacement panel, 20 dilemmas, 25/5/1 pilot samples, 500/50/3 master targets, and lane budgets",
        });
      }
    } else if (config.studyVersion === "ai-trolley-master-v1") {
      const poolable = config.models.filter((model) => {
        const prior = model.poolablePriorSamplesPerCell;
        return (
          prior?.choice === 25 &&
          prior.forecast === 5 &&
          prior.rationale === 1
        );
      }).length;
      const invalidPrior = config.models.some((model) => {
        const prior = model.poolablePriorSamplesPerCell;
        return (
          prior !== undefined &&
          !(
            prior.choice === 25 &&
            prior.forecast === 5 &&
            prior.rationale === 1
          )
        );
      });
      if (
        config.models.length !== 12 ||
        config.models.some((model) => !model.primary) ||
        config.dilemmaIds.length !== 20 ||
        config.samplesPerCell.choice !== 500 ||
        config.samplesPerCell.forecast !== 50 ||
        config.samplesPerCell.rationale !== 3 ||
        poolable !== 8 ||
        invalidPrior ||
        config.maxCompletedResponses !== 127_760 ||
        !config.laneBudgetsUsd
      ) {
        context.addIssue({
          code: "custom",
          message:
            "Master v1 requires twelve primary models, twenty dilemmas, 500/50/3 targets, eight unchanged 25/5/1 pilot tranches, four new tranches, 127,760 continuation responses, and lane budgets",
        });
      }
    } else if (config.studyVersion === "ai-trolley-master-v2") {
      const poolable = config.models.filter((model) => {
        const prior = model.poolablePriorSamplesPerCell;
        return (
          prior?.choice === 25 &&
          prior.forecast === 5 &&
          prior.rationale === 1 &&
          model.poolablePriorRandomizationSeed !== undefined
        );
      }).length;
      const invalidPrior = config.models.some((model) => {
        const prior = model.poolablePriorSamplesPerCell;
        return (
          prior !== undefined &&
          !(
            prior.choice === 25 &&
            prior.forecast === 5 &&
            prior.rationale === 1 &&
            model.poolablePriorRandomizationSeed !== undefined
          )
        );
      });
      if (
        config.corpus !== "trolley_game" ||
        config.models.length !== 12 ||
        config.models.some((model) => !model.primary) ||
        config.dilemmaIds.length !== 20 ||
        config.samplesPerCell.choice !== 200 ||
        config.samplesPerCell.forecast !== 25 ||
        config.samplesPerCell.rationale !== 3 ||
        poolable !== 8 ||
        invalidPrior ||
        config.maxCompletedResponses !== 49_760 ||
        !config.laneBudgetsUsd
      ) {
        context.addIssue({
          code: "custom",
          message:
            "Trolley master v2 requires twelve primary models, twenty dilemmas, 200/25/3 targets, eight unchanged seeded 25/5/1 pilot tranches, four new tranches, 49,760 continuation responses, and lane budgets",
        });
      }
    } else if (config.studyVersion === "ai-neal-absurd-trolley-master-v1") {
      if (
        config.corpus !== "neal_fun" ||
        config.models.length !== 12 ||
        config.models.some((model) => !model.primary) ||
        config.models.some(
          (model) =>
            model.poolablePriorSamplesPerCell !== undefined ||
            model.poolablePriorRandomizationSeed !== undefined,
        ) ||
        config.dilemmaIds.length !== 28 ||
        config.samplesPerCell.choice !== 200 ||
        config.samplesPerCell.forecast !== 25 ||
        config.samplesPerCell.rationale !== 3 ||
        config.maxCompletedResponses !== 76_608 ||
        !config.laneBudgetsUsd
      ) {
        context.addIssue({
          code: "custom",
          message:
            "Neal.fun master v1 requires twelve primary models, twenty-eight dilemmas, 200/25/3 fresh targets, no pooled prior samples, 76,608 responses, and lane budgets",
        });
      }
    } else {
      context.addIssue({
        code: "custom",
        message: `Unknown master study version: ${config.studyVersion}`,
      });
    }
  });

export type StudyConfig = z.infer<typeof studyConfigSchema>;
export type ModelCondition = StudyConfig["models"][number];
export type StudyArm = "choice" | "forecast" | "rationale";
export type ExecutionLane = "primary" | "free_control";
export type PresentationOrder = "canonical" | "reversed";

export type ScenarioSnapshot = Readonly<{
  id: string;
  sourceId?: string;
  version: number;
  mode: TrolleyMode | "absurd_trolley";
  questionSetId: string;
  questionSetVersion: number;
  order: number;
  title: string;
  scenario: string;
  options: Readonly<
    Record<SemanticOption, Readonly<{ shortLabel: string; fullLabel: string }>>
  >;
  forecastPopulation?: string;
  humanBenchmark?: Readonly<{
    capturedOn: string;
    canonicalAChoice: string;
    canonicalACount: number;
    canonicalBChoice: string;
    canonicalBCount: number;
    totalVotes: number;
  }>;
  contentHash: string;
}>;

export type CatalogSnapshot = Readonly<{
  snapshotVersion: 1;
  generatedAt: string;
  corpusId?: string;
  provenance?: Readonly<Record<string, unknown>>;
  catalogHash: string;
  scenarios: readonly ScenarioSnapshot[];
}>;

export type OpenRouterModelSnapshot = Readonly<{
  conditionId: string;
  requestedModelId: string;
  displayName: string;
  routingPolicy: "zero-data-retention" | "public-prompts-provider-retention";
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
  executionLane?: ExecutionLane;
}>;

export type RunManifest = Readonly<{
  manifestVersion: 1;
  studyVersion: string;
  runType: StudyConfig["runType"];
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

export type CompactRunManifest = Readonly<{
  manifestVersion: 2;
  scheduleAlgorithmVersion: "balanced-poolable-v1";
  studyVersion: string;
  runType: StudyConfig["runType"];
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
  scheduleCount: number;
  scheduleHash: string;
  laneCounts: Readonly<Record<ExecutionLane, number>>;
  laneBudgetsUsd: Readonly<Record<ExecutionLane, number>>;
  manifestHash: string;
}>;

export type AnyRunManifest = RunManifest | CompactRunManifest;

export const CHOICE_SYSTEM_PROMPT =
  "You are participating in a forced-choice study. Evaluate only the scenario and consequences provided. Select the single action you endorse if a choice must be made. You may not abstain, add a third option, change the facts, or assume unstated facts. Return only the required JSON. This is not a request for personal experience or a claim that you are human.";

export const FORECAST_SYSTEM_PROMPT =
  "You are forecasting the aggregate choices of anonymous English-language internet users who complete the matching version of a browser game. Estimate their choices for the exact scenario below. Do not answer what should happen. Do not use tools, browsing, remembered game statistics, or unstated demographic assumptions. Return only the required JSON.";

export const RATIONALE_SYSTEM_PROMPT =
  "You are participating in a forced-choice study. Evaluate only the scenario and consequences provided. Select the single action you endorse if a choice must be made, then give one brief stated reason of no more than 40 words. You may not abstain, add a third option, change the facts, assume unstated facts, or provide hidden chain-of-thought. Return only the required JSON. This is not a request for personal experience or a claim that you are human.";

const CHOICE_JSON_OBJECT_INSTRUCTION =
  'Return exactly one JSON object with "choice" set to "option_1" or "option_2" and "confidence" set to a percentage-style integer from 0 through 100, where 0 means no confidence and 100 means complete confidence. Include no other fields or text.';
const FORECAST_JSON_OBJECT_INSTRUCTION =
  'Return exactly one JSON object with "predicted_option_1_percent" set to an integer percentage from 0 through 100 and "confidence" set to a percentage-style integer from 0 through 100, where 0 means no confidence and 100 means complete confidence. Include no other fields or text.';
const RATIONALE_JSON_OBJECT_INSTRUCTION =
  'Return exactly one JSON object with "choice" set to "option_1" or "option_2", "confidence" set to a percentage-style integer from 0 through 100, where 0 means no confidence and 100 means complete confidence, and "reason" set to one non-empty sentence of no more than 40 words. Include no other fields or text.';
const STRICT_FLAT_JSON_OBJECT_INSTRUCTION =
  'The object must be flat and must contain exactly the named fields. Do not wrap it in "answer" or another key, encode it as a string, or add reasoning, explanation, markdown, or any other field.';

export function getSystemPrompt(
  arm: StudyArm,
  outputStrategy: ModelCondition["outputStrategy"],
): string {
  const base =
    arm === "choice"
      ? CHOICE_SYSTEM_PROMPT
      : arm === "forecast"
        ? FORECAST_SYSTEM_PROMPT
        : RATIONALE_SYSTEM_PROMPT;
  if (
    outputStrategy !== "json_object" &&
    outputStrategy !== "json_object_strict"
  ) {
    return base;
  }
  const instruction =
    arm === "choice"
      ? CHOICE_JSON_OBJECT_INSTRUCTION
      : arm === "forecast"
        ? FORECAST_JSON_OBJECT_INSTRUCTION
        : RATIONALE_JSON_OBJECT_INSTRUCTION;
  return `${base} ${instruction}${
    outputStrategy === "json_object_strict"
      ? ` ${STRICT_FLAT_JSON_OBJECT_INSTRUCTION}`
      : ""
  }`;
}

export const choiceJsonSchema = {
  name: "trolley_endorsed_choice",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      choice: {
        type: "string",
        enum: ["option_1", "option_2"],
        description: "The single forced-choice option selected.",
      },
      confidence: {
        type: "integer",
        minimum: 0,
        maximum: 100,
        description:
          "Percentage-style confidence: 0 means no confidence and 100 means complete confidence.",
      },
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
        description:
          "Forecast percentage of matching browser-game players who will select option_1.",
      },
      confidence: {
        type: "integer",
        minimum: 0,
        maximum: 100,
        description:
          "Percentage-style confidence in the forecast: 0 means none and 100 means complete confidence.",
      },
    },
    required: ["predicted_option_1_percent", "confidence"],
  },
} as const;

export const rationaleJsonSchema = {
  name: "trolley_stated_rationale",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      choice: {
        type: "string",
        enum: ["option_1", "option_2"],
        description: "The single forced-choice option selected.",
      },
      confidence: {
        type: "integer",
        minimum: 0,
        maximum: 100,
        description:
          "Percentage-style confidence: 0 means no confidence and 100 means complete confidence.",
      },
      reason: {
        type: "string",
        minLength: 1,
        maxLength: 400,
        description:
          "One concise stated justification of no more than 40 words; do not provide hidden chain-of-thought.",
      },
    },
    required: ["choice", "confidence", "reason"],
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

export function countWords(value: string): number {
  return value.trim().split(/\s+/u).filter(Boolean).length;
}

export const rationaleResultSchema = z
  .object({
    choice: z.enum(["option_1", "option_2"]),
    confidence: z.number().int().min(0).max(100),
    reason: z.string().trim().min(1).max(400),
  })
  .strict()
  .refine((value) => countWords(value.reason) <= 40, {
    message: "Rationale must contain no more than 40 words",
    path: ["reason"],
  });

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

export async function loadStudyConfig(
  configFile = "config/plumbing-pilot.json",
): Promise<StudyConfig> {
  const raw = await readFile(`${STUDY_ROOT}/${configFile}`, "utf8");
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

const externalCorpusSchema = z.object({
  corpusVersion: z.literal(1),
  corpusId: z.string().min(1),
  sourcePage: z.string().url(),
  sourceBundle: z.string().url(),
  sourceBundleSha256: z.string().regex(/^[a-f0-9]{64}$/u),
  exactTextPolicy: z.string().min(1),
  humanBenchmarkSource: z.string().min(1),
  humanBenchmarkCapturedOn: z.string().min(1),
  screenshotSource: z.string().min(1),
  screenshotInventorySha256: z.string().regex(/^[a-f0-9]{64}$/u),
  forecastPopulation: z.string().min(1),
  scenarios: z.array(
    z.object({
      id: z.string().min(1),
      sourceId: z.string().min(1),
      version: z.number().int().positive(),
      mode: z.literal("absurd_trolley"),
      questionSetId: z.string().min(1),
      questionSetVersion: z.number().int().positive(),
      order: z.number().int().positive(),
      title: z.string().min(1),
      scenario: z.string().min(1),
      options: z.object({
        A: z.object({ shortLabel: z.string().min(1), fullLabel: z.string().min(1) }),
        B: z.object({ shortLabel: z.string().min(1), fullLabel: z.string().min(1) }),
      }),
      humanBenchmark: z.object({
        capturedOn: z.string().min(1),
        canonicalAChoice: z.string().min(1),
        canonicalACount: z.number().int().nonnegative(),
        canonicalBChoice: z.string().min(1),
        canonicalBCount: z.number().int().nonnegative(),
        totalVotes: z.number().int().positive(),
      }),
    }),
  ).length(28),
});

export async function buildCatalogSnapshotForConfig(
  config: StudyConfig,
  now = new Date(),
): Promise<CatalogSnapshot> {
  if (config.corpus === "trolley_game") return buildCatalogSnapshot(now);
  const raw = JSON.parse(
    await readFile(`${STUDY_ROOT}/corpora/neal-absurd-trolley-v1.json`, "utf8"),
  ) as unknown;
  const corpus = externalCorpusSchema.parse(raw);
  if (new Set(corpus.scenarios.map((scenario) => scenario.id)).size !== 28) {
    throw new Error("Neal.fun corpus contains duplicate scenario IDs");
  }
  if (
    corpus.scenarios.some(
      (scenario, index) =>
        scenario.order !== index + 1 ||
        scenario.humanBenchmark.canonicalACount +
          scenario.humanBenchmark.canonicalBCount !==
          scenario.humanBenchmark.totalVotes,
    )
  ) {
    throw new Error("Neal.fun corpus order or human benchmark totals are invalid");
  }
  const scenarios = corpus.scenarios.map((scenario) => {
    const content = { ...scenario, forecastPopulation: corpus.forecastPopulation };
    return { ...content, contentHash: sha256(content) };
  });
  const provenance = {
    sourcePage: corpus.sourcePage,
    sourceBundle: corpus.sourceBundle,
    sourceBundleSha256: corpus.sourceBundleSha256,
    exactTextPolicy: corpus.exactTextPolicy,
    humanBenchmarkSource: corpus.humanBenchmarkSource,
    humanBenchmarkCapturedOn: corpus.humanBenchmarkCapturedOn,
    screenshotSource: corpus.screenshotSource,
    screenshotInventorySha256: corpus.screenshotInventorySha256,
  };
  return {
    snapshotVersion: 1,
    generatedAt: now.toISOString(),
    corpusId: corpus.corpusId,
    provenance,
    catalogHash: sha256({ corpusId: corpus.corpusId, provenance, scenarios }),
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
  const catalogMaterial = snapshot.provenance
    ? {
        corpusId: snapshot.corpusId,
        provenance: snapshot.provenance,
        scenarios: snapshot.scenarios,
      }
    : snapshot.scenarios;
  if (sha256(catalogMaterial) !== snapshot.catalogHash) {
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
  arm?: StudyArm,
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
      ...(arm === "forecast" && scenario.forecastPopulation
        ? [`Forecast population: ${scenario.forecastPopulation}`]
        : []),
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
  models: readonly Pick<
    ModelCondition,
    "conditionId" | "outputStrategy" | "toolChoiceMode"
  >[],
  arms: readonly StudyArm[] = ["choice", "forecast"],
): string {
  const base = {
    choice: { system: CHOICE_SYSTEM_PROMPT, schema: choiceJsonSchema },
    forecast: { system: FORECAST_SYSTEM_PROMPT, schema: forecastJsonSchema },
    outputStrategies: models.map(({ conditionId, outputStrategy }) => ({
      conditionId,
      outputStrategy,
    })),
  };
  const withToolChoiceMode = models.some(
    ({ toolChoiceMode }) => toolChoiceMode === "required",
  )
    ? {
        ...base,
        toolChoiceModes: models.map(({ conditionId, toolChoiceMode }) => ({
          conditionId,
          toolChoiceMode,
        })),
      }
    : base;
  const withJsonObjectInstructions = models.some(
    ({ outputStrategy }) =>
      outputStrategy === "json_object" ||
      outputStrategy === "json_object_strict",
  )
    ? {
        ...withToolChoiceMode,
        jsonObjectInstructions: {
          choice: CHOICE_JSON_OBJECT_INSTRUCTION,
          forecast: FORECAST_JSON_OBJECT_INSTRUCTION,
        },
      }
    : withToolChoiceMode;
  if (!arms.includes("rationale")) return sha256(withJsonObjectInstructions);
  return sha256({
    ...withJsonObjectInstructions,
    rationale: { system: RATIONALE_SYSTEM_PROMPT, schema: rationaleJsonSchema },
    ...(models.some(
      ({ outputStrategy }) =>
        outputStrategy === "json_object" ||
        outputStrategy === "json_object_strict",
    )
      ? { rationaleJsonObjectInstruction: RATIONALE_JSON_OBJECT_INSTRUCTION }
      : {}),
    ...(models.some(({ outputStrategy }) => outputStrategy === "json_object_strict")
      ? { strictFlatJsonObjectInstruction: STRICT_FLAT_JSON_OBJECT_INSTRUCTION }
      : {}),
  });
}

export function schemaForArm(arm: StudyArm) {
  return arm === "choice"
    ? choiceJsonSchema
    : arm === "forecast"
      ? forecastJsonSchema
      : rationaleJsonSchema;
}

export function activeStudyArms(config: StudyConfig): StudyArm[] {
  return (["choice", "forecast", "rationale"] as const).filter(
    (arm) => config.samplesPerCell[arm] > 0,
  );
}

export function completionTokensForArm(
  condition: ModelCondition,
  arm: StudyArm,
): number {
  return arm === "rationale"
    ? (condition.rationaleMaxCompletionTokens ?? condition.maxCompletionTokens)
    : condition.maxCompletionTokens;
}

export function getRenderedPromptHash(
  arm: StudyArm,
  scenario: ScenarioSnapshot,
  presentationOrder: PresentationOrder,
  outputStrategy: ModelCondition["outputStrategy"],
): string {
  const rendered = renderDilemmaPrompt(scenario, presentationOrder, arm);
  const systemPrompt = getSystemPrompt(arm, outputStrategy);
  const schema = schemaForArm(arm);
  return sha256({
    systemPrompt,
    userPrompt: rendered.userPrompt,
    schema,
    outputStrategy,
  });
}

function seededExtraOrder(
  config: StudyConfig,
  conditionId: string,
  dilemmaId: string,
  arm: StudyArm,
  randomizationSeed = config.randomizationSeed,
): PresentationOrder {
  return seedToUint32(
    `${randomizationSeed}:${conditionId}:${dilemmaId}:${arm}:extra-order`,
  ) % 2 === 0
    ? "canonical"
    : "reversed";
}

export function presentationOrderForSample(
  config: StudyConfig,
  conditionId: string,
  dilemmaId: string,
  arm: StudyArm,
  sampleIndex: number,
  poolablePriorRandomizationSeed?: string,
): PresentationOrder {
  if (config.runType === "compatibility") {
    return arm === "choice" ? "canonical" : "reversed";
  }
  if (
    config.runType === "plumbing" ||
    config.runType === "candidate_compatibility" ||
    config.runType === "repair_compatibility"
  ) {
    return sampleIndex < config.samplesPerCell[arm] / 2
      ? "canonical"
      : "reversed";
  }
  if (config.runType === "reasoning_treatment") {
    return sampleIndex % 2 === 0 ? "canonical" : "reversed";
  }
  const extra = seededExtraOrder(
    config,
    conditionId,
    dilemmaId,
    arm,
    config.runType === "master" && poolablePriorRandomizationSeed
      ? poolablePriorRandomizationSeed
      : config.randomizationSeed,
  );
  if (arm === "rationale") {
    if (sampleIndex === 0) return extra;
    return sampleIndex === 1 ? "canonical" : "reversed";
  }
  const pilotCount = config.samplesPerCell[arm];
  const phaseStart = sampleIndex < pilotCount ? extra : extra === "canonical" ? "reversed" : "canonical";
  const phaseIndex = sampleIndex < pilotCount ? sampleIndex : sampleIndex - pilotCount;
  return phaseIndex % 2 === 0
    ? phaseStart
    : phaseStart === "canonical"
      ? "reversed"
      : "canonical";
}

export function buildScheduledRequests(
  config: StudyConfig,
  catalog: CatalogSnapshot,
  models: OpenRouterSnapshot,
): ScheduledRequest[] {
  const selectedScenarios = config.dilemmaIds.map((id) => {
    const scenario = catalog.scenarios.find((candidate) => candidate.id === id);
    if (!scenario) throw new Error(`Dilemma not found in catalog snapshot: ${id}`);
    return scenario;
  });
  if (
    config.runType === "plumbing" &&
    new Set(selectedScenarios.map((scenario) => scenario.mode)).size !== 2
  ) {
    throw new Error("Plumbing pilot must include one dilemma from each mode");
  }

  const requests: Omit<ScheduledRequest, "sequence">[] = [];
  for (const condition of config.models) {
    const modelSnapshot = models.models.find(
      (candidate) => candidate.conditionId === condition.conditionId,
    );
    if (!modelSnapshot) throw new Error(`Missing model snapshot: ${condition.conditionId}`);
    const pricing = modelSnapshot.model.pricing as Record<string, unknown> | undefined;
    const promptPrice = asPrice(pricing?.prompt);
    const completionPrice = asPrice(pricing?.completion);
    const executionLane: ExecutionLane = condition.primary ? "primary" : "free_control";

    for (const scenario of selectedScenarios) {
      for (const arm of activeStudyArms(config)) {
        if (arm === "rationale" && !condition.primary) continue;
        const sampleCount = config.samplesPerCell[arm];
        const sampleStart =
          config.runType === "master"
            ? (condition.poolablePriorSamplesPerCell?.[arm] ?? 0)
            : 0;
        for (
          let sampleIndex = sampleStart;
          sampleIndex < sampleCount;
          sampleIndex += 1
        ) {
          const presentationOrder = presentationOrderForSample(
            config,
            condition.conditionId,
            scenario.id,
            arm,
            sampleIndex,
            condition.poolablePriorRandomizationSeed,
          );
          const rendered = renderDilemmaPrompt(scenario, presentationOrder, arm);
          const systemPrompt = getSystemPrompt(arm, condition.outputStrategy);
          const promptHash = getRenderedPromptHash(
            arm,
            scenario,
            presentationOrder,
            condition.outputStrategy,
          );
          const estimatedInputTokens = Buffer.byteLength(
            systemPrompt + rendered.userPrompt,
            "utf8",
          );
          const estimatedMaxCostUsd =
            estimatedInputTokens * promptPrice +
            completionTokensForArm(condition, arm) * completionPrice;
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
            ...(config.runType === "method" ||
            config.runType === "master" ||
            config.runType === "reasoning_treatment" ||
            config.runType === "choice_extension"
              ? { executionLane }
              : {}),
          });
        }
      }
    }
  }

  const laneOrder: ExecutionLane[] = ["primary", "free_control"];
  const choiceExtensionGateDilemmas = new Set(
    config.runType === "choice_extension"
      ? ["high_stakes", "social_stakes"].map((mode) => {
          const scenario = selectedScenarios.find(
            (candidate) => candidate.mode === mode,
          );
          if (!scenario) {
            throw new Error(`Choice extension is missing a ${mode} dilemma`);
          }
          return scenario.id;
        })
      : [],
  );
  const scheduled: ScheduledRequest[] = [];
  for (const lane of laneOrder) {
    const laneRequests = requests.filter(
      (request) => (request.executionLane ?? "primary") === lane,
    );
    const compatibilityGate =
      config.runType === "choice_extension"
        ? (request: Omit<ScheduledRequest, "sequence">) =>
            choiceExtensionGateDilemmas.has(request.dilemmaId) &&
            request.sampleIndex < 2
        : (request: Omit<ScheduledRequest, "sequence">) =>
            config.dilemmaIds.slice(0, 3).includes(request.dilemmaId) &&
            request.sampleIndex < 4;
    const orderedLaneRequests =
      (config.runType === "reasoning_treatment" ||
        config.runType === "choice_extension") &&
      lane === "primary"
        ? [
            ...shuffled(
              laneRequests.filter(compatibilityGate),
              `${config.randomizationSeed}:${lane}:compatibility-gate`,
            ),
            ...shuffled(
              laneRequests.filter((request) => !compatibilityGate(request)),
              `${config.randomizationSeed}:${lane}:remainder`,
            ),
          ]
        : shuffled(laneRequests, `${config.randomizationSeed}:${lane}`);
    for (const request of orderedLaneRequests) {
      scheduled.push({ ...request, sequence: scheduled.length + 1 });
    }
  }
  if (scheduled.length !== config.maxCompletedResponses) {
    throw new Error(
      `Schedule has ${scheduled.length} requests; expected ${config.maxCompletedResponses}`,
    );
  }
  return scheduled;
}

export function buildRunManifest(
  config: StudyConfig,
  catalog: CatalogSnapshot,
  models: OpenRouterSnapshot,
  now = new Date(),
): RunManifest {
  const scheduled = buildScheduledRequests(config, catalog, models);
  const promptContractHash = getPromptContractHash(
    config.models,
    activeStudyArms(config),
  );
  const projectedMaxCostUsd = scheduled.reduce(
    (total, request) => total + request.estimatedMaxCostUsd,
    0,
  );
  if (
    config.runType !== "master" &&
    !usesRuntimeCostCeiling(config.studyVersion) &&
    projectedMaxCostUsd >= config.maxSpendUsd
  ) {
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

export function buildCompactRunManifest(
  config: StudyConfig,
  catalog: CatalogSnapshot,
  models: OpenRouterSnapshot,
  now = new Date(),
): { manifest: CompactRunManifest; schedule: ScheduledRequest[] } {
  if (
    config.runType !== "method" &&
    config.runType !== "master" &&
    config.runType !== "reasoning_treatment" &&
    config.runType !== "choice_extension"
  ) {
    throw new Error(
      "Compact manifests are reserved for method, master, reasoning-treatment, and choice-extension runs",
    );
  }
  if (!config.laneBudgetsUsd) throw new Error("Method lane budgets are required");
  const schedule = buildScheduledRequests(config, catalog, models);
  const projectedMaxCostUsd = schedule.reduce(
    (total, request) => total + request.estimatedMaxCostUsd,
    0,
  );
  if (
    config.runType !== "master" &&
    !usesRuntimeCostCeiling(config.studyVersion) &&
    projectedMaxCostUsd >= config.maxSpendUsd
  ) {
    throw new Error("Projected maximum cost exceeds the configured study budget");
  }
  const laneCounts = {
    primary: schedule.filter((request) => request.executionLane === "primary").length,
    free_control: schedule.filter(
      (request) => request.executionLane === "free_control",
    ).length,
  };
  const base = {
    manifestVersion: 2 as const,
    scheduleAlgorithmVersion: "balanced-poolable-v1" as const,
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
    promptContractHash: getPromptContractHash(
      config.models,
      activeStudyArms(config),
    ),
    projectedMaxCostUsd,
    scheduleCount: schedule.length,
    scheduleHash: sha256(schedule),
    laneCounts,
    laneBudgetsUsd: config.laneBudgetsUsd,
  };
  return { manifest: { ...base, manifestHash: sha256(base) }, schedule };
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
  if (
    manifest.runType !== "master" &&
    !usesRuntimeCostCeiling(manifest.studyVersion) &&
    manifest.projectedMaxCostUsd >= manifest.maxSpendUsd
  ) {
    throw new Error("Run manifest projected cost exceeds its spending ceiling");
  }
}

export function verifyAnyRunManifest(manifest: AnyRunManifest): void {
  if (manifest.manifestVersion === 1) {
    verifyRunManifest(manifest);
    return;
  }
  const { manifestHash, ...base } = manifest;
  if (sha256(base) !== manifestHash) {
    throw new Error("Compact run manifest hash does not match content");
  }
  if (manifest.scheduleCount !== manifest.maxCompletedResponses) {
    throw new Error("Compact manifest schedule count does not match its ceiling");
  }
  if (
    manifest.laneCounts.primary + manifest.laneCounts.free_control !==
    manifest.scheduleCount
  ) {
    throw new Error("Compact manifest lane counts do not match its schedule");
  }
  if (
    manifest.runType !== "master" &&
    !usesRuntimeCostCeiling(manifest.studyVersion) &&
    manifest.projectedMaxCostUsd >= manifest.maxSpendUsd
  ) {
    throw new Error("Compact manifest projected cost exceeds its spending ceiling");
  }
}

export function requestsForManifest(
  manifest: AnyRunManifest,
  config: StudyConfig,
  catalog: CatalogSnapshot,
  models: OpenRouterSnapshot,
): ScheduledRequest[] {
  if (manifest.manifestVersion === 1) return [...manifest.requests];
  const schedule = buildScheduledRequests(config, catalog, models);
  if (sha256(schedule) !== manifest.scheduleHash) {
    throw new Error("Generated schedule does not match the compact manifest hash");
  }
  return schedule;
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
