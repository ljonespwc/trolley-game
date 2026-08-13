import { expect, type Page, test } from "@playwright/test";

async function expectQuestion(page: Page, question: number) {
  await expect(page.getByText(`Question ${question} of 10`, { exact: true }).first()).toBeVisible({ timeout: 15_000 });
}

async function reachFirstQuestion(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Start High Stakes" }).click();
  for (let question = 1; question <= 6; question += 1) {
    await page.locator('[aria-label^="Choices for"]').getByRole("button").first().click();
  }
  await expectQuestion(page, 1);
}

test("the discontinued public board routes are gone", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop route contract only");
  const response = await page.goto("/humanity");
  expect(response?.status()).toBe(404);
  await expect(page.getByText(/could not be found/i)).toBeVisible();
});

test("locked direct reveal survives refresh without a separate player board", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop reveal contract only");
  await reachFirstQuestion(page);
  await page.locator("[data-semantic-option]").first().click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Humanity|public board/i })).toHaveCount(0);
});
