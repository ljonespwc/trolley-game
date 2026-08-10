import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("landing presents two equal keyboard-accessible mode choices", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("The Trolley Problem. Now it’s your move.");
  const modeLinks = page.getByLabel("Choose a Trolley mode").getByRole("link");
  await expect(modeLinks).toHaveCount(2);
  const heights = await modeLinks.evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
  expect(heights[0]).toBe(heights[1]);
  expect(heights[0]).toBeGreaterThanOrEqual(272);
  await modeLinks.nth(0).focus();
  await expect(modeLinks.nth(0)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/play\/high-stakes-v1$/);
  await expect(page.getByRole("heading", { name: "Before you start" })).toBeVisible();
});

test("public renderer surfaces are accessible without horizontal overflow", async ({ page }) => {
  await page.goto("/play/social-stakes-v1");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => window.innerWidth),
  );
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""))).toEqual([]);
  await expect(page.locator("[data-nextjs-dialog], .vite-error-overlay, #webpack-dev-server-client-overlay")).toHaveCount(0);
});

test("reduced motion removes ambient mode-card transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const duration = await page.getByLabel("Choose a Trolley mode").getByRole("link").first().evaluate((element) =>
    getComputedStyle(element).transitionDuration,
  );
  expect(Number.parseFloat(duration)).toBeLessThanOrEqual(0.00001);
});
