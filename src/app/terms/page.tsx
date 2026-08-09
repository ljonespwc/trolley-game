import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return <AppShell><main className={styles.page}><article className={styles.legalCopy}>
    <h1>Terms of use</h1>
    <p>Local V1 terms · August 8, 2026. Trolley is an asynchronous social prediction game for people 16 or older.</p>
    <h2>Your choices</h2><p>Choices are locked when you explicitly commit them. Results describe stored answers and prediction performance; they are not moral, psychological, medical, or relationship advice.</p>
    <h2>Your account</h2><p>Keep passwordless codes and private invitation links private. Use a display name you are entitled to use. Do not automate responses, impersonate another person, harass players, or attempt to access another Circle.</p>
    <h2>Availability</h2><p>This local release candidate can change and may be unavailable. Provider failures may exclude AI predictions without blocking completion.</p>
    <h2>Reports and blocks</h2><p>Use the Support or report abuse route for unwanted invitations, harassment, impersonation, privacy concerns, or manipulated play. An invitation report can block direct invitations from that sender relationship. Do not use the reporting system to target another player.</p>
    <h2>Contact and legal review</h2><p>The local support route records protected reports but is not an emergency service. A monitored production support channel, governing-law terms, operating jurisdictions, and qualified jurisdiction-appropriate review must be completed and signed off before public marketing.</p>
  </article></main></AppShell>;
}
