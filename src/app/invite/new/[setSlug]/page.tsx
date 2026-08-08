import { randomUUID } from "node:crypto";

import { redirect, notFound } from "next/navigation";

import { createInvitationAction } from "@/app/invite/actions";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { getVerifiedUser } from "@/lib/auth/server";
import { createInvitationToken } from "@/lib/invitations/secret";
import { createServiceClient } from "@/lib/supabase/service";

export const metadata = { title: "Create a private challenge", robots: { index: false, follow: false } };

export default async function NewInvitationPage({ params, searchParams }: {
  params: Promise<{ setSlug: string }>; searchParams: Promise<{ error?: string }>;
}) {
  const { setSlug } = await params; const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) notFound(); const user = await getVerifiedUser();
  if (!user) redirect(`/sign-in?next=/invite/new/${set.slug}`);
  const completed = await createServiceClient().from("play_runs").select("id").eq("user_id", user.id)
    .eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode]).eq("status", "completed").eq("aggregate_eligible", true).maybeSingle();
  if (!completed.data) redirect(`/play/${set.slug}`);
  const query = await searchParams;
  return <AppShell accountControl={{ href: `/circle/${set.slug}`, label: "Circle" }}><main className={styles.page}>
    <section className={styles.factualResult} aria-labelledby="invite-title">
      <header className={styles.resultHeader}><p className={styles.eyebrow}>{set.title} · Private invitation</p><h1 id="invite-title">Pick one person who knows you.</h1>
        <p>They will play your exact {set.title} set. {set.contentNote} Predicting you in the other mode requires a separate invitation.</p></header>
      <form action={createInvitationAction}>
        <input name="setSlug" type="hidden" value={set.slug} /><input name="token" type="hidden" value={createInvitationToken()} />
        <input name="idempotencyKey" type="hidden" value={randomUUID()} />
        <fieldset className={styles.decisionGrid}><legend>How do you want to invite them?</legend>
          <label><input defaultChecked name="channel" type="radio" value="claimable_link" /> Share a private challenge link</label>
          <label><input name="channel" type="radio" value="email" /> Send by email</label></fieldset>
        <label className={styles.fieldLabel}>Their email <input autoComplete="email" maxLength={254} name="email" type="email" /><span>Required only for email invitations. It stays private.</span></label>
        <label className={styles.fieldLabel}>Your label for them <input maxLength={40} name="recipientLabel" /><span>Required for email; optional for a private link. 1–40 characters.</span></label>
        <label className={styles.fieldLabel}>Relationship <select name="relationship"><option value="">Optional for a private link</option>{["Partner","Family","Close friend","Friend","Work","School","Other"].map((value) => <option key={value}>{value}</option>)}</select></label>
        <div className={styles.unavailableNotice}><strong>Mutual Pair visibility</strong><span>When you both finish, you and this person will be able to see each other’s ten answers, their prediction of you, the AI’s prediction of you, and your agreement count.</span>
          <label><input name="disclosure" required type="checkbox" value="accepted" /> I understand and want to create this private invitation.</label></div>
        <p><strong>Private-link forwarding risk:</strong> Anyone with this link can claim it. Send it directly to the person you intend. It expires in 7 days and can be revoked until claimed.</p>
        {query.error && <p className={styles.formError} role="alert">{query.error === "limit" ? "Invitation limit reached. Revoke or wait for an existing invitation." : "The invitation could not be created. Check the channel fields or existing invitations."}</p>}
        <button className={styles.primaryAction} type="submit">Create private invitation</button>
      </form>
    </section>
  </main></AppShell>;
}
