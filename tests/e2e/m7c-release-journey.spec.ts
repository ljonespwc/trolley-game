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
  throw new Error(`Expected local email absent for ${email}.`);
}

async function signIn(page: Page, email: string, name: string, next: string) {
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.locator('input[name="displayName"]').fill(name);
  await page.locator('input[name="email"]').fill(email);
  await page.getByRole("button", { name: "Send my code" }).click();
  const message = await getMail(email, /Trolley sign-in code/);
  const code = `${message.Text}${message.HTML}`.match(/\b\d{6}\b/)?.[0];
  expect(code).toBeTruthy();
  await page.getByLabel("Digit 1 of 6").click();
  await page.keyboard.type(code!);
  await page.getByRole("button", { name: "Verify code" }).click();
  await expect(page).toHaveURL(new RegExp(`${next.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
}

async function finishSoloRun(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Start High Stakes" }).click();
  for (let index = 0; index < 4; index += 1) await page.locator('[aria-label^="Choices for"]').getByRole("button").first().click();
  for (let question = 1; question <= 10; question += 1) {
    await page.locator("[data-semantic-option]").first().click();
    await page.getByRole("button", { name: "Lock it in" }).click();
    await page.getByRole("button", { name: question < 10 ? "Next dilemma" : "See my results" }).click();
  }
  await expect(page.getByRole("heading", { name: "Your ten Trolley decisions." })).toBeVisible();
}

function invitationPath(text: string) {
  const match = decodeURIComponent(text).match(/\/invite\/[A-Za-z0-9_-]{43}/);
  if (!match) throw new Error("Private invitation path absent.");
  return match[0];
}

test("one release-shaped journey reaches Pair, recursive sharing, and Your Circle management", async ({ browser, page }, testInfo) => {
  test.setTimeout(180_000);
  const stamp = `${testInfo.project.name}-${Date.now()}`;
  const ownerEmail = `release-owner-${stamp}@trolley.local`;
  const recipientEmail = `release-recipient-${stamp}@trolley.local`;

  await finishSoloRun(page);
  await signIn(page, ownerEmail, "Alex", "/play/high-stakes-v1");
  await page.goto("/invite/new/high-stakes-v1");
  const privateToken = await page.locator('input[name="token"]').inputValue();
  await page.getByRole("checkbox", { name: /I understand/ }).check();
  await page.getByRole("button", { name: "Create Private Link" }).click();
  const invitePath = invitationPath(`/invite/${privateToken}`);

  const recipientContext = await browser.newContext();
  const recipient = await recipientContext.newPage();
  await signIn(recipient, recipientEmail, "Jordan", invitePath);
  await recipient.getByRole("button", { name: "Start High Stakes" }).click();
  for (let index = 0; index < 4; index += 1) {
    await recipient.locator('[aria-label^="Choices for"]').getByRole("button").first().click();
  }
  for (let question = 1; question <= 10; question += 1) {
    await recipient.locator("[data-semantic-option]").first().click();
    await recipient.getByRole("button", { name: "Lock it in" }).click();
    await recipient.getByRole("button", { name: question < 10 ? "Next dilemma" : "See my results" }).click();
  }
  await expect(recipient.getByRole("heading", { name: "Your ten Trolley decisions." })).toBeVisible();
  await recipient.getByRole("link", { name: /See Your Comparison/ }).click();
  await expect(recipient).toHaveURL(/\/pair\/[0-9a-f-]{36}$/);
  await expect(recipient.locator('ol[aria-label="Private answer comparison"] > li')).toHaveCount(10);
  await recipient.getByRole("link", { name: /Invite a Friend/ }).click();
  await expect(recipient).toHaveURL(/\/invite\/new\/high-stakes-v1$/);
  await recipient.getByRole("checkbox", { name: /I understand/ }).check();
  await recipient.getByRole("button", { name: "Create Private Link" }).click();
  await expect(recipient).toHaveURL(/\/circle\/high-stakes-v1$/);
  await expect(recipient.getByRole("button", { name: "Share link" })).toBeVisible();

  await page.goto("/circle/high-stakes-v1");
  await expect(page.getByRole("heading", { name: "Your Circle." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Jordan" })).toBeVisible();
  await expect(page.getByText("One finished comparison.")).toBeVisible();
  await expect(page.getByRole("link", { name: "View result" })).toBeVisible();
  await recipientContext.close();
});
