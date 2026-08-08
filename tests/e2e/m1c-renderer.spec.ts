import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const modeRoutes = ["/play/high-stakes-v1", "/play/social-stakes-v1"] as const;

test("landing presents two equal keyboard-accessible mode choices", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Who knows your choices better?");
  const modeLinks = page.getByLabel("Choose a Trolley mode").getByRole("link");
  await expect(modeLinks).toHaveCount(2);
  const heights = await modeLinks.evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
  expect(heights[0]).toBe(heights[1]);
  expect(heights[0]).toBeGreaterThanOrEqual(272);

  await modeLinks.nth(0).focus();
  await expect(modeLinks.nth(0)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/play\/high-stakes-v1$/);
});

for (const route of modeRoutes) {
  test(`${route} renders exact content accessibly`, async ({ page }) => {
    const browserErrors: string[] = [];
    page.on("pageerror", (error) => browserErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") browserErrors.push(message.text());
    });
    await page.goto(route);
    await expect(page.locator("article[data-dilemma-id]")).toHaveCount(10);
    await expect(page.locator('[data-asset-kind="placeholder"]')).toHaveCount(10);
    await expect(page.locator('img[src*="/assets/scenarios/"]')).toHaveCount(0);
    await expect(page.getByText("Warm-up 1 of 4", { exact: true })).toHaveCount(1);
    await expect(page.getByText("Warm-up 4 of 4", { exact: true })).toHaveCount(1);

    const choices = page.locator("button[data-semantic-option]");
    await expect(choices).toHaveCount(20);
    await choices.first().focus();
    await expect(choices.first()).toBeFocused();
    await page.keyboard.press("Space");
    await expect(choices.first()).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Tab");
    await expect(choices.nth(1)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(choices.nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(choices.first()).toHaveAttribute("aria-pressed", "false");

    const accessibility = await new AxeBuilder({ page }).analyze();
    expect(accessibility.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""))).toEqual([]);
    await expect(page.locator("[data-nextjs-dialog], .vite-error-overlay, #webpack-dev-server-client-overlay")).toHaveCount(0);
    expect(browserErrors).toEqual([]);
  });
}

test("320px layout has stable placeholders and no horizontal overflow", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-320", "mobile project only");
  await page.goto("/play/social-stakes-v1");

  const metrics = await page.evaluate(() => {
    const header = document.querySelector<HTMLElement>('[data-asset-kind="placeholder"]')!;
    const card = document.querySelector<HTMLElement>('button[data-semantic-option="A"]')!;
    const scenario = document.querySelector<HTMLElement>('[class*="scenarioCopy"]')!;
    const choices = document.querySelector<HTMLElement>('[class*="choicePanel"]')!;
    const headerRect = header.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    return {
      viewport: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      aspectRatio: headerRect.width / headerRect.height,
      cardLeft: cardRect.left,
      cardRight: cardRect.right,
      stacked: choices.getBoundingClientRect().top >= scenario.getBoundingClientRect().bottom,
    };
  });

  expect(metrics.viewport).toBe(320);
  expect(metrics.scrollWidth).toBeLessThanOrEqual(320);
  expect(metrics.aspectRatio).toBeGreaterThan(1.76);
  expect(metrics.aspectRatio).toBeLessThan(1.79);
  expect(metrics.cardLeft).toBeGreaterThanOrEqual(0);
  expect(metrics.cardRight).toBeLessThanOrEqual(320);
  expect(metrics.stacked).toBe(true);
});

test("reduced motion removes placeholder ambience", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/play/high-stakes-v1");
  const duration = await page.locator('[class*="placeholderSignal"]').first().evaluate((element) =>
    getComputedStyle(element).animationDuration,
  );
  expect(Number.parseFloat(duration)).toBeLessThanOrEqual(0.00001);
});
