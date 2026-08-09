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
  await page.getByRole("button", { name: "Accept and continue" }).click();
  await expect(page).toHaveURL(/\/account$/);
}

test("normalized identity, scoped export, report, and deletion request form one auditable rights path", async ({ page }, testInfo) => {
  const email = `m7a-${testInfo.project.name}-${Date.now()}@trolley.local`;
  await signIn(page, email);
  await expect(page.getByRole("heading", { name: "Hi, Alex Test." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Support", exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Support", exact: true }).click();
  await page.getByLabel("What happened?").selectOption("privacy");
  await page.getByRole("button", { name: "Submit report" }).click();
  await expect(page.getByRole("status")).toContainText("Report recorded");

  const exportResponse = await page.request.get("/account/export");
  expect(exportResponse.status()).toBe(200);
  const exported = await exportResponse.json();
  expect(exported.account.email).toBe(email);
  expect(exported.account.display_name).toBe("Alex Test");
  expect(exported).toEqual(expect.objectContaining({
    runs: expect.any(Array), answers: expect.any(Array), predictions: expect.any(Array), memberships: expect.any(Array),
    invitations: expect.any(Array), friendPredictions: expect.any(Array), consents: expect.any(Array), reports: expect.any(Array), deletionJobs: expect.any(Array),
  }));
  expect(exported.reports).toHaveLength(1);
  expect(JSON.stringify(exported)).not.toContain("recipient_email_encrypted");
  expect(JSON.stringify(exported)).not.toContain("token_hash");

  await page.goto("/account/data");
  await page.getByRole("button", { name: "Request account deletion" }).click();
  await expect(page).toHaveURL(/\/support\?deletion=requested$/);
  await expect(page.getByRole("status")).toContainText("sessions were revoked");
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in\?next=(?:%2F|\/)account$/);
});
