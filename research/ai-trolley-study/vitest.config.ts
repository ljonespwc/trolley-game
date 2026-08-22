import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["research/ai-trolley-study/**/*.test.ts"],
  },
});
