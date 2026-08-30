import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { createPrivateMetadata } from "@/lib/site-metadata";
import styles from "@/components/trolley/trolley.module.css";
import { YourCircle } from "@/components/trolley/your-circle";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadCircleDashboard } from "@/lib/circle/dashboard";

export const metadata = createPrivateMetadata("Your Friends");

export default async function CircleDashboardPage({ params, searchParams }: {
  params: Promise<{ setSlug: string }>;
  searchParams: Promise<{ created?: string; error?: string; reminder?: string; revoked?: string }>;
}) {
  const { setSlug } = await params;
  const user = await getVerifiedUser();
  if (!user) redirect(`/sign-in?next=/circle/${encodeURIComponent(setSlug)}`);

  const dashboard = await loadCircleDashboard(setSlug, user.id);
  if (!dashboard) notFound();
  const query = await searchParams;
  const flash = query.reminder === "1"
    ? "reminder"
    : query.revoked === "1"
      ? "revoked"
      : query.error === "reminder"
        ? "reminder-error"
        : query.error === "invitation-email"
          ? "invitation-email-error"
      : query.error === "revoke"
        ? "revoke-error"
        : undefined;

  return (
    <AppShell currentSection="circle">
      <main className={`${styles.page} ${styles.circlePage}`}>
        <YourCircle created={query.created === "email" ? { kind: "email" } : null} dashboard={dashboard} flash={flash} />
      </main>
    </AppShell>
  );
}
