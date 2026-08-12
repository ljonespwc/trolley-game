import { expect, test, type Page } from "@playwright/test";

type MessageList = { messages: Array<{ ID: string; To: Array<{ Address: string }> }> };
type Message = { Text: string; HTML: string };

async function signIn(page: Page, email: string) {
  await page.goto("/sign-in?next=/circle/high-stakes-v1");
  await page.getByLabel("Display name").fill("Circle Owner");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send my code" }).click();
  const end = Date.now() + 10_000;
  let message: Message | null = null;
  while (Date.now() < end && !message) {
    const list = await fetch("http://127.0.0.1:54324/api/v1/messages").then((response) => response.json() as Promise<MessageList>);
    const hit = list.messages.find((candidate) => candidate.To.some((to) => to.Address === email));
    if (hit) message = await fetch(`http://127.0.0.1:54324/api/v1/message/${hit.ID}`).then((response) => response.json() as Promise<Message>);
    else await new Promise((resolve) => setTimeout(resolve, 200));
  }
  const code = `${message?.Text ?? ""}\n${message?.HTML ?? ""}`.match(/\b\d{6}\b/)?.[0];
  expect(code).toBeTruthy();
  await page.getByLabel("Digit 1 of 6").click();
  await page.keyboard.type(code!);
  await page.getByRole("button", { name: "Verify code" }).click();
  await expect(page).toHaveURL(/\/circle\/high-stakes-v1$/);
}

test("Your Friends stays an invitation dashboard without aggregate insights", async ({ page }, testInfo) => {
  const email = `circle-owner-${testInfo.project.name}-${Date.now()}@trolley.local`;
  await signIn(page, email);

  await expect(page.getByRole("heading", { name: "Your Friends." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "No invitations yet." })).toBeVisible();
  await expect(page.getByText("Ready when you are.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Invite someone" })).toBeVisible();
  await expect(page.getByText(/human model|consensus|three friends|five friends/i)).toHaveCount(0);
});
