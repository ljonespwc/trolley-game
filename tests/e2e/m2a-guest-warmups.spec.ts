import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("guest completes one shared warm-up profile and reuses it across modes", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop journey only");
  await page.goto("/play/high-stakes-v1");

  await page.getByRole("button", { name: "Start High Stakes" }).click();
  await expect(page).toHaveURL(/age=required/);
  await expect(page.getByText("You must be 16 or older to play Trolley.", { exact: true })).toBeVisible();
  expect((await context.cookies()).some((cookie) => cookie.name === "trolley_guest")).toBe(false);

  await page.getByRole("checkbox", { name: "I am 16 or older." }).check();
  await page.getByRole("button", { name: "Start High Stakes" }).click();
  await expect(page.getByText("Warm-up 1 of 4", { exact: true })).toBeVisible();

  const guestCookie = (await context.cookies()).find((cookie) => cookie.name === "trolley_guest");
  expect(guestCookie).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax" });
  expect(guestCookie!.expires - Date.now() / 1000).toBeGreaterThan(2_500_000);
  const firstPrompt = await page.getByRole("heading", { level: 1 }).textContent();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(firstPrompt!);

  for (let current = 1; current <= 4; current += 1) {
    await expect(page.getByText(`Warm-up ${current} of 4`, { exact: true })).toBeVisible();
    const choices = page.locator('[aria-label^="Choices for"]').getByRole("button");
    await expect(choices).toHaveCount(2);
    await choices.first().click();
    if (current === 1) {
      const duplicateTab = await context.newPage();
      await duplicateTab.goto("/play/high-stakes-v1");
      await expect(duplicateTab.getByText("Warm-up 2 of 4", { exact: true })).toBeVisible();
      await duplicateTab.close();
    }
    if (current < 4) {
      await expect(page.getByText(`Warm-up ${current + 1} of 4`, { exact: true })).toBeVisible();
    }
  }

  await expect(page.getByRole("heading", { name: "Your first dilemma is ready." })).toBeVisible();
  await expect(page.getByText("Four clues saved", { exact: true })).toBeVisible();
  await page.goto("/play/social-stakes-v1");
  await expect(page.getByText("already saved in this browser")).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await page.getByRole("button", { name: "Start Social Stakes" }).click();
  await expect(page.getByText("Shared warm-up profile reused", { exact: true })).toBeVisible();
  await expect(page.getByText("Warm-up 1 of 4", { exact: true })).toHaveCount(0);
});

test("age gate remains accessible at 320px", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-320", "mobile project only");
  await page.goto("/play/social-stakes-v1");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""))).toEqual([]);
});
