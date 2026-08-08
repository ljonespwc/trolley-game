import { afterEach, describe, expect, it } from "vitest";

import { getAiEnvironment, parseAiEnvironment } from "./config";

const originalEnvironment = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnvironment };
});

describe("getAiEnvironment", () => {
  it("defaults to the live OpenAI provider", () => {
    delete process.env.AI_PROVIDER;
    process.env.OPENAI_API_KEY = "test-openai-key";

    expect(getAiEnvironment().AI_PROVIDER).toBe("openai");
  });

  it("requires a key when the OpenAI provider is selected", () => {
    process.env.AI_PROVIDER = "openai";
    delete process.env.OPENAI_API_KEY;

    expect(() => getAiEnvironment()).toThrow(/OPENAI_API_KEY/);
  });

  it("rejects a mock provider for playable runtime configuration", () => {
    process.env.AI_PROVIDER = "mock";

    expect(() => getAiEnvironment()).toThrow(/AI_PROVIDER/);
  });

  it("permits an explicit provider-disabled failure mode without a key", () => {
    expect(
      parseAiEnvironment({ AI_ENABLED: "false", AI_PROVIDER: "openai" }),
    ).toMatchObject({ AI_ENABLED: false, AI_PROVIDER: "openai" });
  });
});
