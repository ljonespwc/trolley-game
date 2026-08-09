import { expect, test, type Page } from "@playwright/test";

type MailList = { messages: Array<{ ID: string; To: Array<{ Address: string }>; Subject: string }> };
type MailMessage = { Text: string; HTML: string };

async function getMail(email: string, subject: RegExp) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const list = await fetch("http://127.0.0.1:54324/api/v1/messages").then((response) => response.json() as Promise<MailList>);
    const hit = list.messages.find((message) => message.To.some((recipient) => recipient.Address === email) && subject.test(message.Subject));
    if (hit) return fetch(`http://127.0.0.1:54324/api/v1/message/${hit.ID}`).then((response) => response.json() as Promise<MailMessage>);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Expected email absent for ${email}`);
}

async function signIn(page: Page, email: string, name: string, next: string) {
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Display name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send my code" }).click();
  const mail = await getMail(email, /Trolley sign-in code/);
  const code = `${mail.Text}${mail.HTML}`.match(/\b\d{6}\b/)![0];
  await page.getByLabel("Digit 1 of 6").click();
  await page.keyboard.type(code);
  await page.getByRole("button", { name: "Accept and continue" }).click();
  await expect(page).toHaveURL(new RegExp(`${next.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
}

async function finishSoloRun(page: Page) {
  await page.goto("/play/high-stakes-v1");
  await page.getByRole("checkbox", { name: "I am 16 or older." }).check();
  await page.getByRole("button", { name: "Start High Stakes" }).click();
  for (let index = 0; index < 4; index += 1) await page.locator('[aria-label^="Choices for"]').getByRole("button").first().click();
  for (let question = 1; question <= 10; question += 1) {
    await page.locator("[data-semantic-option]").first().click();
    await page.getByRole("button", { name: "Lock it in" }).click();
    await page.getByRole("button", { name: question < 10 ? "Next dilemma" : "See my results" }).click();
  }
  await expect(page.getByRole("heading", { name: "Your ten decisions." })).toBeVisible();
}

function invitationPath(href: string) {
  const match = decodeURIComponent(href).match(/\/invite\/[A-Za-z0-9_-]{43}/);
  if (!match) throw new Error("Invitation link absent");
  return match[0];
}

test("a completed Pair is private, symmetric, evidence-backed, and recursive", async ({ browser, page }, testInfo) => {
  test.setTimeout(120_000);
  const stamp = `${testInfo.project.name}-${Date.now()}`;
  const ownerEmail = `owner5b-${stamp}@trolley.local`;
  await finishSoloRun(page);
  await signIn(page, ownerEmail, "Alex", "/play/high-stakes-v1");
  await page.goto("/invite/new/high-stakes-v1");
  await page.getByRole("checkbox", { name: /I understand/ }).check();
  await page.getByRole("button", { name: "Create Private Link" }).click();
  const invitePath = invitationPath(await page.locator('a[href^="mailto:"]').getAttribute("href") ?? "");

  const recipientContext = await browser.newContext();
  const recipient = await recipientContext.newPage();
  await signIn(recipient, `player5b-${stamp}@trolley.local`, "Jordan", invitePath);
  await recipient.getByRole("button", { name: "Accept and continue" }).click();
  await recipient.getByRole("button", { name: "Start High Stakes" }).click();
  for (let question = 1; question <= 10; question += 1) {
    await recipient.locator('section[aria-labelledby="you-choice"] [data-semantic-option]').first().click();
    await recipient.locator('section[aria-labelledby="subject-choice"] [data-semantic-option]').nth(question <= 7 ? 0 : 1).click();
    if (question === 1) await recipient.getByRole("radio", { name: "Sure", exact: true }).check();
    await recipient.getByRole("button", { name: "Lock both choices" }).click();
    await recipient.getByRole("button", { name: question < 10 ? "Next combined round" : "See Pair result" }).click();
  }

  await expect(recipient).toHaveURL(/\/pair\/[0-9a-f-]{36}$/);
  await expect(recipient.getByRole("heading", { name: "Wait—you chose that?" })).toBeVisible();
  await expect(recipient.getByText(/Jordan knew \d+ of 10/)).toBeVisible();
  await expect(recipient.getByText(/You made the same choice on \d+ of 10/)).toBeVisible();
  await expect(recipient.locator('ol[aria-label="Private Pair comparison"] > li')).toHaveCount(10);
  await expect(recipient.getByRole("heading", { name: "What happened between your answers" })).toBeVisible();
  const readyMail = await getMail(ownerEmail, /finished your Trolley challenge/);
  const readyCopy = `${readyMail.Text}\n${readyMail.HTML}`;
  expect(readyCopy).toContain("private Friend vs AI result is ready");
  expect(readyCopy).toContain("contains no answers, scores, or other Circle members");
  expect(readyCopy).not.toMatch(/knew \d+ of 10|Surprise-weighted|You made the same choice/);
  const pairPath = new URL(recipient.url()).pathname;

  await page.goto(pairPath);
  await expect(page.getByRole("heading", { name: "Wait—you chose that?" })).toBeVisible();
  await expect(page.getByText(/Jordan knew \d+ of 10/)).toBeVisible();
  await expect(page.locator('ol[aria-label="Private Pair comparison"] > li')).toHaveCount(10);

  await recipient.getByRole("checkbox", { name: /When you both finish/ }).check();
  await recipient.getByRole("button", { name: "Challenge someone about you" }).click();
  await expect(recipient).toHaveURL(/\/invite\/share\/[A-Za-z0-9_-]{43}$/);
  await expect(recipient.getByRole("button", { name: "Share private challenge" })).toBeVisible();
  await expect(recipient.getByRole("button", { name: "Copy private link" })).toBeVisible();
  await expect(recipient.getByRole("link", { name: "Send by email" })).toBeVisible();
  await expect(recipient.getByText(/proves only that local action/)).toBeVisible();
  await recipientContext.close();
});
