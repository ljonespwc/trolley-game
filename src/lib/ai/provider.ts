import "server-only";

import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";

import { getAiEnvironment, type AiEnvironment } from "./config";

export const AI_REASON_CODES = [
  "favors_total_outcome",
  "protects_existing_claim",
  "avoids_direct_action",
  "accepts_uncertainty",
  "prioritizes_relationship",
  "favors_rules",
  "favors_need",
  "favors_privacy",
] as const;

export type AiPredictionInput = Readonly<{
  mode: "high_stakes" | "social_stakes";
  questionSetId: string;
  questionSetVersion: number;
  warmupBankVersion: string;
  promptVersion: string;
  warmups: readonly { questionId: string; option: "A" | "B" }[];
  priorAnswers: readonly { dilemmaId: string; dimensions: readonly string[]; option: "A" | "B" }[];
  targets: readonly {
    dilemmaId: string;
    scenario: string;
    dimensions: readonly string[];
    options: Readonly<Record<"A" | "B", { shortLabel: string; fullLabel: string }>>;
  }[];
}>;

export type AiPredictionBatch = Readonly<{
  predictions: readonly {
    dilemmaId: string;
    predictedOption: "A" | "B";
    confidence: "low" | "medium" | "high";
    reasonCodes: readonly (typeof AI_REASON_CODES)[number][];
  }[];
  provider: "openai" | "gemini";
  model: string;
  requestId: string | null;
  latencyMs: number;
  inputTokens: number | null;
  outputTokens: number | null;
}>;

export type AiForecastInput = Readonly<{
  mode: "high_stakes" | "social_stakes";
  questionSetId: string;
  questionSetVersion: number;
  promptVersion: string;
  targets: readonly {
    dilemmaId: string;
    scenario: string;
    dimensions: readonly string[];
    options: Readonly<Record<"A" | "B", { shortLabel: string; fullLabel: string }>>;
  }[];
}>;

export type AiForecastBatch = Readonly<{
  forecasts: readonly { dilemmaId: string; predictedAShare: number; reasonCodes: readonly (typeof AI_REASON_CODES)[number][] }[];
  provider: "openai" | "gemini";
  model: string;
  requestId: string | null;
}>;

export class AiUnavailableError extends Error {
  constructor(message = "AI provider is unavailable.") {
    super(message);
    this.name = "AiUnavailableError";
  }
}

const predictionJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["predictions"],
  properties: {
    predictions: {
      type: "array",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["dilemma_id", "predicted_option", "confidence", "reason_codes"],
        properties: {
          dilemma_id: { type: "string" },
          predicted_option: { type: "string", enum: ["A", "B"] },
          confidence: { type: "string", enum: ["low", "medium", "high"] },
          reason_codes: { type: "array", maxItems: 3, items: { type: "string", enum: AI_REASON_CODES } },
        },
      },
    },
  },
} as const;

const forecastJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["forecasts"],
  properties: {
    forecasts: {
      type: "array",
      minItems: 10,
      maxItems: 10,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["dilemma_id", "predicted_a_share", "reason_codes"],
        properties: {
          dilemma_id: { type: "string" },
          predicted_a_share: { type: "number", minimum: 0, maximum: 1 },
          reason_codes: { type: "array", maxItems: 3, items: { type: "string", enum: AI_REASON_CODES } },
        },
      },
    },
  },
} as const;

function parsePredictionOutput(text: string, input: AiPredictionInput) {
  const value = JSON.parse(text) as { predictions?: Array<{
    dilemma_id?: string;
    predicted_option?: string;
    confidence?: string;
    reason_codes?: string[];
  }> };
  if (!Array.isArray(value.predictions) || value.predictions.length !== input.targets.length) {
    throw new Error("AI prediction batch has the wrong item count.");
  }
  const targets = new Set(input.targets.map((target) => target.dilemmaId));
  const seen = new Set<string>();
  return value.predictions.map((prediction) => {
    if (!prediction.dilemma_id || !targets.has(prediction.dilemma_id) || seen.has(prediction.dilemma_id)) {
      throw new Error("AI prediction batch has an unknown or duplicate dilemma.");
    }
    seen.add(prediction.dilemma_id);
    if (prediction.predicted_option !== "A" && prediction.predicted_option !== "B") throw new Error("Invalid predicted option.");
    if (!(["low", "medium", "high"] as const).includes(prediction.confidence as "low" | "medium" | "high")) throw new Error("Invalid confidence.");
    const reasonCodes = prediction.reason_codes ?? [];
    if (reasonCodes.length > 3 || reasonCodes.some((code) => !AI_REASON_CODES.includes(code as (typeof AI_REASON_CODES)[number]))) {
      throw new Error("Invalid AI reason code.");
    }
    return {
      dilemmaId: prediction.dilemma_id,
      predictedOption: prediction.predicted_option as "A" | "B",
      confidence: prediction.confidence as "low" | "medium" | "high",
      reasonCodes: reasonCodes as (typeof AI_REASON_CODES)[number][],
    };
  });
}

