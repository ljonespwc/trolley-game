import { randomUUID } from "node:crypto";

import { WarningCircle } from "@phosphor-icons/react/dist/ssr";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { InvitationForm } from "@/components/trolley/invitation-form";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { getVerifiedUser } from "@/lib/auth/server";
import { createInvitationToken } from "@/lib/invitations/secret";
import { createServiceClient } from "@/lib/supabase/service";

export const metadata = { title: "Invite a friend", robots: { index: false, follow: false } };

export default async function NewInvitationPage({ params, searchParams }: {
  params: Promise<{ setSlug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { setSlug } = await params;
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  if (!set) notFound();
  const user = await getVerifiedUser();
  if (!user) redirect(`/sign-in?next=/invite/new/${set.slug}`);
  const completed = await createServiceClient().from("play_runs").select("id").eq("user_id", user.id)
    .eq("question_set_id", QUESTION_SET_DATABASE_IDS[set.mode]).eq("status", "completed").eq("aggregate_eligible", true).maybeSingle();
  if (!completed.data) redirect(`/play/${set.slug}`);
  const query = await searchParams;
  const contentNote = `${set.contentNote}${/[.!?]$/.test(set.contentNote) ? "" : "."}`;

  return (
    <AppShell hideNavigation>
      <main className={`${styles.page} ${styles.invitationPage}`}>
        <section className={styles.invitationComposer} aria-labelledby="invite-title">
          <header className={styles.invitationComposerIntro}>
            <h1 id="invite-title">Pick your <em>person.</em></h1>
            <p>They’ll play your exact {set.title} dilemmas, make their own choices, and try to predict yours.</p>
            <div className={styles.invitationContentNote}>
              <WarningCircle aria-hidden="true" size={25} weight="duotone" />
              <span><strong>Content note</strong>{contentNote}</span>
            </div>
          </header>
          <div className={styles.invitationComposerPanel}>
            <InvitationForm
              error={query.error}
              idempotencyKey={randomUUID()}
              setSlug={set.slug}
              token={createInvitationToken()}
            />
          </div>
        </section>
      </main>
    </AppShell>
  );
}
