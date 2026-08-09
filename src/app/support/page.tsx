import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { reportAbuseAction } from "./actions";

export const metadata = { title: "Support and abuse reporting" };

export default async function SupportPage({ searchParams }: { searchParams: Promise<{ reported?: string; deletion?: string; error?: string }> }) {
  const query = await searchParams;
  return <AppShell><main className={styles.page}><section className={styles.factualResult} aria-labelledby="support-title">
    <header className={styles.resultHeader}><p className={styles.eyebrow}>Support and safety</p><h1 id="support-title">Report a problem without retelling private answers.</h1><p>Choose the closest category. Trolley does not ask for an open-text account of your choices or another player.</p></header>
    {query.reported && <p role="status">Report recorded for protected review.</p>}
    {query.deletion && <p role="status">Deletion request recorded. Your sessions were revoked and protected processing is queued.</p>}
    {query.error && <p className={styles.formError} role="alert">The request could not be recorded. Try again from the invitation or while signed in.</p>}
    <form action={reportAbuseAction}>
      <input name="token" type="hidden" value="" />
      <label className={styles.fieldLabel}>What happened?
        <select name="category" required defaultValue="unwanted_invitation">
          <option value="unwanted_invitation">Unwanted invitation</option><option value="harassment">Harassment</option>
          <option value="impersonation">Impersonation</option><option value="privacy">Privacy concern</option>
          <option value="automation">Automated or manipulated play</option><option value="other">Other safety issue</option>
        </select>
      </label>
      <button className={styles.primaryAction}>Submit report</button>
    </form>
    <p className={styles.pendingActions}>Invitation-specific reports offer a sender block on the invitation itself. For urgent danger, contact the appropriate local emergency service; Trolley is not a monitored emergency channel.</p>
  </section></main></AppShell>;
}
