import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";

type ScrollProbeWindow = Window & {
  __lockScrollCalls?: Array<{ dilemmaVisible: boolean; revealVisible: boolean }>;
  __originalScrollTo?: typeof window.scrollTo;
};

async function expectViewportAtTop(page: Page) {
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
}

async function placeControlBelowTop(page: Page, selector: Locator, requireScrollable = false) {
  await selector.evaluate((element) => {
    element.scrollIntoView({ block: "center" });
    window.scrollBy(0, 50);
  });
  const scrollPosition = await page.evaluate(() => ({
    maximum: document.documentElement.scrollHeight - window.innerHeight,
    current: window.scrollY,
  }));
  if (requireScrollable) {
    expect(scrollPosition.maximum).toBeGreaterThan(0);
    expect(scrollPosition.current).toBeGreaterThan(0);
  }
}

async function installLockScrollProbe(page: Page) {
  await page.evaluate(() => {
    const probe = window as ScrollProbeWindow;
    probe.__lockScrollCalls = [];
    probe.__originalScrollTo = window.scrollTo.bind(window);
    window.scrollTo = ((first?: number | ScrollToOptions, second?: number) => {
      probe.__lockScrollCalls?.push({
        dilemmaVisible: Boolean(document.querySelector("[data-dilemma-id]")),
        revealVisible: Boolean(document.querySelector("[data-ai-result]")),
      });
      if (typeof first === "object") probe.__originalScrollTo?.(first);
      else probe.__originalScrollTo?.(first ?? 0, second ?? 0);
    }) as typeof window.scrollTo;
  });
}

async function readAndRestoreLockScrollProbe(page: Page) {
  return page.evaluate(() => {
    const probe = window as ScrollProbeWindow;
    const calls = probe.__lockScrollCalls ?? [];
    if (probe.__originalScrollTo) window.scrollTo = probe.__originalScrollTo;
    delete probe.__lockScrollCalls;
    delete probe.__originalScrollTo;
    return calls;
  });
}

