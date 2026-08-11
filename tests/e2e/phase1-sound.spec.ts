import { expect, type Page, test } from "@playwright/test";

const expectedSoundAssets = [
  "trolley-snd-001-scenario-door-open.mp3",
  "trolley-snd-002-standard-timer-tick.mp3",
  "trolley-snd-005-option-selected.mp3",
  "trolley-snd-006-selection-changed.mp3",
  "trolley-snd-007-choice-locked.mp3",
  "trolley-snd-008-reveal-arrival.mp3",
  "trolley-snd-009-next-dilemma-trolley-bell.mp3",
  "trolley-snd-010-ai-checkpoint-processing.mp3",
] as const;

async function beginGame(page: Page, modeTitle: "High Stakes" | "Social Stakes") {
  await page.goto("/");
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: `Start ${modeTitle}` }).click();
  for (let current = 1; current <= 4; current += 1) {
    await expect(page.getByText(`Warm-up ${current} of 4`, { exact: true })).toBeVisible();
    await page.locator('[aria-label^="Choices for"]').getByRole("button").first().click();
  }
  await expect(page.getByText("Question 1 of 10", { exact: true }).first()).toBeVisible({ timeout: 20_000 });
}

async function answerAndAdvance(page: Page, question: number, revise = false) {
  await expect(page.getByText(`Question ${question} of 10`, { exact: true }).first()).toBeVisible();
  await page.locator("[data-semantic-option]").first().click();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();
  if (revise) {
    await page.locator("[data-semantic-option]").nth(1).click();
    await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();
  }
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Next dilemma" }).click();
  await expect(page.getByText(`Question ${question + 1} of 10`, { exact: true }).first()).toBeVisible({ timeout: 20_000 });
}

test("approved sounds follow three dilemmas and the mute preference survives refresh", async ({ page }, testInfo) => {
  test.setTimeout(70_000);
  const audioRequests = new Set<string>();
  page.on("request", (request) => {
    const url = request.url();
    if (url.includes("/assets/audio/")) audioRequests.add(url.split("/").at(-1) ?? url);
  });

  const modeTitle = testInfo.project.name === "mobile-320" ? "Social Stakes" : "High Stakes";
  await page.goto("/");
  await page.waitForTimeout(300);
  expect(audioRequests.size).toBe(0);

  await beginGame(page, modeTitle);
  await expect(page.getByRole("button", { name: "Turn sound off" })).toBeVisible();
  if (testInfo.project.name === "mobile-320") {
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }

  await answerAndAdvance(page, 1, true);
  await answerAndAdvance(page, 2);
  await expect(page.getByText("Question 3 of 10", { exact: true }).first()).toBeVisible();
  await expect.poll(() => [...audioRequests].sort()).toEqual([...expectedSoundAssets].sort());
  if (process.env.CAPTURE_SOUND_QA === "1") {
    await page.waitForTimeout(2_100);
    await page.screenshot({
      fullPage: true,
      path: `.sound-production/qa/phase1-${testInfo.project.name}.png`,
    });
  }

  await page.getByRole("button", { name: "Turn sound off" }).click();
  await expect(page.getByRole("button", { name: "Turn sound on" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Turn sound on" })).toBeVisible();
  await page.getByRole("button", { name: "Turn sound on" }).click();
  await expect(page.getByRole("button", { name: "Turn sound off" })).toBeVisible();
});
