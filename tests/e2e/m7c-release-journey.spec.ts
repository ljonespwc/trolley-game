import { createHash, randomUUID } from "node:crypto";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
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
  await page.getByLabel("Display name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send my code" }).click();
  const message = await getMail(email, /Trolley sign-in code/);
  const code = `${message.Text}${message.HTML}`.match(/\b\d{6}\b/)?.[0];
  expect(code).toBeTruthy();
  await page.getByLabel("Verification code").fill(code!);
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

function invitationPath(text: string) {
  const match = decodeURIComponent(text).match(/\/invite\/[A-Za-z0-9_-]{43}/);
  if (!match) throw new Error("Private invitation path absent.");
  return match[0];
}

async function seedCircleDepth(client: SupabaseClient, ownerEmail: string, stamp: string) {
  const users = await client.auth.admin.listUsers();
  const owner = users.data.users.find((user) => user.email === ownerEmail)!;
  const run = await client.from("play_runs").select("id,question_set_id").eq("user_id", owner.id).eq("status", "completed").single();
  if (run.error) throw run.error;
  const circle = await client.from("circles").select("id").eq("owner_user_id", owner.id).eq("question_set_id", run.data.question_set_id).single();
  if (circle.error) throw circle.error;
  const answers = await client.from("self_responses").select("dilemma_id,dilemma_version,final_option").eq("play_run_id", run.data.id);
  if (answers.error) throw answers.error;
  for (let index = 2; index <= 5; index += 1) {
    const created = await client.auth.admin.createUser({ email: `release-p${index}-${stamp}@trolley.local`, email_confirm: true });
    if (created.error) throw created.error;
    const userId = created.data.user.id;
    const profile = await client.from("profiles").insert({ user_id: userId, display_name: `Release P${index}`, age_16_confirmed_at: new Date().toISOString() });
    if (profile.error) throw profile.error;
    const invitationId = randomUUID();
    const now = new Date().toISOString();
    const invitation = await client.from("invitations").insert({
      id: invitationId,
      circle_id: circle.data.id,
      subject_user_id: owner.id,
      inviter_user_id: owner.id,
      channel: "claimable_link",
      recipient_label: `Release P${index}`,
      relationship_label: "Friend",
      token_hash: createHash("sha256").update(`${stamp}:${index}`).digest("hex"),
      state: "completed",
      accepted_user_id: userId,
      acceptance_policy_version: "pair-mutual-v1",
      expires_at: new Date(Date.now() + 86_400_000).toISOString(),
      claimed_at: now,
      started_at: now,
      completed_at: now,
    });
    if (invitation.error) throw invitation.error;
    const membership = await client.from("circle_memberships").insert({ circle_id: circle.data.id, user_id: userId, source_invitation_id: invitationId, role: "predictor", status: "active" });
    if (membership.error) throw membership.error;
    const predictions = await client.from("friend_predictions").insert(answers.data.map((answer) => ({
      circle_id: circle.data.id,
      invitation_id: invitationId,
      subject_user_id: owner.id,
      predictor_user_id: userId,
      dilemma_id: answer.dilemma_id,
      dilemma_version: answer.dilemma_version,
      initial_option: answer.final_option,
      predicted_option: answer.final_option,
      idempotency_key: randomUUID(),
    })));
    if (predictions.error) throw predictions.error;
  }
  const refreshed = await client.rpc("refresh_circle_score", { p_circle_id: circle.data.id, p_user_id: owner.id });
  if (refreshed.error) throw refreshed.error;
  return circle.data.id as string;
}

test("one release-shaped journey reaches Pair, recursive sharing, Circle controls, export, and deletion", async ({ browser, page }, testInfo) => {
  test.setTimeout(180_000);
  const stamp = `${testInfo.project.name}-${Date.now()}`;
  const ownerEmail = `release-owner-${stamp}@trolley.local`;
  const recipientEmail = `release-recipient-${stamp}@trolley.local`;

  await finishSoloRun(page);
  await signIn(page, ownerEmail, "Alex", "/play/high-stakes-v1");
  await page.goto("/invite/new/high-stakes-v1");
  await page.getByRole("checkbox", { name: /I understand/ }).check();
  await page.getByRole("button", { name: "Create private invitation" }).click();
  const invitePath = invitationPath(await page.locator('a[href^="mailto:"]').getAttribute("href") ?? "");

  const recipientContext = await browser.newContext();
  const recipient = await recipientContext.newPage();
  await signIn(recipient, recipientEmail, "Jordan", invitePath);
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
  await expect(recipient.locator('ol[aria-label="Private Pair comparison"] > li')).toHaveCount(10);
  await recipient.getByRole("checkbox", { name: /When you both finish/ }).check();
  await recipient.getByRole("button", { name: "Challenge someone about you" }).click();
  await expect(recipient).toHaveURL(/\/invite\/share\/[A-Za-z0-9_-]{43}$/);
  await expect(recipient.getByRole("button", { name: "Share private challenge" })).toBeVisible();

  const service = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const circleId = await seedCircleDepth(service, ownerEmail, stamp);
  await page.goto("/circle/high-stakes-v1");
  await expect(page.getByRole("heading", { name: "Circle model · n=5" })).toBeVisible();
  await expect(page.locator('ol[aria-label="Circle consensus comparison"] > li')).toHaveCount(10);

  await recipient.goto(`/circle/view/${circleId}`);
  await recipient.getByLabel("Let members of this Circle see my name beside my predictions.").check();
  await recipient.getByRole("button", { name: "Save named-sharing choice" }).click();
  await recipient.getByRole("button", { name: "Leave this Circle" }).click();
  await expect(recipient).toHaveURL(/\/results\?left=1$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Circle model · n=4" })).toBeVisible();
  await page.getByRole("button", { name: "Remove from Circle" }).first().click();
  await expect(page.getByRole("heading", { name: "Circle model · n=3" })).toBeVisible();

  const exported = await page.request.get("/account/export");
  expect(exported.status()).toBe(200);
  const exportBody = await exported.json();
  expect(exportBody.answers).toHaveLength(10);
  expect(JSON.stringify(exportBody)).not.toContain("token_hash");
  await page.goto("/account/data");
  await page.getByRole("button", { name: "Request account deletion" }).click();
  await expect(page).toHaveURL(/\/support\?deletion=requested$/);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in\?next=(?:%2F|\/)account$/);
  await recipientContext.close();
});
