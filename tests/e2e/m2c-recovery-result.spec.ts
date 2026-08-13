import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

test.describe.configure({ timeout: 90_000 });

async function expectQuestion(page: Page, question: number) {
  await expect(page.getByText(`Question ${question} of 10`, { exact: true }).first()).toBeVisible({ timeout: 15_000 });
}

async function startRun(page: Page, modeTitle: string) {
  await page.goto("/");
  await page.getByRole("button", { name: `Start ${modeTitle}` }).click();
  for (let current = 1; current <= 6; current += 1) {
    await expect(page.getByText(`Warm-up ${current} of 6`, { exact: true })).toBeVisible();
    await page.locator('[aria-label^="Choices for"]').getByRole("button").first().click();
  }
}

async function lockQuestion(page: Page, question: number) {
  await expectQuestion(page, question);
  await page.locator('[data-semantic-option]').first().click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: question < 10 ? "Next dilemma" : "See my results" }).click();
  if (question < 10) await expectQuestion(page, question + 1);
}

async function finishRemaining(page: Page, firstQuestion: number) {
  for (let question = firstQuestion; question <= 10; question += 1) await lockQuestion(page, question);
  await expect(page.getByRole("heading", { name: "Your ten Trolley decisions." })).toBeVisible();
}

test("guest recovers question six and reaches a no-email factual result", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop recovery journey only");
  await startRun(page, "High Stakes");
  for (let question = 1; question <= 5; question += 1) await lockQuestion(page, question);

  await expectQuestion(page, 6);
  await page.locator('[data-semantic-option]').nth(1).click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();
  await page.waitForTimeout(1100);
  await page.reload();
  await expect(page.getByText("Provisional choice restored.", { exact: true })).toBeAttached();
  await expect(page.locator('[data-semantic-option][aria-pressed="true"]')).toHaveCount(1);
  expect(await page.locator("[class*='timer'] strong").textContent()).not.toBe("0:00");

  await page.goto("/");
  await page.goBack();
  await expectQuestion(page, 6);
  await expect(page.getByText("Provisional choice restored.", { exact: true })).toBeAttached();

  const reopened = await context.newPage();
  await reopened.goto("/play/high-stakes-v1");
  await expectQuestion(reopened, 6);
  await expect(reopened.getByText("Provisional choice restored.", { exact: true })).toBeAttached();
  await reopened.close();

  await context.setOffline(true);
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByText("Network interrupted the acknowledgement. It is safe to try the same lock again.", { exact: true })).toBeVisible();
  await context.setOffline(false);
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: "Next dilemma" }).click();
  await expectQuestion(page, 7);

  await page.locator('[data-semantic-option]').first().click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();
  const duplicate = await context.newPage();
  await duplicate.goto("/play/high-stakes-v1");
  await expect(duplicate.getByText("Provisional choice restored.", { exact: true })).toBeAttached();
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: "Next dilemma" }).click();
  await expectQuestion(page, 8);
  await duplicate.getByRole("button", { name: "Lock it in" }).click();
  await expectQuestion(duplicate, 8);
  await duplicate.close();

  await finishRemaining(page, 8);
  await expect(page.getByRole("region", { name: "High Stakes result summary" })).toBeVisible();
  await expect(page.getByRole("list", { name: "High Stakes decision trail" }).getByRole("listitem")).toHaveCount(10);
  await expect(page.locator('input[type="email"]')).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Your ten Trolley decisions." })).toBeVisible();
  await page.getByRole("button", { name: /Play Social Stakes/ }).click();
  await expect(page.getByText("AI is locking in its predictions", { exact: true })).toBeVisible();
  await expect(page.getByText("Warm-up 1 of 6", { exact: true })).toHaveCount(0);
  await expectQuestion(page, 1);
});

test("factual result remains accessible at 320px", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-320", "mobile result journey only");
  await startRun(page, "Social Stakes");
  await finishRemaining(page, 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""))).toEqual([]);
});
