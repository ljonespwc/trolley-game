import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectNoAxeViolations(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations, result.violations.map((violation) => `${violation.id}: ${violation.help}`).join("\n")).toEqual([]);
}

test("public, authentication, legal, and safety surfaces pass automated WCAG checks", async ({ page }) => {
  for (const route of ["/", "/sign-in", "/results", "/privacy", "/terms", "/support", "/invite/unavailable"]) {
    await page.goto(route);
    await expectNoAxeViolations(page);
  }
});

test("core direct play is keyboard-operable, non-color-only, stable, quiet, and 320px safe", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Start High Stakes" })).toBeVisible();
  const primaryNavigationTargets = await page.locator("nav a:visible").evaluateAll((elements) => elements.map((element) => {
    const box = element.getBoundingClientRect();
    return { label: element.textContent?.trim(), width: box.width, height: box.height };
  }));
  expect(primaryNavigationTargets.filter((target) => target.width < 44 || target.height < 44), JSON.stringify(primaryNavigationTargets)).toEqual([]);
  await page.getByRole("button", { name: "Start High Stakes" }).focus();
  await page.keyboard.press("Enter");

  for (let index = 0; index < 6; index += 1) {
    const first = page.locator('[aria-label^="Choices for"]').getByRole("button").first();
    await first.focus();
    await page.keyboard.press("Enter");
    if (index < 5) await expect(page.getByRole("progressbar", { name: `Warm-up ${index + 2} of 6` })).toBeVisible();
  }
  const choice = page.locator("[data-semantic-option]").first();
  await expect(choice).toBeEnabled({ timeout: 20_000 });
  const scenarioImage = page.locator('[data-asset-kind="approved_image"]');
  await expect(scenarioImage).toHaveAttribute("role", "img");
  await expect(scenarioImage).toHaveAttribute("aria-label", /Five people stand on one branch/);
  await expect(scenarioImage.locator("img")).toHaveCount(1);
  const before = await scenarioImage.boundingBox();
  await page.waitForTimeout(1_100);
  const after = await scenarioImage.boundingBox();
  expect(before).toEqual(after);
  await expectNoAxeViolations(page);

  await choice.focus();
  await page.keyboard.press("Space");
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();
  await page.getByRole("button", { name: "Lock it in" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Next dilemma" })).toBeVisible();

  const targets = await page.locator("main button:visible, header a:visible, header button:visible, footer a:visible, main input:visible, main select:visible").evaluateAll((elements) => elements.map((element) => {
    const box = element.getBoundingClientRect();
    return { label: element.getAttribute("aria-label") ?? element.textContent?.trim(), width: box.width, height: box.height };
  }));
  expect(targets.filter((target) => target.width < 44 || target.height < 44), JSON.stringify(targets)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

  await page.setViewportSize({ width: 640, height: 900 });
  await page.evaluate(() => { document.documentElement.style.zoom = "200%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
