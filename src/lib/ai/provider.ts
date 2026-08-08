import "server-only";

import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";

import { getAiEnvironment, type AiEnvironment } from "./config";

export type AiProviderHealth = Readonly<{
  provider: "openai" | "gemini";
  model: string;
  status: "available" | "disabled";
  latencyMs: number | null;
  requestId: string | null;
}>;

export interface AiProvider {
  healthcheck(): Promise<AiProviderHealth>;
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
