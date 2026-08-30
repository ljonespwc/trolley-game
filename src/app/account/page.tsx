import { Bell } from "@phosphor-icons/react/dist/ssr/Bell";
import { redirect } from "next/navigation";

import { signOutAction } from "@/app/auth/actions";
import { updateResultEmailPreferenceAction } from "@/app/account/actions";
import { AppShell } from "@/components/trolley/app-shell";
import { PreferenceSaveNotice } from "@/components/trolley/preference-save-notice";
import styles from "@/components/trolley/trolley.module.css";
import { getVerifiedUser } from "@/lib/auth/server";
import { createServiceClient, requireData } from "@/lib/supabase/service";
import { createPrivateMetadata } from "@/lib/site-metadata";

export const metadata = createPrivateMetadata("Account", "Manage your Trolley Game account and result notifications.");

export default async function AccountPage({ searchParams }: {
  searchParams: Promise<{ preference?: string }>;
}) {
  const user = await getVerifiedUser();
  if (!user) redirect("/sign-in?next=/account");
  const query = await searchParams;
  const profile = await requireData<{ display_name: string; transactional_result_emails: boolean }>(createServiceClient().from("profiles")
    .select("display_name,transactional_result_emails").eq("user_id", user.id).single());
  return (
    <AppShell currentSection="account">
      <main className={`${styles.page} ${styles.accountPage}`}>
        <section className={styles.accountSettings} aria-labelledby="account-title">
          <header className={styles.accountSettingsHeader}>
            <h1 id="account-title">Hi, <em>{profile.display_name}.</em></h1>
            <div className={styles.accountIdentityLine}>
              <p>Signed in as <strong>{user.email}</strong></p>
              <form action={signOutAction}><button type="submit">Sign out</button></form>
            </div>
          </header>
          <div className={styles.accountSettingsBody}>
            <form action={updateResultEmailPreferenceAction} className={styles.accountNotificationForm}>
              <div className={styles.accountSettingHeading}>
                <Bell aria-hidden="true" size={30} weight="duotone" />
                <span><strong>Result notifications</strong><small>Get one email when a friend finishes making their choices.</small></span>
              </div>
              <label className={styles.accountCheckbox}><input defaultChecked={profile.transactional_result_emails} name="resultEmails" type="checkbox" /> <span>Email me when a friend’s result is ready.</span></label>
              <div className={styles.accountPreferenceAction}>
                <button type="submit">Save preference</button>
                {query.preference === "saved" && <PreferenceSaveNotice />}
                {query.preference === "error" && <p className={styles.formError} role="alert">That didn’t save. Please try again.</p>}
              </div>
            </form>

          </div>
        </section>
      </main>
    </AppShell>
  );
}
