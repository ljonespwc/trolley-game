import { expect, test, type BrowserContext, type Page } from "@playwright/test";

type List = { messages: Array<{ ID:string; To:Array<{ Address:string }>; Subject:string }> };
type Message = { Text:string; HTML:string };
async function mail(email:string, subject?:RegExp):Promise<Message> { const end=Date.now()+10_000; while(Date.now()<end){ const list=await fetch("http://127.0.0.1:54324/api/v1/messages").then(r=>r.json() as Promise<List>); const hit=list.messages.find(m=>m.To.some(to=>to.Address===email)&&(!subject||subject.test(m.Subject))); if(hit)return fetch(`http://127.0.0.1:54324/api/v1/message/${hit.ID}`).then(r=>r.json() as Promise<Message>); await new Promise(r=>setTimeout(r,200)); } throw new Error("Expected local email was not captured."); }
async function signIn(page:Page,email:string,name:string,next:string){ await page.goto(`/sign-in?next=${encodeURIComponent(next)}`); await page.locator('input[name="displayName"]').fill(name); await page.locator('input[name="email"]').fill(email); await page.getByRole("button",{name:"Send my code"}).click(); const message=await mail(email,/Trolley sign-in code/); const code=`${message.Text}\n${message.HTML}`.match(/\b\d{6}\b/)?.[0]; expect(code).toBeTruthy(); await page.getByLabel("Digit 1 of 6").click(); await page.keyboard.type(code!); await page.getByRole("button",{name:"Verify code"}).click(); await expect(page).toHaveURL(new RegExp(next.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"$")); }
async function completeSolo(page:Page){ await page.goto("/"); await page.getByRole("button",{name:"Start High Stakes"}).click(); for(let i=0;i<4;i++)await page.locator('[aria-label^="Choices for"]').getByRole("button").first().click(); for(let q=1;q<=10;q++){ await page.locator("[data-semantic-option]").first().click(); await page.getByRole("button",{name:"Lock it in"}).click(); await page.getByRole("button",{name:q<10?"Next dilemma":"See my results"}).click(); } await expect(page.getByRole("heading",{name:"Your ten Trolley decisions."})).toBeVisible(); }
function invitePath(text:string){ const match=decodeURIComponent(text).match(/\/invite\/[A-Za-z0-9_-]{43}/); if(!match)throw new Error("Private invitation path missing."); return match[0]; }
async function newContextPage(context:BrowserContext){ const page=await context.newPage(); return page; }

test("claimable-link and email invitations keep evidence separate and accept safely",async({browser,page},testInfo)=>{
  test.setTimeout(90_000); const stamp=`${testInfo.project.name}-${Date.now()}`; await completeSolo(page);
  const subjectEmail=`subject-${stamp}@trolley.local`; await signIn(page,subjectEmail,"Morgan","/play/high-stakes-v1");
  await page.goto("/invite/new/high-stakes-v1"); const privateToken=await page.locator('input[name="token"]').inputValue(); await page.getByRole("checkbox",{name:/I understand/}).check(); await page.getByRole("button",{name:"Create Private Link"}).click();
  await expect(page).toHaveURL(/\/circle\/high-stakes-v1$/); const createdCard=page.locator('[data-created-invitation="true"]'); await expect(createdCard).toBeFocused(); await expect(createdCard.getByRole("button",{name:"Share link"})).toBeVisible(); await expect(createdCard.getByRole("button",{name:"Copy link"})).toBeVisible(); await expect(createdCard.getByRole("button",{name:"Revoke"})).toBeVisible(); const linkPath=invitePath(`/invite/${privateToken}`);
  await page.reload(); await expect(page.locator('[data-created-invitation="true"]')).toHaveCount(0); await expect(page.getByRole("button",{name:"Share link"})).toHaveCount(0); await expect(page.getByRole("button",{name:"Copy link"})).toHaveCount(0); await expect(page.getByRole("button",{name:"Revoke"})).toBeVisible();
  const recipientContext=await browser.newContext(); const recipient=await newContextPage(recipientContext); await recipient.goto(linkPath);
  await expect(recipient.getByText(/Face the same ten dilemmas/)).toBeVisible(); await expect(recipient.getByText(/No subject answers/)).toHaveCount(0);
  const recipientEmail=`recipient-${stamp}@trolley.local`; await signIn(recipient,recipientEmail,"Riley",linkPath); await recipient.getByRole("button",{name:"Start High Stakes"}).click();
  await expect(recipient.getByText("Warm-up 1 of 4",{exact:true})).toBeVisible();
  const lateContext=await browser.newContext(); const late=await newContextPage(lateContext); await late.goto(linkPath); await expect(late.getByRole("heading",{name:"This challenge has already been claimed."})).toBeVisible(); await lateContext.close();

  await page.goto("/invite/new/high-stakes-v1"); await page.getByLabel("Send by email").check(); const emailTarget=`email-${stamp}@trolley.local`;
  await page.getByLabel("Their email").fill(emailTarget); await page.getByRole("checkbox",{name:/I understand/}).check(); await page.getByRole("button",{name:"Send Email Invite"}).click();
  await expect(page.getByRole("heading",{name:"Invitation sent."})).toBeVisible(); const invitationMail=await mail(emailTarget,/picked you for a Trolley Game challenge/); const emailPath=invitePath(invitationMail.Text);
  const emailContext=await browser.newContext(); const emailPage=await newContextPage(emailContext); await emailPage.goto(emailPath); expect(emailPage.url()).not.toContain("access_token");
  await signIn(emailPage,emailTarget,"Casey",emailPath); await emailPage.getByRole("button",{name:"Start High Stakes"}).click(); await expect(emailPage.getByText("Warm-up 1 of 4",{exact:true})).toBeVisible();
  await recipientContext.close(); await emailContext.close();
});
