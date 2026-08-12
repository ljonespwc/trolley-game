import { expect, test, type Page } from "@playwright/test";

type MailList = { messages: Array<{ ID: string; To: Array<{ Address: string }>; Subject: string }> };
type MailMessage = { Text: string; HTML: string };

async function codeFor(email: string) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const list = await fetch("http://127.0.0.1:54324/api/v1/messages").then((response) => response.json() as Promise<MailList>);
    const hit = list.messages.find((message) => message.To.some((recipient) => recipient.Address === email) && /Trolley sign-in code/.test(message.Subject));
    if (hit) {
      const message = await fetch(`http://127.0.0.1:54324/api/v1/message/${hit.ID}`).then((response) => response.json() as Promise<MailMessage>);
      const code = `${message.Text}${message.HTML}`.match(/\b\d{6}\b/)?.[0];
      if (code) return code;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("OTP absent");
}

async function signIn(page: Page, email: string) {
  await page.goto("/sign-in?next=/account");
  await page.getByLabel("Display name").fill("Ａlex\u200b  Test");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send my code" }).click();
  await page.getByLabel("Digit 1 of 6").click();
  await page.keyboard.type(await codeFor(email));
  await page.getByRole("button", { name: "Verify code" }).click();
  await expect(page).toHaveURL(/\/account$/);
}

test("normalized identity and support reporting work while deferred data-rights routes stay absent", async ({ page }, testInfo) => {
  const email = `m7a-${testInfo.project.name}-${Date.now()}@trolley.local`;
  await signIn(page, email);
  await expect(page.getByRole("heading", { name: "Hi, Alex Test." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Support", exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Support", exact: true }).click();
  await page.getByLabel("Reason for contacting me").selectOption("privacy_safety");
  await page.getByRole("button", { name: "Send to Lance" }).click();
  await expect(page.getByRole("status")).toContainText("Thanks—your message is on its way.");

  const exportResponse = await page.request.get("/account/export");
  expect(exportResponse.status()).toBe(404);

  await page.goto("/account/data");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});
