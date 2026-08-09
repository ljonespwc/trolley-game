import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { revokeInvitationAction, sendReminderAction, updateInvitationLabelAction } from "@/app/invite/actions";
import { removeCircleMemberAction } from "@/app/circle/actions";
import { AppShell } from "@/components/trolley/app-shell";
import { CircleResult } from "@/components/trolley/circle-result";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadCircleResult } from "@/lib/circle/data";
import { createServiceClient, requireData } from "@/lib/supabase/service";

export const metadata = { title: "Your Circle", robots: { index: false, follow: false } };
export default async function CircleDashboardPage({ params, searchParams }: { params: Promise<{ setSlug: string }>; searchParams: Promise<Record<string,string>> }) {
  const { setSlug } = await params; const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug); if (!set) notFound();
  const user = await getVerifiedUser(); if (!user) redirect(`/sign-in?next=/circle/${set.slug}`); const service = createServiceClient();
  const circle = await service.from("circles").select("id").eq("owner_user_id", user.id).eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode]).maybeSingle();
  const invites = circle.data ? await requireData<Array<{ id:string;channel:"email"|"claimable_link";recipient_label:string|null;state:string;expires_at:string;created_at:string;reminder_sent_at:string|null;accepted_user_id:string|null }>>(service.from("invitations")
    .select("id,channel,recipient_label,state,expires_at,created_at,reminder_sent_at,accepted_user_id").eq("circle_id", circle.data.id).order("created_at", { ascending: false })) : [];
  const ids = invites.map((item) => item.id); const acceptedIds = invites.flatMap((item) => item.accepted_user_id ? [item.accepted_user_id] : []);
  const [events, actions, acceptedProfiles, memberships] = ids.length ? await Promise.all([
    requireData<Array<{ invitation_id:string;status:string;message_type:string }>>(service.from("email_events").select("invitation_id,status,message_type").in("invitation_id", ids).order("created_at", { ascending: false })),
    requireData<Array<{ invitation_id:string;action:string }>>(service.from("invitation_share_actions").select("invitation_id,action").in("invitation_id", ids).order("created_at", { ascending: false })),
    acceptedIds.length ? requireData<Array<{ user_id:string;display_name:string }>>(service.from("profiles").select("user_id,display_name").in("user_id", acceptedIds)) : Promise.resolve([]),
    acceptedIds.length ? requireData<Array<{ user_id:string;status:string }>>(service.from("circle_memberships").select("user_id,status").eq("circle_id", circle.data!.id).in("user_id", acceptedIds)) : Promise.resolve([]),
  ]) : [[], [], [], []]; const profileById = new Map(acceptedProfiles.map((profile) => [profile.user_id, profile.display_name])); const membershipById = new Map(memberships.map((membership) => [membership.user_id, membership.status])); const query = await searchParams;
  const circleResult = circle.data ? await loadCircleResult(circle.data.id, user.id) : null;
  return <AppShell accountControl={{ href: "/account", label: "Account" }}><main className={styles.page}><section className={styles.factualResult}>
    <header className={styles.resultHeader}><p className={styles.eyebrow}>{set.title} · Personal Circle</p><h1>Your private viewpoints.</h1><p>Delivery, local share actions, claim, start, and completion are separate facts. This dashboard never reports email opens.</p></header>
    <div className={styles.resultActions}><Link className={styles.primaryAction} href={`/invite/new/${set.slug}`}>{invites.length ? "Invite someone else" : "Create your first invitation"}</Link><Link className={styles.secondaryAction} href={`/invite/new/${set.slug}`}>Share private link</Link><Link className={styles.secondaryAction} href={`/invite/new/${set.slug}`}>Send by email</Link></div>
    {query.created === "email" && <p role="status">Email invitation created. Its transport status appears below.</p>}
    <div className={styles.modeGrid}>{invites.map((invite) => {
      const expired = new Date(invite.expires_at) <= new Date() && ["created","claimed","started"].includes(invite.state);
      const latestEmail = events.find((event) => event.invitation_id === invite.id && event.message_type === "invitation" && event.status !== "queued");
      const share = actions.find((action) => action.invitation_id === invite.id);
      const evidence = expired ? "Expired" : invite.state === "created" ? invite.channel === "email" ? latestEmail?.status === "sent" ? "Email sent · awaiting verified acceptance" : latestEmail?.status === "failed" ? "Email failed · not delivered" : "Email queued" : share ? `${share.action === "link_copied" ? "Link copied" : "Share sheet completed"} on one device · awaiting claim` : "Private link created · no share action recorded" : invite.state === "claimed" ? "Claimed by a verified account · not started" : invite.state === "started" ? "Started · not completed" : invite.state[0]!.toUpperCase()+invite.state.slice(1);
      const reminderEligible = invite.channel === "email" && ["created","claimed"].includes(invite.state) && !invite.reminder_sent_at;
      return <article className={styles.modeCard} key={invite.id}><p className={styles.eyebrow}>{invite.channel === "email" ? "Email" : "Private link"}</p><h2>{invite.accepted_user_id ? profileById.get(invite.accepted_user_id) ?? invite.recipient_label ?? "Verified member" : invite.recipient_label ?? "Unclaimed person"}</h2><p>{evidence}</p><p>Expires {new Date(invite.expires_at).toLocaleDateString()}.</p>
        {invite.channel === "claimable_link" && invite.accepted_user_id && !invite.recipient_label && <form action={updateInvitationLabelAction}><input name="invitationId" type="hidden" value={invite.id}/><input name="setSlug" type="hidden" value={set.slug}/><label className={styles.fieldLabel}>Your label<input maxLength={40} name="recipientLabel" required /></label><label>Relationship <select name="relationship" required>{["Partner","Family","Close friend","Friend","Work","School","Other"].map((value)=><option key={value}>{value}</option>)}</select></label><button className={styles.secondaryAction}>Save owner-only label</button></form>}
        <div className={styles.resultActions}>{invite.state === "completed" && <Link className={styles.secondaryAction} href={`/pair/${invite.id}`}>Open completed Pair</Link>}{reminderEligible && <form action={sendReminderAction}><input name="invitationId" type="hidden" value={invite.id}/><input name="setSlug" type="hidden" value={set.slug}/><button className={styles.secondaryAction}>Send one reminder after 48 hours</button></form>}
          {["created","claimed","started"].includes(invite.state) && !expired && <form action={revokeInvitationAction}><input name="invitationId" type="hidden" value={invite.id}/><input name="setSlug" type="hidden" value={set.slug}/><button className={styles.secondaryAction}>Revoke</button></form>}</div>
          {invite.accepted_user_id && membershipById.get(invite.accepted_user_id) === "active" && <form action={removeCircleMemberAction}><input name="circleId" type="hidden" value={circle.data!.id}/><input name="memberUserId" type="hidden" value={invite.accepted_user_id}/><input name="setSlug" type="hidden" value={set.slug}/><button className={styles.secondaryAction}>Remove from Circle</button></form>}</article>;
    })}</div>{circleResult && <CircleResult result={circleResult}/>} {!circle.data && <p>No Circle yet. Completing your first invitation creates one.</p>}
  </section></main></AppShell>;
}
