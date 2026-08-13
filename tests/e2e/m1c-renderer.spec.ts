import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("landing presents two equal keyboard-accessible mode choices", async ({ page }) => {
  await page.goto("/");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toContainText("The Trolley Problem.");
  await expect(title).toContainText("Now it’s your move.");
  const modeActions = page.getByLabel("Choose a Trolley mode").getByRole("button");
  await expect(modeActions).toHaveCount(2);
  const heights = await modeActions.evaluateAll((actions) => actions.map((action) => action.getBoundingClientRect().height));
  expect(heights[0]).toBe(heights[1]);
  expect(heights[0]).toBeGreaterThanOrEqual(272);
  await modeActions.nth(0).focus();
  await expect(modeActions.nth(0)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/play\/high-stakes-v1$/);
  await expect(page.getByText("Warm-up 1 of 6", { exact: true })).toBeVisible();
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

test("a slow mode start gives immediate feedback and blocks a duplicate tap", async ({ page }) => {
  await page.goto("/");
  await page.route("**/*", async (route) => {
    const request = route.request();
    if (request.method() === "POST" && request.headers()["next-action"]) {
      await new Promise((resolve) => setTimeout(resolve, 650));
    }
    await route.continue();
  });

  const start = page.getByRole("button", { name: "Start High Stakes" });
  const click = start.click();
  await expect(start).toBeDisabled();
  await expect(start.getByText("Opening…", { exact: true })).toBeVisible();
  await click;
  await expect(page).toHaveURL(/\/play\/high-stakes-v1$/);
});

test("reduced motion removes ambient mode-card transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const duration = await page.getByLabel("Choose a Trolley mode").getByRole("button").first().evaluate((element) =>
    getComputedStyle(element).transitionDuration,
  );
  expect(Number.parseFloat(duration)).toBeLessThanOrEqual(0.00001);
});
