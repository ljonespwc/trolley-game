import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function startRun(page: Page, setSlug: string, modeTitle: string) {
  await page.goto(`/play/${setSlug}`);
  await page.getByRole("checkbox", { name: "I am 16 or older." }).check();
  await page.getByRole("button", { name: `Start ${modeTitle}` }).click();
  for (let current = 1; current <= 4; current += 1) {
    await expect(page.getByText(`Warm-up ${current} of 4`, { exact: true })).toBeVisible();
    await page.locator('[aria-label^="Choices for"]').getByRole("button").first().click();
  }
}

async function lockQuestion(page: Page, question: number) {
  await expect(page.getByText(`Question ${question} of 10`, { exact: true }).first()).toBeVisible();
  await page.locator('[data-semantic-option]').first().click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeVisible();
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByText("Choice locked.", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: question < 10 ? "Next dilemma" : "See my results" }).click();
  if (question < 10) await expect(page.getByText(`Question ${question + 1} of 10`, { exact: true }).first()).toBeVisible();
}

async function finishRemaining(page: Page, firstQuestion: number) {
  for (let question = firstQuestion; question <= 10; question += 1) await lockQuestion(page, question);
  await expect(page.getByRole("heading", { name: "Your ten decisions." })).toBeVisible();
}

test("guest recovers question six and reaches a no-email AI-unavailable result", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop recovery journey only");
  await startRun(page, "high-stakes-v1", "High Stakes");
  for (let question = 1; question <= 5; question += 1) await lockQuestion(page, question);

  await expect(page.getByText("Question 6 of 10", { exact: true }).first()).toBeVisible();
  await page.locator('[data-semantic-option]').nth(1).click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeVisible();
  await page.waitForTimeout(1100);
  await page.reload();
  await expect(page.getByText("Provisional choice restored.", { exact: true })).toBeVisible();
  await expect(page.locator('[aria-pressed="true"]')).toHaveCount(1);
  expect(await page.locator("[class*='timer'] strong").textContent()).not.toBe("0:00");

  await page.goto("/");
  await page.goBack();
  await expect(page.getByText("Question 6 of 10", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Provisional choice restored.", { exact: true })).toBeVisible();

  const reopened = await context.newPage();
  await reopened.goto("/play/high-stakes-v1");
  await expect(reopened.getByText("Question 6 of 10", { exact: true }).first()).toBeVisible();
  await expect(reopened.getByText("Provisional choice restored.", { exact: true })).toBeVisible();
  await reopened.close();

  await context.setOffline(true);
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByText("Network interrupted the acknowledgement. It is safe to try the same lock again.", { exact: true })).toBeVisible();
  await context.setOffline(false);
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: "Next dilemma" }).click();
  await expect(page.getByText("Question 7 of 10", { exact: true }).first()).toBeVisible();

  await page.locator('[data-semantic-option]').first().click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeVisible();
  const duplicate = await context.newPage();
  await duplicate.goto("/play/high-stakes-v1");
  await expect(duplicate.getByText("Provisional choice restored.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: "Next dilemma" }).click();
  await expect(page.getByText("Question 8 of 10", { exact: true }).first()).toBeVisible();
  await duplicate.getByRole("button", { name: "Lock it in" }).click();
  await expect(duplicate.getByText("Question 8 of 10", { exact: true }).first()).toBeVisible();
  await duplicate.close();

  await finishRemaining(page, 8);
  await expect(page.getByText("AI prediction unavailable", { exact: true })).toBeVisible();
  await expect(page.getByText("No eligible predictions were created for this run, so there is no accuracy score to show.", { exact: true })).toBeVisible();
  await expect(page.getByRole("list", { name: "High Stakes decision trail" }).getByRole("listitem")).toHaveCount(10);
  await expect(page.locator('input[type="email"]')).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Your ten decisions." })).toBeVisible();
});

test("AI-disabled factual result remains accessible at 320px", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-320", "mobile result journey only");
  await startRun(page, "social-stakes-v1", "Social Stakes");
  await finishRemaining(page, 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""))).toEqual([]);
});