function parseForecastOutput(text: string, input: AiForecastInput) {
  const value = JSON.parse(text) as { forecasts?: Array<{ dilemma_id?: string; predicted_a_share?: number; reason_codes?: string[] }> };
  if (!Array.isArray(value.forecasts) || value.forecasts.length !== input.targets.length) throw new Error("AI forecast has the wrong item count.");
  const targets = new Set(input.targets.map((target) => target.dilemmaId));
  const seen = new Set<string>();
  return value.forecasts.map((forecast) => {
    if (!forecast.dilemma_id || !targets.has(forecast.dilemma_id) || seen.has(forecast.dilemma_id)) throw new Error("AI forecast has an unknown or duplicate dilemma.");
    seen.add(forecast.dilemma_id);
    if (typeof forecast.predicted_a_share !== "number" || forecast.predicted_a_share < 0 || forecast.predicted_a_share > 1) throw new Error("Invalid AI forecast share.");
    const reasonCodes = forecast.reason_codes ?? [];
    if (reasonCodes.length > 3 || reasonCodes.some((code) => !AI_REASON_CODES.includes(code as (typeof AI_REASON_CODES)[number]))) throw new Error("Invalid AI forecast reason code.");
    return { dilemmaId: forecast.dilemma_id, predictedAShare: forecast.predicted_a_share, reasonCodes: reasonCodes as (typeof AI_REASON_CODES)[number][] };
  });
}

export type AiProviderHealth = Readonly<{
  provider: "openai" | "gemini";
  model: string;
  status: "available" | "disabled";
  latencyMs: number | null;
  requestId: string | null;
}>;

export interface AiProvider {
  healthcheck(): Promise<AiProviderHealth>;
  predictBatch(input: AiPredictionInput): Promise<AiPredictionBatch>;
  forecastBatch(input: AiForecastInput): Promise<AiForecastBatch>;
}

type OpenAiClient = Pick<OpenAI, "responses">;
type GeminiClient = Pick<GoogleGenAI, "models">;

export class DisabledAiProvider implements AiProvider {
  constructor(
    private readonly provider: "openai" | "gemini",
    private readonly model: string,
  ) {}

  async healthcheck(): Promise<AiProviderHealth> {
    return {
      provider: this.provider,
      model: this.model,
      status: "disabled",
      latencyMs: null,
      requestId: null,
    };
  }

  async predictBatch(): Promise<AiPredictionBatch> {
    throw new AiUnavailableError();
  }

  async forecastBatch(): Promise<AiForecastBatch> {
    throw new AiUnavailableError();
  }
}

export class OpenAiProvider implements AiProvider {
  constructor(
    private readonly client: OpenAiClient,
    private readonly model: string,
  ) {}

  async healthcheck(): Promise<AiProviderHealth> {
    const startedAt = performance.now();
    const response = await this.client.responses.create(
      {
        model: this.model,
        instructions: "Return exactly TROLLEY_OK and nothing else.",
        input: "Trolley local provider health check.",
        max_output_tokens: 32,
        store: false,
      },
      { timeout: 20_000, maxRetries: 0 },
    );

    if (response.output_text.trim() !== "TROLLEY_OK") {
      throw new Error("OpenAI provider returned an invalid health-check response.");
    }

    return {
      provider: "openai",
      model: this.model,
      status: "available",
      latencyMs: Math.round(performance.now() - startedAt),
      requestId: response.id,
    };
  }

