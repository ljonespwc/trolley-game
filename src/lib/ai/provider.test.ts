import { describe, expect, it, vi } from "vitest";

import {
  DisabledAiProvider,
  GeminiAiProvider,
  OpenAiProvider,
} from "./provider";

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
});
