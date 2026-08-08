import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function enterDirectPlay(page: Page, setSlug: string, title: string) {
  await page.goto(`/play/${setSlug}`);
  const start = page.getByRole("button", { name: `Start ${title}` });
  if (await page.getByRole("checkbox", { name: "I am 16 or older." }).count()) {
    await page.getByRole("checkbox", { name: "I am 16 or older." }).check();
  }
  await start.click();
  for (let current = 1; current <= 4; current += 1) {
    await expect(page.getByText(`Warm-up ${current} of 4`, { exact: true })).toBeVisible();
    await page.locator('[aria-label^="Choices for"]').getByRole("button").first().click();
    if (current < 4) await expect(page.getByText(`Warm-up ${current + 1} of 4`, { exact: true })).toBeVisible();
  }
  await expect(page.getByText("Question 1 of 10", { exact: true }).first()).toBeVisible();
}

async function chooseAndLock(page: Page, question: number) {
  await expect(page.getByText(`Question ${question} of 10`, { exact: true }).first()).toBeVisible();
  const choices = page.locator('[data-semantic-option]');
  await choices.first().click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeVisible();
  const startedAt = performance.now();
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByText("Choice locked.", { exact: true })).toBeVisible();
  const acknowledgementMs = performance.now() - startedAt;
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: question < 10 ? "Next dilemma" : "See my results" }).click();
  if (question < 10) await expect(page.getByText(`Question ${question + 1} of 10`, { exact: true }).first()).toBeVisible();
  else await expect(page.getByRole("heading", { name: "Your ten decisions." })).toBeVisible();
  return acknowledgementMs;
}

test("desktop guest revises, resumes, times, and locks all ten High Stakes choices", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop journey only");
  await enterDirectPlay(page, "high-stakes-v1", "High Stakes");

  const lock = page.getByRole("button", { name: "Lock it in" });
  await expect(lock).toBeDisabled();
  const choices = page.locator('[data-semantic-option]');
  await choices.first().click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeVisible();
  await choices.nth(1).click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeVisible();
  await expect(lock).toBeEnabled();

  await page.waitForTimeout(1100);
  const beforeReload = await page.locator("[class*='timer'] strong").textContent();
  await page.reload();
  await expect(page.getByText("Provisional choice restored.", { exact: true })).toBeVisible();
  await expect(page.locator('[aria-pressed="true"]')).toHaveCount(1);
  expect(await page.locator("[class*='timer'] strong").textContent()).not.toBe("0:00");

  const duplicate = await context.newPage();
  await duplicate.goto("/play/high-stakes-v1");
  await expect(duplicate.getByText("Provisional choice restored.", { exact: true })).toBeVisible();
  await expect(duplicate.locator('[aria-pressed="true"]')).toHaveCount(1);
  await duplicate.close();
  expect(beforeReload).toMatch(/^0:0[1-9]$/);

  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: "Next dilemma" }).click();
  await expect(page.getByText("Question 2 of 10", { exact: true }).first()).toBeVisible();
  await expect(page.locator('[data-semantic-option]').first()).toBeEnabled();
  await page.locator('[data-semantic-option]').first().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeVisible();
  await page.getByRole("button", { name: "Lock it in" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: "Next dilemma" }).click();

  for (let question = 3; question <= 10; question += 1) await chooseAndLock(page, question);
  await expect(page.getByRole("heading", { name: "Your ten decisions." })).toBeVisible();
});

test("320px guest completes all ten Social Stakes choices without urgency or overflow", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-320", "mobile journey only");
  await enterDirectPlay(page, "social-stakes-v1", "Social Stakes");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.getByText("Thinking time", { exact: true })).toBeVisible();
  await expect(page.getByText("Thinking time counts upward with no limit or penalty.", { exact: true })).toBeAttached();
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""))).toEqual([]);

  const lockAcknowledgements: number[] = [];
  for (let question = 1; question <= 10; question += 1) lockAcknowledgements.push(await chooseAndLock(page, question));
  const measured = lockAcknowledgements.slice(1).sort((a, b) => a - b);
  expect(measured[Math.ceil(measured.length * 0.95) - 1]).toBeLessThanOrEqual(500);
  await expect(page.getByRole("heading", { name: "Your ten decisions." })).toBeVisible();
});
