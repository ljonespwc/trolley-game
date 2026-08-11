import { expect, test, type Page } from "@playwright/test";

type MailpitList = { messages: Array<{ ID: string; To: Array<{ Address: string }> }> };
type MailpitMessage = { Text: string; HTML: string };

async function codeFor(email: string): Promise<string> {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const list = await fetch("http://127.0.0.1:54324/api/v1/messages").then((response) => response.json() as Promise<MailpitList>);
    const match = list.messages.find((message) => message.To.some((recipient) => recipient.Address === email));
    if (match) {
      const message = await fetch(`http://127.0.0.1:54324/api/v1/message/${match.ID}`).then((response) => response.json() as Promise<MailpitMessage>);
      const code = `${message.Text}\n${message.HTML}`.match(/\b\d{6}\b/)?.[0];
      if (code) return code;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("Passwordless code did not reach local Mailpit.");
}

async function signIn(page: Page, email: string, displayName: string) {
  await page.goto("/sign-in?next=/account");
  await page.getByLabel("Display name").fill(displayName);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send my code" }).click();
  await expect(page).toHaveURL(/\/auth\/confirm\?sent=1$/);
  expect(page.url()).not.toContain("token");
  await page.getByLabel("Digit 1 of 6").click();
  await page.keyboard.type(await codeFor(email));
  await page.getByRole("button", { name: "Verify code" }).click();
  await expect(page).toHaveURL(/\/account$/);
}

test("GET confirmation is inert and one-time code creates a private cross-device account", async ({ browser, page }, testInfo) => {
  await page.goto("/auth/confirm");
  await expect(page.getByText("This sign-in attempt expired or is unavailable.")).toBeVisible();
  expect((await page.context().cookies()).some((cookie) => cookie.name.startsWith("sb-"))).toBe(false);

  const email = `m4a-${testInfo.project.name}-${Date.now()}@trolley.local`;
  await signIn(page, email, "Private Player");
  expect((await page.context().cookies()).some((cookie) => cookie.name === "trolley_returning_player" && cookie.value === "1")).toBe(true);
  await expect(page.getByRole("heading", { name: "Hi, Private Player." })).toBeVisible();
  await expect(page.getByText("Your email remains private.")).toBeVisible();
  const exportResponse = await page.request.get("/account/export");
  expect(exportResponse.status()).toBe(200);
  expect((await exportResponse.json()).account.email).toBe(email);

  const otherDevice = await browser.newContext();
  const otherPage = await otherDevice.newPage();
  await signIn(otherPage, email, "Attempted Rename");
  await expect(otherPage.getByRole("heading", { name: "Hi, Private Player." })).toBeVisible();
  await otherDevice.close();
});

test("account and export reject an unverified browser", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in\?next=(?:%2F|\/)account$/);
  const response = await page.request.get("/account/export", { maxRedirects: 0 });
  expect(response.status()).toBe(401);
});

test("returning-player recovery asks only for the account email", async ({ page }) => {
  await page.goto("/sign-in?reason=session-expired&next=/circles");

  await expect(page.getByRole("heading", { name: "Let’s get you back in." })).toBeVisible();
  await expect(page.getByText("Your saved decisions, results, and invitations are still connected to your account.")).toBeVisible();
  await expect(page.getByLabel("Display name")).toHaveCount(0);
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.locator('input[name="nextPath"]')).toHaveValue("/circles");
});

test("a returning-player marker recovers a missing auth session", async ({ context, page }) => {
  await context.addCookies([{
    name: "trolley_returning_player",
    value: "1",
    url: "http://127.0.0.1:3000",
    httpOnly: true,
    sameSite: "Lax",
  }]);

  await page.goto("/results");

  await expect(page).toHaveURL(/\/sign-in\?reason=session-expired&next=(?:%2F|\/)results$/);
  await expect(page.getByRole("heading", { name: "Let’s get you back in." })).toBeVisible();
  await expect(page.getByLabel("Display name")).toHaveCount(0);
});

test("a stale returning-player marker can be cleared to start again", async ({ context, page }) => {
  await context.addCookies([{
    name: "trolley_returning_player",
    value: "1",
    url: "http://127.0.0.1:3000",
    httpOnly: true,
    sameSite: "Lax",
  }]);

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Let’s get you back in." })).toBeVisible();
  await page.getByRole("button", { name: "Start a new game instead" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /The Trolley Problem/ })).toBeVisible();
  expect((await context.cookies()).some((cookie) => cookie.name === "trolley_returning_player")).toBe(false);
});
