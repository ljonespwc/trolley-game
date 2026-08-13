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
  warmups: readonly {
    questionId: string;
    dimension: string;
    prompt: string;
    selectedOption: "A" | "B";
    selectedAnswer: string;
    unselectedAnswer: string;
  }[];
  priorAnswers: readonly {
    dilemmaId: string;
    title: string;
    scenario: string;
    dimensions: readonly string[];
    selectedOption: "A" | "B";
    selectedChoice: { shortLabel: string; fullLabel: string };
    unselectedChoice: { shortLabel: string; fullLabel: string };
  }[];
  targets: readonly {
    dilemmaId: string;
    scenario: string;
    dimensions: readonly string[];
    options: Readonly<Record<"A" | "B", { shortLabel: string; fullLabel: string }>>;
  }[];
}>;

export const PREDICTION_SYSTEM_INSTRUCTION = [
  "You forecast this particular player's likely binary choices in Trolley.",
  "Predict what this player will actually choose, not what is morally correct, socially desirable, safest, or most popular.",
  "Warm-up answers are weak behavioral clues, not personality diagnoses or fixed rules.",
  "At checkpoint B, earlier final choices from this same game are usually stronger evidence when they are relevant to a target.",
  "Use only evidence that meaningfully relates to each target. Ordinary inconsistency and context sensitivity are normal.",
  "Predict each target independently. Do not force all answers into one moral theory or make the batch artificially consistent.",
  "Use high confidence only when multiple relevant signals align; otherwise use medium or low confidence.",
  "Return only the strict JSON object. Use zero to three allowed reason codes and no prose.",
].join(" ");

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
      instructions: PREDICTION_SYSTEM_INSTRUCTION,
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
        httpOptions: { timeout: 20_000, retryOptions: { attempts: 1 } },
        systemInstruction: PREDICTION_SYSTEM_INSTRUCTION,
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
