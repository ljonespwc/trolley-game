import { afterEach, describe, expect, it } from "vitest";

import { getAiEnvironment } from "./config";

const originalEnvironment = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnvironment };
});

describe("getAiEnvironment", () => {
  it("defaults to the local mock provider", () => {
    delete process.env.AI_PROVIDER;

    expect(getAiEnvironment().AI_PROVIDER).toBe("mock");
  });

  it("requires a key when the OpenAI provider is selected", () => {
    process.env.AI_PROVIDER = "openai";
    delete process.env.OPENAI_API_KEY;

    expect(() => getAiEnvironment()).toThrow(/OPENAI_API_KEY/);
  });
});
