import { createHash, randomUUID } from "node:crypto";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

type MailList = { messages: Array<{ ID: string; To: Array<{ Address: string }>; Subject: string }> };
type MailMessage = { Text: string; HTML: string };

async function getSignInMail(email: string) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const list = await fetch("http://127.0.0.1:54324/api/v1/messages").then((response) => response.json() as Promise<MailList>);
    const hit = list.messages.find((message) => message.To.some((recipient) => recipient.Address === email) && /Trolley sign-in code/.test(message.Subject));
    if (hit) return fetch(`http://127.0.0.1:54324/api/v1/message/${hit.ID}`).then((response) => response.json() as Promise<MailMessage>);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("OTP absent");
}

async function signIn(page: Page, email: string, name: string, next: string) {
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Display name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send my code" }).click();
  const mail = await getSignInMail(email);
  const code = `${mail.Text}${mail.HTML}`.match(/\b\d{6}\b/)![0];
  await page.getByLabel("Verification code").fill(code);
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

function serviceClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function seedFiveMemberCircle(client: SupabaseClient, ownerEmail: string, stamp: string) {
  const users = await client.auth.admin.listUsers();
  const owner = users.data.users.find((user) => user.email === ownerEmail)!;
  const run = await client.from("play_runs").select("id,question_set_id").eq("user_id", owner.id).eq("status", "completed").single();
  if (run.error) throw run.error;
  const answers = await client.from("self_responses").select("dilemma_id,dilemma_version,final_option").eq("play_run_id", run.data.id);
  if (answers.error) throw answers.error;
  const circleId = randomUUID();
  const circle = await client.from("circles").insert({ id: circleId, question_set_id: run.data.question_set_id, owner_user_id: owner.id, subject_user_id: owner.id, title: "Alex's Circle" });
  if (circle.error) throw circle.error;
  await client.from("circle_memberships").insert({ circle_id: circleId, user_id: owner.id, role: "owner", status: "active" });

  const predictorRows: Array<{ id: string; name: string }> = [];
  for (let index = 1; index <= 5; index += 1) {
    const email = `circle-p${index}-${stamp}@trolley.local`;
    const created = await client.auth.admin.createUser({ email, email_confirm: true, user_metadata: { display_name: `P${index}` } });
    if (created.error) throw created.error;
    const userId = created.data.user.id;
    await client.from("profiles").insert({ user_id: userId, display_name: `P${index}`, age_16_confirmed_at: new Date().toISOString() });
    const invitationId = randomUUID();
    const now = new Date().toISOString();
    const invitation = await client.from("invitations").insert({
      id: invitationId,
      circle_id: circleId,
      subject_user_id: owner.id,
      inviter_user_id: owner.id,
      channel: "claimable_link",
      token_hash: createHash("sha256").update(`${stamp}:${index}`).digest("hex"),
      state: "completed",
      accepted_user_id: userId,
      acceptance_policy_version: "pair-mutual-v1",
      relationship_label: "Friend",
      expires_at: new Date(Date.now() + 86_400_000).toISOString(),
      claimed_at: now,
      started_at: now,
      completed_at: now,
    });
    if (invitation.error) throw invitation.error;
    await client.from("circle_memberships").insert({ circle_id: circleId, user_id: userId, source_invitation_id: invitationId, role: "predictor", status: "active" });
    const predictions = await client.from("friend_predictions").insert(answers.data.map((answer) => ({
      circle_id: circleId,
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
    predictorRows.push({ id: userId, name: `P${index}` });
  }
  const consent = await client.rpc("set_circle_named_sharing", { p_circle_id: circleId, p_user_id: predictorRows[0]!.id, p_value: true, p_policy_version: "circle-named-sharing-v1" });
  if (consent.error) throw consent.error;
  return { circleId, firstEmail: `circle-p1-${stamp}@trolley.local` };
}

test("owner and member receive thresholded Circle data with revocable named sharing", async ({ browser, page }, testInfo) => {
  test.setTimeout(120_000);
  const stamp = `${testInfo.project.name}-${Date.now()}`;
  const ownerEmail = `circle-owner-${stamp}@trolley.local`;
  await finishSoloRun(page);
  await signIn(page, ownerEmail, "Alex", "/play/high-stakes-v1");
  const fixture = await seedFiveMemberCircle(serviceClient(), ownerEmail, stamp);

  await page.goto("/circle/high-stakes-v1");
  await expect(page.getByRole("heading", { name: "Circle model · n=5" })).toBeVisible();
  await expect(page.locator('ol[aria-label="Circle consensus comparison"] > li')).toHaveCount(10);
  await expect(page.getByText("Friend: 50 of 50 predictions correct (n=5).")).toBeVisible();
  await expect(page.getByText(/P1 opted in:/)).toHaveCount(10);

  const memberContext = await browser.newContext();
  const member = await memberContext.newPage();
  await signIn(member, fixture.firstEmail, "P1", `/circle/view/${fixture.circleId}`);
  await expect(member.getByRole("heading", { name: "Circle model · n=5" })).toBeVisible();
  await expect(member.getByText("P2", { exact: true })).toHaveCount(0);
  await member.getByLabel("Let members of this Circle see my name beside my predictions.").uncheck();
  await member.getByRole("button", { name: "Save named-sharing choice" }).click();
  await expect(member).toHaveURL(/sharing=off/);
  await expect(member.getByLabel("Let members of this Circle see my name beside my predictions.")).not.toBeChecked();

  await page.reload();
  await expect(page.getByText(/P1 opted in:/)).toHaveCount(0);
  await member.getByRole("button", { name: "Leave this Circle" }).click();
  await expect(member).toHaveURL(/\/results\?left=1$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Circle model · n=4" })).toBeVisible();
  await memberContext.close();
});
