import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return <AppShell><main className={styles.page}><article className={styles.legalCopy}>
    <h1>Privacy notice</h1>
    <p>Local V1 notice · August 8, 2026. This is product information, not a substitute for the jurisdiction-appropriate legal review required before public marketing.</p>
    <h2>What Trolley keeps</h2><p>A guest identifier, age-16 attestation, versioned choices, prediction inputs and outputs, timing validity, and provisional-change counts. A verified account adds email identity and a chosen display name. Invitations later add only the fields disclosed at creation.</p>
    <h2>What stays private</h2><p>Email, raw authentication tokens, private invitation tokens, and personal answers are not public. Other players receive named data only under the completed Pair and consent rules shown before acceptance.</p>
    <h2>Processors and regions</h2><p>Local development uses Supabase-compatible local services, local Mailpit email capture, and the explicitly configured AI provider for prediction calls. No production region or final subprocessor list is claimed until hosting is authorized and documented.</p>
    <h2>Retention and rights</h2><p>Unclaimed guest data is retained for 30 days. Verified data remains until deletion or a notified policy change. Verified accounts can export their scoped data and request deletion from the account page.</p>
    <h2>Age</h2><p>Trolley is for people 16 or older. It does not collect date of birth and must not knowingly retain an under-16 user’s data.</p>
  </article></main></AppShell>;
}
