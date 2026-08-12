import { CheckCircle } from "@phosphor-icons/react/dist/ssr/CheckCircle";
import { Clock } from "@phosphor-icons/react/dist/ssr/Clock";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { LinkSimple } from "@phosphor-icons/react/dist/ssr/LinkSimple";
import { Plus } from "@phosphor-icons/react/dist/ssr/Plus";
import { UsersThree } from "@phosphor-icons/react/dist/ssr/UsersThree";
import { WarningCircle } from "@phosphor-icons/react/dist/ssr/WarningCircle";
import Image from "next/image";
import Link from "next/link";

import { removeCircleMemberAction } from "@/app/circle/actions";
import { retryInvitationEmailAction, revokeInvitationAction, sendReminderAction } from "@/app/invite/actions";
import type { CircleDashboardData, CircleDashboardInvitation } from "@/lib/circle/dashboard";

import { CircleFlashNotice } from "./circle-flash-notice";
import { CircleInvitationCard } from "./circle-invitation-card";
import { PrivateLinkShare } from "./private-link-share";
import { SoundArrival } from "./sound-arrival";
import styles from "./trolley.module.css";

const modeImages = {
  high_stakes: "/assets/ui/high-stakes-card.png",
  social_stakes: "/assets/ui/social-stakes-card.png",
} as const;

export type CircleCreatedState = Readonly<{
  kind: "email";
}> | Readonly<{
  kind: "link";
  invitationId: string;
  url: string;
  text: string;
}> | null;

type InvitationPresentation = Readonly<{
  title: string;
  status: string;
  detail: string;
  tone: "ready" | "active" | "complete" | "quiet" | "warning";
}>;

function presentInvitation(invitation: CircleDashboardInvitation): InvitationPresentation {
  if (invitation.state === "completed") return {
    title: invitation.acceptedName ?? "Your friend",
    status: "Finished",
    detail: "They finished the game. Your comparison is ready.",
    tone: "complete",
  };
  if (invitation.state === "started") return {
    title: invitation.acceptedName ?? "Your friend",
    status: "Playing",
    detail: "They’ve started making their choices.",
    tone: "active",
  };
  if (invitation.state === "claimed") return {
    title: invitation.acceptedName ?? "Your friend",
    status: "Accepted",
    detail: "They’ve claimed the invitation and can start whenever they’re ready.",
    tone: "active",
  };
  if (invitation.state === "expired") return {
    title: invitation.acceptedName ?? (invitation.channel === "email" ? "Email invitation" : "Private link"),
    status: "Expired",
    detail: "This invitation was never completed.",
    tone: "warning",
  };
  if (invitation.state === "revoked") return {
    title: invitation.acceptedName ?? (invitation.channel === "email" ? "Email invitation" : "Private link"),
    status: "Revoked",
    detail: "This invitation is no longer active.",
    tone: "quiet",
  };
  if (invitation.state === "declined") return {
    title: invitation.acceptedName ?? "Invitation",
    status: "Declined",
    detail: "They chose not to play this time.",
    tone: "quiet",
  };
  if (invitation.channel === "email") {
    if (invitation.emailStatus === "failed") return {
      title: "Email invitation",
      status: "Not sent",
      detail: "The email could not be sent. You can retry it below.",
      tone: "warning",
    };
    if (["bounced", "complained", "suppressed"].includes(invitation.emailStatus ?? "")) return {
      title: "Email invitation",
      status: "Not delivered",
      detail: "Email delivery to this address has been stopped.",
      tone: "warning",
    };
    if (invitation.emailStatus === "retrying") return {
      title: "Email invitation",
      status: "Delayed",
      detail: "The email provider is still trying to deliver it.",
      tone: "active",
    };
    const delivered = ["sent", "delivered"].includes(invitation.emailStatus ?? "");
    return {
      title: "Email invitation",
      status: delivered ? "Sent" : "Sending",
      detail: delivered ? "Waiting for them to accept." : "The invitation is on its way.",
      tone: "ready",
    };
  }
  return {
    title: "Private link",
    status: "Waiting",
    detail: invitation.shareAction ? "Waiting for one person to claim it." : "Send the link directly to one person when you’re ready.",
    tone: "ready",
  };
}

