import { expect, test } from "@playwright/test";

function percentile(values: number[], quantile: number) {
  const ordered = [...values].sort((a, b) => a - b);
  return ordered[Math.min(ordered.length - 1, Math.ceil(ordered.length * quantile) - 1)]!;
}

test("mobile landing, initial code, local interaction, and lock acknowledgement stay within budgets", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    (window as unknown as { __trolleyLcp: number }).__trolleyLcp = 0;
    new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1);
      if (last) (window as unknown as { __trolleyLcp: number }).__trolleyLcp = last.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  const lcp = await page.evaluate(() => (window as unknown as { __trolleyLcp: number }).__trolleyLcp);
  expect(lcp).toBeGreaterThan(0);
  expect(lcp).toBeLessThanOrEqual(2_500);

  const scripts = await page.evaluate(() => performance.getEntriesByType("resource")
    .filter((entry) => (entry as PerformanceResourceTiming).initiatorType === "script")
    .map((entry) => ({ name: entry.name, transferSize: (entry as PerformanceResourceTiming).transferSize })));
  const initialScriptBytes = scripts.reduce((total, script) => total + script.transferSize, 0);
  expect(initialScriptBytes).toBeLessThanOrEqual(300_000);
  const initialSources = await page.evaluate(async (urls) => (await Promise.all(urls.map((url) => fetch(url).then((response) => response.text())))).join("\n"), scripts.map((script) => script.name));
  expect(initialSources).not.toContain("Wait—you chose that?");

  const transitionStart = performance.now();
  await page.getByRole("button", { name: "Start High Stakes" }).click();
  await expect(page.getByText("Warm-up 1 of 4", { exact: true })).toBeVisible();
  expect(performance.now() - transitionStart).toBeLessThan(1_000);
  const warmupSelectionTimes: number[] = [];
  for (let index = 0; index < 4; index += 1) {
    const answer = page.locator('[aria-label^="Choices for"]').getByRole("button").first();
    const selectionMs = await answer.evaluate((element) => new Promise<number>((resolve, reject) => {
      const startedAt = performance.now();
      const timeout = window.setTimeout(() => reject(new Error("Warm-up feedback did not render.")), 1_000);
      const observer = new MutationObserver(() => {
        if (element.getAttribute("aria-pressed") !== "true") return;
        window.clearTimeout(timeout);
        observer.disconnect();
        resolve(performance.now() - startedAt);
      });
      observer.observe(element, { attributes: true, attributeFilter: ["aria-pressed"] });
      (element as HTMLButtonElement).click();
    }));
    warmupSelectionTimes.push(selectionMs);
  }

  const selectionTimes: number[] = [];
  const lockTimes: number[] = [];
  for (let question = 1; question <= 10; question += 1) {
    const choice = page.locator("[data-semantic-option]").first();
    await expect(choice).toBeEnabled();
    const selectionMs = await choice.evaluate((element) => new Promise<number>((resolve, reject) => {
      const startedAt = performance.now();
      const timeout = window.setTimeout(() => reject(new Error("Selection feedback did not render.")), 1_000);
      const observer = new MutationObserver(() => {
        if (element.getAttribute("aria-pressed") !== "true") return;
        window.clearTimeout(timeout);
        observer.disconnect();
        resolve(performance.now() - startedAt);
      });
      observer.observe(element, { attributes: true, attributeFilter: ["aria-pressed"] });
      (element as HTMLButtonElement).click();
    }));
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    selectionTimes.push(selectionMs);
    await expect(page.getByRole("button", { name: "Lock it in" })).toBeEnabled();
    const lockStart = performance.now();
    await page.getByRole("button", { name: "Lock it in" }).click();
    await expect(page.getByRole("button", { name: question < 10 ? "Next dilemma" : "See my results" })).toBeVisible();
    lockTimes.push(performance.now() - lockStart);
    await page.getByRole("button", { name: question < 10 ? "Next dilemma" : "See my results" }).click();
  }
  expect(percentile(selectionTimes, 0.75), JSON.stringify(selectionTimes)).toBeLessThanOrEqual(200);
  expect(percentile(warmupSelectionTimes, 0.75), JSON.stringify(warmupSelectionTimes)).toBeLessThanOrEqual(200);
  expect(percentile(lockTimes, 0.95), JSON.stringify(lockTimes)).toBeLessThanOrEqual(500);
});
