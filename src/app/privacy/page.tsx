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
    <h2>Retention and rights</h2><p>Unclaimed guest sessions and raw answers expire after 30 days. Declined, revoked, or expired invitation records and raw transactional email events are removed after 90 days. Verified gameplay and Circle data remain until account deletion or a notified policy change. A verified account can export its scoped data and request deletion; sessions are revoked immediately and protected deletion or irreversible anonymization must complete within 30 days.</p>
    <h2>Deletion effects</h2><p>If a subject deletes, their Circle, personal predictions, private Pair access, and direct identifiers are removed. If a predictor deletes, their friend predictions disappear from Pair and Circle results. Other players’ own answers are not reassigned to the deleted person; de-identified aggregate counts may remain where appropriate.</p>
    <h2>Safety</h2><p>Every page links to support and abuse reporting. Invitation reports can block direct invitations from the reported sender/account relationship. Reports use fixed categories rather than asking you to repeat private answers in open text.</p>
    <h2>Age</h2><p>Trolley is for people 16 or older. It does not collect date of birth and must not knowingly retain an under-16 user’s data. Report a known under-16 account through the support route so its access and data can be removed.</p>
    <h2>Review status</h2><p>This local notice is not approved for public marketing. Product ownership must select the operating jurisdictions, document the final hosting/email/AI subprocessors and processing regions, and obtain qualified legal sign-off before production collection or promotion.</p>
  </article></main></AppShell>;
}
