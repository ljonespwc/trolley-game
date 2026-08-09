import { reportAbuseAction } from "@/app/support/actions";
import styles from "./trolley.module.css";

export function ReportInvitationAbuse({ token }: { token: string }) {
  return <details className={styles.unavailableNotice}><summary>Report or block this invitation</summary>
    <form action={reportAbuseAction}>
      <input name="token" type="hidden" value={token} />
      <label className={styles.fieldLabel}>Reason
        <select name="category" required defaultValue="unwanted_invitation">
          <option value="unwanted_invitation">Unwanted invitation</option><option value="harassment">Harassment</option>
          <option value="impersonation">Impersonation</option><option value="privacy">Privacy concern</option>
          <option value="automation">Automated or manipulated play</option><option value="other">Other safety issue</option>
        </select>
      </label>
      <label><input name="blockSender" type="checkbox" value="yes" /> Block direct invitations from this sender/account relationship.</label>
      <button className={styles.secondaryAction}>Submit report</button>
    </form>
  </details>;
}
