# Milestone handoff — M6B Notifications, sharing, measurement, and administration

- Status: Verified locally
- PRD version: 1.13 current-state reconciliation of the original M6B evidence
- Commit or build: M6B checkpoint commit containing this record
- Return loop: the final invited reveal reserves at most one notification for the subject; account preference and permanent suppression are honored, provider failure cannot block Pair access, and retries cannot create another reservation or delivery event
- Notification: the answer- and score-free message says only that one friend’s Pair result is ready; it contains no group milestone or unlock language
- Sharing: the completed predictor can accept the exact mutual-visibility disclosure and create a real single-use same-mode invitation directly from Pair; the next screen prefers native Web Share and includes **Copy private link** and **Send by email** fallbacks with non-receipt language
- Measurement: strict events use pseudonymous user/run or anonymous-session identifiers, exact mode/set version, entry type, bounded allowlisted properties, and database rejection of email, tokens, names, or open text; there is no email-open event or tracking pixel
- Queries: service-only acquisition, social-loop, AI-health, timing-quality, and trust/safety views keep invitation delivery, local share action, claim, start, and completion distinct
- Administration: a service-only RPC verifies an explicit active operator, validates actions/targets, enforces reasoned audit events, gates content publication/retirement, and controls new play, AI provider calls, invitations, run eligibility, and aggregate refresh without any client-supplied admin role
- Operations: `scripts/trolley-admin.ts` and `operations/LOCAL_ADMIN.md` provide local bootstrap, health, audit, disable/re-enable, eligibility, content, and safe-recovery commands; no credential values are committed or printed
- Automated checks and results: `pnpm test:m6b` covers the Pair-only reservation, safe Mailpit delivery, recursive-link journey, event taxonomy, and operating views; cumulative database and application checks cover deduplication and privacy
- Manual evidence: notification trigger/no-trigger logic, safe email content, all three claimable-link share paths, evidence-category dashboard rows, content gate rejection, feature disablement, and protected audit review were inspected
- Ledger rows updated: M6B, CT-06, CT-17, CT-18, FR-122
- Deviations approved: none
- Open blockers: production traffic, hosting, monitoring, and provider operations remain outside this local milestone and are reconciled in M7B/M7C
- Next milestone authorized: M7A under the complete local-build kickoff