async function enterDirectPlay(page: Page, title: string, verifyScrollReset = false) {
  await page.goto("/");
  await page.getByRole("button", { name: `Start ${title}` }).click();
  for (let current = 1; current <= 6; current += 1) {
    await expect(page.getByText(`Warm-up ${current} of 6`, { exact: true })).toBeVisible();
    const answer = page.locator('[aria-label^="Choices for"]').getByRole("button").first();
    if (verifyScrollReset) await placeControlBelowTop(page, answer);
    await answer.click();
    if (current < 6) {
      await expect(page.getByText(`Warm-up ${current + 1} of 6`, { exact: true })).toBeVisible();
      if (verifyScrollReset) await expectViewportAtTop(page);
    }
  }
  await expect(page.getByText("Question 1 of 10", { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  if (verifyScrollReset) await expectViewportAtTop(page);
}

async function chooseAndLock(page: Page, question: number, verifyScrollReset = false) {
  await expect(page.getByText(`Question ${question} of 10`, { exact: true }).first()).toBeVisible();
  const choices = page.locator('[data-semantic-option]');
  const lock = page.getByRole("button", { name: "Lock it in" });
  await choices.first().click();
  await expect(lock).toBeEnabled();
  if (verifyScrollReset) await placeControlBelowTop(page, lock, true);
  if (verifyScrollReset) await installLockScrollProbe(page);
  const startedAt = performance.now();
  await lock.click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  if (verifyScrollReset) {
    await expectViewportAtTop(page);
    const scrollCalls = await readAndRestoreLockScrollProbe(page);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls.every((call) => !call.dilemmaVisible && call.revealVisible)).toBe(true);
  }
  const acknowledgementMs = performance.now() - startedAt;
  const continueButton = page.getByRole("button", { name: question < 10 ? "Next dilemma" : "See my results" });
  if (verifyScrollReset) await placeControlBelowTop(page, continueButton, true);
  await continueButton.click();
  if (question < 10) await expect(page.getByText(`Question ${question + 1} of 10`, { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  else await expect(page.getByRole("heading", { name: "Your ten Trolley decisions." })).toBeVisible({ timeout: 30_000 });
  if (verifyScrollReset) await expectViewportAtTop(page);
  return acknowledgementMs;
}

test("lock scrolls only after the reveal mounts", async ({ page }) => {
  test.setTimeout(45_000);
  await enterDirectPlay(page, "High Stakes");

  const lock = page.getByRole("button", { name: "Lock it in" });
  await page.locator("[data-semantic-option]").first().click();
  await expect(lock).toBeEnabled();
  await placeControlBelowTop(page, lock, true);
  await installLockScrollProbe(page);
  await lock.click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await expectViewportAtTop(page);

  const scrollCalls = await readAndRestoreLockScrollProbe(page);
  expect(scrollCalls.length).toBeGreaterThan(0);
  expect(scrollCalls.every((call) => !call.dilemmaVisible && call.revealVisible)).toBe(true);
});

test("desktop guest revises, resumes, times, and locks all ten High Stakes choices", async ({ page, context }, testInfo) => {
  test.setTimeout(90_000);
  test.skip(testInfo.project.name !== "desktop-chrome", "desktop journey only");
  await enterDirectPlay(page, "High Stakes");

  const lock = page.getByRole("button", { name: "Lock it in" });
  await expect(lock).toBeDisabled();
  const choices = page.locator('[data-semantic-option]');
  await choices.first().click();
  await expect(lock).toBeEnabled();
  await choices.nth(1).click();
  await expect(lock).toBeEnabled();
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();

  await page.waitForTimeout(2100);
  const beforeReload = await page.locator("[class*='timer'] strong").textContent();
  await page.reload();
  await expect(page.getByText("Provisional choice restored.", { exact: true })).toBeAttached();
  await expect(page.locator('[aria-pressed="true"]')).toHaveCount(1);
  await expect(page.locator('[data-semantic-option]').first()).toBeEnabled();
  expect(await page.locator("[class*='timer'] strong").textContent()).not.toBe("0:30");

  const duplicate = await context.newPage();
  await duplicate.goto("/play/high-stakes-v1");
  await expect(duplicate.getByText("Provisional choice restored.", { exact: true })).toBeAttached();
  await expect(duplicate.locator('[aria-pressed="true"]')).toHaveCount(1);
  await duplicate.close();
  expect(beforeReload).toMatch(/^0:2[6-9]$/);

  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: "Next dilemma" }).click();
  await expect(page.getByText("Question 2 of 10", { exact: true }).first()).toBeVisible();
  await expect(page.locator('[data-semantic-option]').first()).toBeEnabled();
  await page.locator('[data-semantic-option]').first().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/selected provisionally\. Saved\./)).toBeAttached();
  await page.getByRole("button", { name: "Lock it in" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: /You chose/ })).toBeVisible();
  await page.getByRole("button", { name: "Next dilemma" }).click();

  for (let question = 3; question <= 10; question += 1) await chooseAndLock(page, question);
  await expect(page.getByRole("heading", { name: "Your ten Trolley decisions." })).toBeVisible();
});

test("320px guest completes all ten Social Stakes choices with an accessible countdown and no overflow", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  test.skip(testInfo.project.name !== "mobile-320", "mobile journey only");
  await enterDirectPlay(page, "Social Stakes", true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.getByText("Time to decide", { exact: true })).toBeVisible();
  await expect(page.getByText("You have 30 seconds before overtime begins. Overtime never chooses for you or affects your result.", { exact: true })).toBeAttached();
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""))).toEqual([]);

  const lockAcknowledgements: number[] = [];
  for (let question = 1; question <= 10; question += 1) lockAcknowledgements.push(await chooseAndLock(page, question, true));
  const measured = lockAcknowledgements.slice(1).sort((a, b) => a - b);
  expect(measured[Math.ceil(measured.length * 0.95) - 1]).toBeLessThanOrEqual(500);
  await expect(page.getByRole("heading", { name: "Your ten Trolley decisions." })).toBeVisible();
});
