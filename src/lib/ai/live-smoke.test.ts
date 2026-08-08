import { describe, expect, it } from "vitest";

import { createAiProvider } from "./provider";

const runLiveSmoke = process.env.RUN_LIVE_AI_SMOKE === "1";
const expectedStatus =
  process.env.AI_ENABLED === "false" ? "disabled" : "available";

describe.skipIf(!runLiveSmoke)("live AI provider smoke", () => {
  it(
    "returns the configured provider sentinel without exposing payloads",
    async () => {
      const result = await createAiProvider().healthcheck();
      expect(result.status).toBe(expectedStatus);
      expect(result.requestId === null).toBe(expectedStatus === "disabled");
    },
    30_000,
  );
});