  async predictBatch(input: AiPredictionInput): Promise<AiPredictionBatch> {
    const startedAt = performance.now();
    const response = await this.client.responses.create({
      model: this.model,
      instructions: "Predict each requested binary choice. Return only the strict JSON object. Use zero to three allowed reason codes and no prose.",
      input: JSON.stringify(input),
      max_output_tokens: 700,
      store: false,
      text: { format: { type: "json_schema", name: "trolley_predictions", strict: true, schema: predictionJsonSchema } },
    }, { timeout: 20_000, maxRetries: 0 });
    return {
      predictions: parsePredictionOutput(response.output_text, input),
      provider: "openai",
      model: this.model,
      requestId: response.id,
      latencyMs: Math.round(performance.now() - startedAt),
      inputTokens: response.usage?.input_tokens ?? null,
      outputTokens: response.usage?.output_tokens ?? null,
    };
  }

  async forecastBatch(input: AiForecastInput): Promise<AiForecastBatch> {
    const response = await this.client.responses.create({
      model: this.model,
      instructions: "Forecast the share choosing semantic Option A for each dilemma. Return only strict JSON, no prose. Do not assume any observed or pilot distribution.",
      input: JSON.stringify(input), max_output_tokens: 1000, store: false,
      text: { format: { type: "json_schema", name: "trolley_forecasts", strict: true, schema: forecastJsonSchema } },
    }, { timeout: 30_000, maxRetries: 0 });
    return { forecasts: parseForecastOutput(response.output_text, input), provider: "openai", model: this.model, requestId: response.id };
  }
}

export class GeminiAiProvider implements AiProvider {
  constructor(
    private readonly client: GeminiClient,
    private readonly model: string,
  ) {}

  async healthcheck(): Promise<AiProviderHealth> {
    const startedAt = performance.now();
    const response = await this.client.models.generateContent({
      model: this.model,
      contents: "Return exactly TROLLEY_OK and nothing else.",
      config: { maxOutputTokens: 32, temperature: 0 },
    });

    if (response.text?.trim() !== "TROLLEY_OK") {
      throw new Error("Gemini provider returned an invalid health-check response.");
    }

    return {
      provider: "gemini",
      model: this.model,
      status: "available",
      latencyMs: Math.round(performance.now() - startedAt),
      requestId: response.responseId ?? null,
    };
  }

  async predictBatch(input: AiPredictionInput): Promise<AiPredictionBatch> {
    const startedAt = performance.now();
    const response = await this.client.models.generateContent({
      model: this.model,
      contents: JSON.stringify(input),
      config: {
        systemInstruction: "Predict each requested binary choice. Return only the strict JSON object. Use zero to three allowed reason codes and no prose.",
        temperature: 0,
        maxOutputTokens: 700,
        responseMimeType: "application/json",
        responseJsonSchema: predictionJsonSchema,
      },
    });
    if (!response.text) throw new Error("Gemini returned no prediction output.");
    return {
      predictions: parsePredictionOutput(response.text, input),
      provider: "gemini",
      model: this.model,
      requestId: response.responseId ?? null,
      latencyMs: Math.round(performance.now() - startedAt),
      inputTokens: response.usageMetadata?.promptTokenCount ?? null,
      outputTokens: response.usageMetadata?.candidatesTokenCount ?? null,
    };
  }

  async forecastBatch(input: AiForecastInput): Promise<AiForecastBatch> {
    const response = await this.client.models.generateContent({
      model: this.model,
      contents: JSON.stringify(input),
      config: {
        systemInstruction: "Forecast the share choosing semantic Option A for each dilemma. Return only strict JSON, no prose. Do not assume any observed or pilot distribution.",
        temperature: 0,
        maxOutputTokens: 1000,
        responseMimeType: "application/json",
        responseJsonSchema: forecastJsonSchema,
      },
    });
    if (!response.text) throw new Error("Gemini returned no forecast output.");
    return { forecasts: parseForecastOutput(response.text, input), provider: "gemini", model: this.model, requestId: response.responseId ?? null };
  }
}

export function createAiProvider(
  environment: AiEnvironment = getAiEnvironment(),
): AiProvider {
  const model =
    environment.AI_PROVIDER === "openai"
      ? environment.OPENAI_PREDICTION_MODEL
      : environment.GEMINI_PREDICTION_MODEL;

  if (!environment.AI_ENABLED) {
    return new DisabledAiProvider(environment.AI_PROVIDER, model);
  }

  if (environment.AI_PROVIDER === "openai") {
    return new OpenAiProvider(
      new OpenAI({ apiKey: environment.OPENAI_API_KEY }),
      environment.OPENAI_PREDICTION_MODEL,
    );
  }

  return new GeminiAiProvider(
    new GoogleGenAI({ apiKey: environment.GEMINI_API_KEY }),
    environment.GEMINI_PREDICTION_MODEL,
  );
}
