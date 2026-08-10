import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { YourCircle } from "@/components/trolley/your-circle";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadCircleDashboard } from "@/lib/circle/dashboard";
import { loadInvitationPreview } from "@/lib/invitations/data";

export const metadata = { title: "Your Circle", robots: { index: false, follow: false } };

export default async function ShareInvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [preview, user] = await Promise.all([loadInvitationPreview(token), getVerifiedUser()]);
  if (!preview) notFound();
  if (!user) redirect(`/sign-in?next=/invite/share/${token}`);
  if (preview.subjectUserId !== user.id) notFound();

  const dashboard = await loadCircleDashboard(preview.setSlug, user.id);
  if (!dashboard) notFound();

  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "127.0.0.1:3000";
  const protocol = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
  const url = `${protocol}://${host}/invite/${token}`;
  const text = `I picked you to prove you know me better than AI does. I played ${preview.modeTitle}, and that’s the game you’ll play too. Make the same ten choices and predict mine. This link is for one person—the first person to accept it gets the invitation. It expires in 7 days.`;

  return (
    <AppShell currentSection="circle">
      <main className={`${styles.page} ${styles.circlePage}`}>
        <YourCircle
          activeInvitationId={preview.id}
          created={{ kind: "link", invitationId: preview.id, url, text, expiresAt: preview.expiresAt }}
          dashboard={dashboard}
        />
      </main>
    </AppShell>
  );
}
