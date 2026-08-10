# Milestone handoff — M7B Reliability, accessibility, and operations

- Status: Verified locally; hosted production operations remain blocked
- PRD version: 1.13 current-state reconciliation of the original M7B evidence
- Commit or build: M7B checkpoint commit containing this record
- Accessibility: global visible focus, keyboard-only core direct play, explicit `aria-pressed` and live saved/locked status, labeled progress, one static accessible timer label, decorative coded placeholders, reduced-motion behavior, 44px targets, 200% zoom, and 320px no-overflow behavior are covered
- Automated accessibility: Axe WCAG A/AA/2.2AA checks pass landing, sign-in, Humanity, Privacy, Terms, Support, unavailable invitation, and active direct play; the focused browser journey completes direct mode-card start, warm-ups, selection, and explicit lock by keyboard
- Performance: the production-build mobile harness enforces local LCP ≤2.5s, p75 local selection feedback ≤200ms, direct lock acknowledgement p95 ≤500ms, stable zero-download placeholder geometry, ≤300 KB initial script transfer, and absence of result/Your Circle copy from initial scripts
- Load: 30 simultaneous direct lock writes plus 30 simultaneous landing/Humanity/valid-invitation-preview/aggregate reads pass against the local production build; this is 3× the documented local engineering reference peak of ten and is not a hosted traffic forecast
- Recovery and faults: AI-disabled completion, explicit provider failure rows, draft/lock retry, duplicate-tab first-write behavior, email idempotency, invitation races, feature controls, retention/deletion, and isolated database restore remain covered by cumulative suites
- Monitoring: `/api/health` is a no-store database health boundary; `pnpm monitor:local` checks health, landing, Humanity, Mailpit, feature controls, and aggregate AI telemetry without personal data or secrets
- Backup: `pnpm backup:verify` creates an encrypted custom-format dump, decrypts and restores it into an isolated local database, asserts two sets and twenty dilemmas, and removes only the temporary restore resources
- Operations: `operations/RELEASE_OPERATIONS.md` records the incident sequence, narrowly scoped feature shutdown, verification/re-enable steps, backup/restore drill, migration-safe application rollback, and exact external launch evidence still required
- Browser/device evidence: the sequential matrix passed 16 Chrome tests across desktop and 320px profiles with six intentional project-specific skips; all earlier direct, identity, invitation, combined, Pair, Circle, safety, and data-rights milestone E2E suites passed at their isolated checkpoints
- Automated checks and results: `pnpm test:m7b`, `pnpm test:browser-matrix`, `pnpm db:verify`, `pnpm check`, and `pnpm scan:deps` passed August 8, 2026; local synthetic monitoring returned 200 for health, landing, Humanity, and Mailpit
- Manual evidence: focus order/ring, non-color selection state, stable placeholder, calm timer, 320px/zoom layout, health payload, monitor output, backup restoration count, and incident/rollback instructions were inspected
- Ledger rows updated: M7B, CT-19, NFR-001 through NFR-007, NFR-013 through NFR-015, NFR-020 through NFR-027, RG-29, RG-30
- Deviations approved: none
- Open blockers: representative hosted mobile RUM, a production traffic estimate and shaped load, 99.9% observation window, daily encrypted production backups/PITR, physical Safari/Firefox/Edge/device and assistive-technology review, hosting/domain, sending-domain SPF/DKIM/DMARC, monitored alert destination/on-call owner, deployment rollback ID, and final-art accessibility/performance remain external
- Next milestone authorized: M7C under the complete local-build kickoff
