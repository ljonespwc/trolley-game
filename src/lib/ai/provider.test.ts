import { describe, expect, it, vi } from "vitest";

import {
  type AiPredictionInput,
  DisabledAiProvider,
  GeminiAiProvider,
  OpenAiProvider,
} from "./provider";

const predictionInput: AiPredictionInput = {
  mode: "high_stakes",
  questionSetId: "set",
  questionSetVersion: 1,
  warmupBankVersion: "warmups-v1",
  promptVersion: "prompt-v1",
  warmups: [{
    questionId: "w1",
    dimension: "Risk",
    prompt: "A light question?",
    selectedOption: "A",
    selectedAnswer: "Take the sure thing",
    unselectedAnswer: "Take the chance",
  }],
  priorAnswers: [],
  targets: Array.from({ length: 5 }, (_, index) => ({
    dilemmaId: `d${index + 1}`,
    scenario: "Scenario",
    dimensions: ["quantity"],
    options: {
      A: { shortLabel: "A", fullLabel: "Option A" },
      B: { shortLabel: "B", fullLabel: "Option B" },
    },
  })),
};

describe("AI provider boundary", () => {
  it("reports the explicit disabled state without a provider call", async () => {
    await expect(
      new DisabledAiProvider("openai", "test-model").healthcheck(),
    ).resolves.toMatchObject({
      provider: "openai",
      model: "test-model",
      status: "disabled",
      latencyMs: null,
      requestId: null,
    });
  });

  it("uses the OpenAI Responses boundary without storing the response", async () => {
    const create = vi.fn().mockResolvedValue({
      id: "response-id",
      output_text: "TROLLEY_OK",
    });
    const provider = new OpenAiProvider(
      { responses: { create } } as never,
      "test-openai-model",
    );

    await expect(provider.healthcheck()).resolves.toMatchObject({
      provider: "openai",
      model: "test-openai-model",
      status: "available",
      requestId: "response-id",
    });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ store: false, max_output_tokens: 32 }),
      expect.objectContaining({ maxRetries: 0 }),
    );
  });

  it("uses the Gemini server boundary", async () => {
    const generateContent = vi.fn().mockResolvedValue({
      responseId: "gemini-response-id",
      text: "TROLLEY_OK",
    });
    const provider = new GeminiAiProvider(
      { models: { generateContent } } as never,
      "test-gemini-model",
    );

    await expect(provider.healthcheck()).resolves.toMatchObject({
      provider: "gemini",
      model: "test-gemini-model",
      status: "available",
      requestId: "gemini-response-id",
    });
  });

  it("fails closed on malformed provider output", async () => {
    const provider = new OpenAiProvider(
      {
        responses: {
          create: vi.fn().mockResolvedValue({ id: "response-id", output_text: "no" }),
        },
      } as never,
      "test-model",
    );

    await expect(provider.healthcheck()).rejects.toThrow(/invalid health-check/);
  });

  it("validates one strict Gemini prediction for every requested target", async () => {
    const generateContent = vi.fn().mockResolvedValue({
      responseId: "batch-id",
      text: JSON.stringify({ predictions: predictionInput.targets.map((target) => ({
        dilemma_id: target.dilemmaId,
        predicted_option: "A",
        confidence: "low",
        reason_codes: ["favors_total_outcome"],
      })) }),
      usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 50 },
    });
    const batch = await new GeminiAiProvider(
      { models: { generateContent } } as never,
      "test-gemini-model",
    ).predictBatch(predictionInput);
    expect(batch.predictions).toHaveLength(5);
    expect(batch.inputTokens).toBe(100);
    expect(generateContent).toHaveBeenCalledWith(expect.objectContaining({
      config: expect.objectContaining({
        responseMimeType: "application/json",
        systemInstruction: expect.stringContaining("this particular player's likely binary choices"),
      }),
    }));
  });

  it("rejects missing, duplicate, and unknown structured predictions", async () => {
    const provider = new GeminiAiProvider({ models: { generateContent: vi.fn().mockResolvedValue({
      text: JSON.stringify({ predictions: predictionInput.targets.map(() => ({
        dilemma_id: "d1",
        predicted_option: "A",
        confidence: "low",
        reason_codes: [],
      })) }),
    }) } } as never, "test-model");
    await expect(provider.predictBatch(predictionInput)).rejects.toThrow(/unknown or duplicate/);
  });
});
