import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function reachFirstQuestion(page: Page) {
  await page.goto("/play/high-stakes-v1");
  await page.getByRole("checkbox", { name: "I am 16 or older." }).check();
  await page.getByRole("button", { name: "Start High Stakes" }).click();
  for (let question = 1; question <= 4; question += 1) {
    await page.locator('[aria-label^="Choices for"]').getByRole("button").first().click();
  }
  await expect(page.getByText("Question 1 of 10", { exact: true }).first()).toBeVisible();
}

test("public Humanity boards stay mode-separated and non-directional", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop board contract only");
  await page.goto("/humanity");
  await expect(page.getByRole("heading", { name: "Two different contests. No blended score." })).toBeVisible();
  await expect(page.getByRole("link", { name: /High Stakes/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Social Stakes/ })).toBeVisible();
  await page.getByRole("link", { name: /High Stakes/ }).click();
  await expect(page.getByRole("heading", { name: "Can AI predict our choices?" })).toBeVisible();
  await expect(page.getByText("AI 0 · Humanity 0", { exact: true })).toBeVisible();
  await expect(page.locator("ol > li")).toHaveCount(10);
  await expect(page.getByText(/Participants choosing Option A/)).toHaveCount(0);
  await expect(page.getByText(/AI’s launch forecast for Option A/)).toHaveCount(0);
  await expect(page.getByText(/representative population/)).toBeVisible();
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]);
});

test("locked direct reveal survives refresh and unlocks only threshold-safe Humanity detail", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop reveal contract only");
  await reachFirstQuestion(page);
  await page.locator("[data-semantic-option]").first().click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await expect(page.getByText("The AI couldn’t lock a prediction for this round.", { exact: true })).toBeVisible();
  await expect(page.getByText(/eligible choices so far|No eligible AI predictions so far/)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: "Next dilemma" }).click();
  await expect(page.getByText("Question 2 of 10", { exact: true }).first()).toBeVisible();
  await page.goto("/humanity/high-stakes-v1");
  await expect(page.getByText("n=1 eligible answers", { exact: true })).toBeVisible();
  await expect(page.getByText("Not enough answers yet", { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/Participants choosing Option A/)).toHaveCount(0);
});
