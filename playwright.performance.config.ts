import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/performance",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:3001",
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "AI_ENABLED=false pnpm start -p 3001",
    url: "http://127.0.0.1:3001",
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