function InvitationIcon({ invitation }: { invitation: CircleDashboardInvitation }) {
  if (invitation.state === "completed") return <CheckCircle aria-hidden="true" size={30} weight="duotone" />;
  if (invitation.channel === "email") return <EnvelopeSimple aria-hidden="true" size={30} weight="duotone" />;
  return <LinkSimple aria-hidden="true" size={30} weight="duotone" />;
}

function formatExpiry(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export function YourCircle({
  created,
  dashboard,
  flash,
}: {
  created?: CircleCreatedState;
  dashboard: CircleDashboardData;
  flash?: "reminder" | "reminder-error" | "invitation-email-error" | "revoked" | "revoke-error";
}) {
  const { circleId, invitations, set } = dashboard;
  const completed = invitations.filter((invitation) => invitation.state === "completed").length;
  const inviteHref = `/invite/new/${set.slug}`;
  const activity = invitations.length === 0
    ? {
        title: "Ready when you are.",
        detail: "Invite someone who knows you. Their progress and comparison to your results will appear here.",
        icon: <UsersThree aria-hidden="true" size={34} weight="duotone" />,
      }
    : completed === 0
      ? {
          title: "Waiting for your first result.",
          detail: "We’ll keep each invitation’s status updated above.",
          icon: <Clock aria-hidden="true" size={34} weight="duotone" />,
        }
      : {
          title: completed === 1 ? "One finished comparison." : `${completed} finished comparisons.`,
          detail: "Open finished comparisons from the invitation list above.",
          icon: <CheckCircle aria-hidden="true" size={34} weight="duotone" />,
        };

  return (
    <section className={styles.circleDashboard} aria-labelledby="circle-title">
      <header className={styles.circleHero}>
        <div className={styles.circleHeroCopy}>
          <p>{set.title}</p>
          <h1 id="circle-title">Your <em>Friends.</em></h1>
          <p>Invite people who know you, see who’s playing, and open each comparison when they finish.</p>
        </div>
        <div className={styles.circleHeroMedia}>
          <Image alt="" aria-hidden="true" fill priority sizes="(max-width: 720px) 100vw, 38vw" src={modeImages[set.mode]} />
          <span aria-hidden="true" />
        </div>
      </header>

      <div className={styles.circleDashboardBody}>
        {created ? <SoundArrival event="invitation-sent" /> : null}
        {created?.kind === "email" && (
          <CircleFlashNotice parameter="created">
            <section className={`${styles.circleCreated} ${styles.circleCreatedEmail}`} aria-labelledby="circle-email-title" aria-live="polite">
              <EnvelopeSimple aria-hidden="true" size={36} weight="duotone" />
              <div>
                <h2 id="circle-email-title">Invitation sent.</h2>
                <p>Your invitation was sent. You’ll see their progress here.</p>
              </div>
            </section>
          </CircleFlashNotice>
        )}

        {flash === "reminder" && <CircleFlashNotice parameter="reminder"><div className={styles.circleFlash}><p aria-live="polite">Reminder sent.</p></div></CircleFlashNotice>}
        {flash === "reminder-error" && <CircleFlashNotice parameter="error"><div className={`${styles.circleFlash} ${styles.circleFlashError}`}><p aria-live="assertive">The reminder could not be sent. You can try again.</p></div></CircleFlashNotice>}
        {flash === "invitation-email-error" && <CircleFlashNotice parameter="error"><div className={`${styles.circleFlash} ${styles.circleFlashError}`}><p aria-live="assertive">The invitation email could not be sent. Your invitation is saved, and you can retry it below.</p></div></CircleFlashNotice>}
        {flash === "revoked" && <CircleFlashNotice parameter="revoked"><div className={styles.circleFlash}><p aria-live="polite">Invitation revoked.</p></div></CircleFlashNotice>}
        {flash === "revoke-error" && <CircleFlashNotice parameter="error"><div className={`${styles.circleFlash} ${styles.circleFlashError}`}><p aria-live="assertive">The invitation could not be revoked. Refresh and try again.</p></div></CircleFlashNotice>}

        <section className={styles.circleInvitations} aria-labelledby="circle-invitations-title">
          <div className={styles.circleSectionHeading}>
            <div>
              <h2 id="circle-invitations-title">Invitations</h2>
            </div>
            <Link className={styles.circleInviteAction} href={inviteHref}><Plus aria-hidden="true" size={18} weight="bold" />{invitations.length ? "Invite someone else" : "Invite someone"}</Link>
          </div>

          {invitations.length ? (
            <div className={styles.circleInvitationList}>
              {invitations.map((invitation) => {
                const justCreated = created?.kind === "link" && created.invitationId === invitation.id;
                const presentation = justCreated
                  ? { ...presentInvitation(invitation), status: "Ready to share", detail: "Send it directly to one person." }
                  : presentInvitation(invitation);
                const pending = ["created", "claimed", "started"].includes(invitation.state);
                return (
                  <CircleInvitationCard
                    className={`${styles.circleInvitationCard} ${justCreated ? styles.circleInvitationActive : ""}`}
                    clearCreatedHref={`/circle/${set.slug}`}
                    justCreated={justCreated}
                    key={invitation.id}
                  >
                    <span className={styles.circleInvitationIcon}><InvitationIcon invitation={invitation} /></span>
                    <div className={styles.circleInvitationCopy}>
                      <div>
                        <h3>{presentation.title}</h3>
                        <span className={styles.circleStatus} data-tone={presentation.tone}>{presentation.status}</span>
                      </div>
                      {invitation.recipientEmail && <p className={styles.circleInvitationRecipient}>{invitation.recipientEmail}</p>}
                      <p>{presentation.detail}</p>
                      {pending && <small>Expires {formatExpiry(invitation.expiresAt)}</small>}
                    </div>
                    <div className={styles.circleInvitationActions}>
                      {invitation.state === "completed" && <Link href={`/pair/${invitation.id}`}>View result</Link>}
                      {justCreated && <PrivateLinkShare compact invitationId={created.invitationId} text={created.text} url={created.url} />}
                      {invitation.reminderEligible && <form action={sendReminderAction}>
                        <input name="invitationId" type="hidden" value={invitation.id} />
                        <input name="setSlug" type="hidden" value={set.slug} />
                        <button type="submit">Send reminder</button>
                      </form>}
                      {invitation.channel === "email" && invitation.emailStatus === "failed" && invitation.state === "created" && <form action={retryInvitationEmailAction}>
                        <input name="invitationId" type="hidden" value={invitation.id} />
                        <input name="setSlug" type="hidden" value={set.slug} />
                        <button type="submit">Retry email</button>
                      </form>}
                      {pending && <form action={revokeInvitationAction}>
                        <input name="invitationId" type="hidden" value={invitation.id} />
                        <input name="setSlug" type="hidden" value={set.slug} />
                        <button type="submit">Revoke</button>
                      </form>}
                      {circleId && invitation.acceptedUserId && invitation.membershipStatus === "active" && invitation.state === "completed" && (
                        <form action={removeCircleMemberAction}>
                          <input name="circleId" type="hidden" value={circleId} />
                          <input name="memberUserId" type="hidden" value={invitation.acceptedUserId} />
                          <input name="setSlug" type="hidden" value={set.slug} />
                          <button type="submit">Remove</button>
                        </form>
                      )}
                    </div>
                  </CircleInvitationCard>
                );
              })}
            </div>
          ) : (
            <div className={styles.circleEmptyState}>
              <UsersThree aria-hidden="true" size={42} weight="duotone" />
              <h3>No invitations yet.</h3>
            </div>
          )}
        </section>

        <section className={styles.circleProgress} aria-labelledby="circle-progress-title">
          <div className={styles.circleProgressIcon}>
            {activity.icon}
          </div>
          <div>
            <p>Friend activity</p>
            <h2 id="circle-progress-title">{activity.title}</h2>
            <p>{activity.detail}</p>
          </div>
        </section>

        <aside className={styles.circlePrivacyNote}>
          <WarningCircle aria-hidden="true" size={22} weight="duotone" />
          <p>Your invitations are private. Each friend sees only their direct comparison with you after both of you finish.</p>
        </aside>
      </div>
    </section>
  );
}
