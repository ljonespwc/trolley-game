# Trolley V1 Pre-Cloud Hardening and Hosted Staging Plan

**Status:** Production user-testing release is live; Phase 8 broad acceptance and the remaining Phase 9 release gates are still open
**Created:** August 11, 2026
**Purpose:** Preserve the agreed order for hardening the local V1, then proving it in hosted staging before any production launch.

## 1. Authority and scope

This document is a sequencing and verification plan. It does not replace the product authority in `trolley-v1-prd.md`, the milestone authority in `trolley-v1-build-plan.md`, or the evidence requirements in `trolley-v1-build-ledger.md`. If this plan conflicts with the PRD, the PRD wins.

The goal is to make the existing V1 safe to move from one local process to hosted Supabase, Vercel, and transactional email without redesigning the game or broadly refactoring working code.

This plan authorizes no cloud resource creation, deployment, external email, domain or DNS change, production-data mutation, or provider spend by itself. Each hosted phase still requires Lance's explicit authorization.

### Guardrails

- Preserve the current product, visual design, sound, mechanics, copy, and player journeys.
- Prefer the smallest complete fix for each audited risk.
- Do not add a queue, microservice, realtime layer, new analytics vendor, or other architecture unless real hosted evidence requires it.
- Keep migrations forward-only. Never repair production readiness by editing an already-applied migration.
- Keep all credentials in ignored local files or provider-managed environment settings. Never print, log, commit, or expose secret values.
- Keep preview/staging and production data, keys, webhook secrets, email recipients, and sending behavior separate.
- Do not mix these fixes with unrelated in-progress interface work. Begin implementation from an intentional Git checkpoint and preserve user changes.
- The comprehensive desktop/mobile pre-launch QA pass remains a separate deferred activity. Run targeted regression tests for these fixes, but do not silently expand this plan into that full QA pass.

## 2. Agreed strategy

Fix locally anything that could corrupt, strand, invalidate, or multiply durable production data or provider work. Then create a non-production hosted environment to verify behavior that cannot be proven locally.

The order is:

1. Make an empty database reproduce the current application contract.
2. Separate application cryptography from Supabase credentials.
3. Reserve AI work atomically before making billable provider calls.
4. Complete the production-shaped email state machine and Resend boundary locally.
5. Remove important mutations from page rendering and add narrow production hardening.
6. Pass a fresh local pre-staging gate.
7. Create isolated hosted staging only after explicit authorization.
8. Prove Supabase, Vercel, Resend, auth, webhooks, and concurrency in staging.
9. Prepare a separate production release only after staging evidence is current.

## 3. Audit baseline

The August 11 audit found a strong local application baseline:

- `pnpm check` passed lint, TypeScript, unit tests, production build, client-secret scanning, tracked-secret scanning, and the static security audit.
- `pnpm scan:deps` found no high-severity dependency vulnerability.
- Thirty migrations were applied to the current local Supabase database.
- Focused scoring and operations pgTAP suites passed.
- The build-ledger structure validated.

The audit also found these pre-cloud risks:

| ID | Priority | Finding | Planned phase | Status |
|---|---:|---|---:|---|
| PC-01 | P0 | A fresh hosted Supabase project does not have a committed production-safe path to the exact current catalog; database and TypeScript content hashes have drifted. | 1 | Complete locally |
| PC-02 | P0 | The email adapter supports only local Mailpit SMTP or disabled delivery; no production transport or provider webhook exists. | 4 | Complete locally |
| PC-03 | P1 | Invitation/reminder/result-ready failures can be misreported or become permanently non-retryable. | 4 | Complete locally |
| PC-04 | P1 | The Supabase service-role key is reused for application signing, hashing, and encryption. | 2 | Complete locally |
| PC-05 | P1 | Concurrent checkpoint requests can make duplicate billable AI calls before the database seals one result. | 3 | Complete locally |
| PC-06 | P2 | Some Server Component render paths claim sessions, complete lifecycle transitions, send email, or initiate AI work. | 5 | Complete locally |
| PC-07 | P2 | Database replay/tests are absent from normal CI, the analytics endpoint lacks throttling, error surfaces are generic, and release evidence is stale. | 1, 5, 6 | Database CI, analytics throttling, and error surfaces complete; release evidence is Phase 6 |

## 4. Phase 1 — Deterministic database and content bootstrap

### Outcome

An empty database reaches the exact schema and versioned V1 content expected by the application through a committed, repeatable, production-safe process.

### Work

- [x] Reconcile the canonical High Stakes, Social Stakes, and warm-up hashes among `src/content/catalog.ts`, `src/content/catalog.test.ts`, the current PRD, the local database, and pgTAP expectations.
- [x] Add a new forward-only content data migration for the current V1 catalog. Keep the typed catalog as the authoring source and make the SQL artifact generated or mechanically verifiable so the two representations cannot quietly drift.
- [x] Ensure the migration contains stable IDs, exact versions, ordering, labels, content hashes, and the required launch metadata. Do not depend on a manual dashboard seed or a production `--include-seed` step.
- [x] Keep `scripts/seed-content.ts` only for its explicitly defined local/draft purpose, or narrow it so its relationship to the production bootstrap is unambiguous.
- [x] Update pgTAP content-hash assertions to the canonical current values.
- [x] Add a migration-only empty-database check that proves the hosted deployment path without first running the TypeScript local seed.
- [x] Add a database CI job that starts local Supabase, replays the database from empty, runs pgTAP, and runs `supabase db lint` with an intentional failure threshold.
- [x] Resolve real lint warnings. Where `plpgsql_check` cannot understand transaction-scoped temporary tables that are proven by pgTAP, document or narrowly exclude only those known false positives rather than disabling database lint broadly.

### Exit evidence

- [x] A fresh migration-only database contains exactly two current question sets, ten warm-ups, twenty dilemmas, twenty mappings, and the expected hashes.
- [x] The application catalog and database report identical content versions and hashes.
- [x] `pnpm db:test` passes from the fresh state.
- [x] CI exercises migrations and database contracts in addition to `pnpm check`.
- [x] No manual production seed step is required.

### Completion evidence — August 11, 2026

- Forward migrations `20260811210000_sync_v1_content_catalog.sql` and `20260811211000_clean_database_lint_warnings.sql` replayed successfully from an empty local Supabase database.
- `pnpm db:content:verify` passed 14 migration-only catalog assertions. The existing 15 pgTAP files all passed from the same fresh state after correcting one stale M6A assertion left behind by the approved removal of Pair scoring snapshots.
- `pnpm db:lint` passed. Four concrete enum-return warnings and one unused-argument warning were fixed; only two exact temporary-table analyzer false positives are narrowly acknowledged.
- `pnpm content:migration:check`, ESLint, TypeScript, 103 unit tests, the Next.js production build, and all three code/security scans passed.
- `.github/workflows/ci.yml` now has an independent database job that starts Supabase, replays migrations without the TypeScript seed, runs pgTAP, and enforces the narrow lint gate.
- The pre-reset local database is recoverable from `/private/tmp/trolley-phase1-before-reset-20260811.dump` for the life of this machine's temporary storage.

## 5. Phase 2 — Dedicated application secrets

### Outcome

Rotating a Supabase service-role credential does not invalidate Trolley sessions or make invitation data unreadable.

### Work

- [x] Define the smallest set of purpose-specific secrets needed for guest/auth cookie signing, invitation-token hashing, recipient-email hashing/encryption, and rate-limit pseudonymization.
- [x] Parse and validate every required secret in the typed server environment. Remove unused placeholder variables or make their purpose real.
- [x] Stop passing `SUPABASE_SERVICE_ROLE_KEY` into guest credentials, auth attempts, invitation cryptography, and rate-limit hashing.
- [x] Version durable encrypted or signed formats where future key rotation would otherwise strand data.
- [x] Because no production data exists yet, perform the clean cutover now instead of adding an indefinite compatibility layer for old local test values.
- [x] Add tests proving that changing the service-role key alone does not change application signatures, hashes, or decryption.
- [x] Keep all test values synthetic and all real values ignored.

### Exit evidence

- [x] Source search shows the service-role key is used only to create privileged Supabase clients.
- [x] Application cryptography tests pass with independent secrets.
- [x] `.env.example` documents names and purposes without containing secret material.
- [x] Secret and client-bundle scans pass.

### Completion evidence — August 11, 2026

- Four Trolley-only environment boundaries now replace service-role-key reuse: `APP_SESSION_SECRET`, `INVITE_TOKEN_PEPPER`, `RECIPIENT_EMAIL_SECRET`, and `RATE_LIMIT_PEPPER`. Typed validation requires at least 32 characters and rejects reuse among those values and `SUPABASE_SERVICE_ROLE_KEY`.
- Domain-separated derived keys keep auth attempts, guest credentials, invitation tokens, recipient-email hashing, recipient-email encryption, and rate-limit identifiers cryptographically independent even when two operations share one configured boundary.
- Auth-attempt and guest-credential signatures and recipient-email ciphertext now carry an explicit `v1` format. This is an intentional clean local cutover: pre-Phase-2 local cookies and encrypted invitation fixtures are not preserved because no production data exists.
- `src/lib/security/secret-boundaries.test.ts` proves that changing only the Supabase service-role key does not change or invalidate application signatures, hashes, encryption, or rate-limit pseudonyms.
- Source search leaves `SUPABASE_SERVICE_ROLE_KEY` only in the typed environment contract and the privileged Supabase-client factory. `.env.example`, `README.md`, the client-bundle guard, and the tracked-secret scanner document/protect all four new names. Unused unsubscribe and cron placeholders were removed until their later hosted behavior is implemented.
- `pnpm check` passed ESLint, TypeScript, 30 test files with 106 passing tests and 3 intentional skips, the Next.js production build, a 24-asset client-bundle scan, a 323-path tracked-secret scan, and the 133-file static security audit.
- Focused local regression evidence passed: M2A guest warm-ups (26 pgTAP assertions, 4 focused unit tests, 4 browser tests), M4A passwordless identity (36 pgTAP assertions, 7 focused unit tests, 5 browser tests), M4B invitations (37 pgTAP assertions, 3 focused unit tests, 1 full browser journey), and the affected M7A identity/support/deferred-data-rights browser journey (1 test). These runs also corrected stale assertions for the approved account-export/deletion removal and current result, invitation, and support copy; product behavior was unchanged.
- A supplementary M5A probe was not counted as Phase 2 exit evidence: its 22 pgTAP assertions passed, but repeated development-server browser runs exposed pre-existing locator/timing brittleness and one aborted Server Action navigation. Stabilizing that broader invited-completion E2E remains part of the later Phase 6 regression gate; no Phase 2 product regression was observed.

## 6. Phase 3 — Atomic AI checkpoint reservation

### Outcome

At most one provider request can own each run/checkpoint/prompt-version combination, including under duplicate tabs, retries, and concurrent serverless requests.

### Work

- [x] Add a forward migration and database function that atomically reserves a checkpoint before any external provider call.
- [x] Represent the minimum durable reservation states needed to distinguish generating, succeeded, and failed work, including safe recovery of a genuinely abandoned reservation.
- [x] Make reservation losers reuse the existing terminal result or wait/return the existing generating state; they must not call the provider.
- [x] Keep provider retries inside the single reservation owner and preserve the current bounded retry/failure behavior.
- [x] Ensure sealing remains immutable and prediction timestamps still precede first-render timestamps.
- [x] Add a concurrency test that invokes the same checkpoint in parallel and asserts exactly one provider invocation and one sealed batch.
- [x] Apply the same pattern only where needed. Do not create a general job framework.

### Exit evidence

- [x] Concurrent checkpoint-A and checkpoint-B tests each record one external invocation.
- [x] A fresh run cannot exceed the PRD's maximum two prediction calls because of duplicate application requests.
- [x] Provider failure still allows gameplay to continue with ineligible predictions.
- [x] Existing scoring and timing tests remain green.

### Completion evidence — August 11, 2026

- Forward migration `20260811220000_atomic_ai_checkpoint_reservations.sql` adds one checkpoint-specific lifecycle table and one atomic reservation function keyed by run, checkpoint, and prompt version. A 90-second lease permits explicit abandoned-work recovery; generation ownership is private to the service role and terminal states are durable.
- `seal_ai_prediction_batch` now requires the reservation owner's token, rejects a stale owner after a lease takeover, updates the reservation terminal state in the same transaction as the immutable batch and five prediction rows, and still returns an already-sealed result idempotently.
- `ensurePredictionCheckpoint` reserves before input construction, rate-limit consumption, analytics, feature-control evaluation, or provider work. Reservation losers return the existing `generating`, `succeeded`, or `failed` state without invoking the provider; the three checkpoint UI entry points keep the existing locking overlay visible while polling the same safe action.
- Provider retries remain inside the owner. Gemini now has the same 20-second per-attempt bound as OpenAI and disables SDK-level retries so the existing application-level maximum of three attempts remains authoritative.
- The M3A pgTAP suite passed 30 assertions covering service-only reservation/sealing, one reservation under duplicate requests, expired-lease recovery, stale-owner rejection, immutable terminal sealing, pre-render timestamps, and five explicit unavailable predictions on provider failure.
- A database-backed parallel integration test passed for both checkpoints: two simultaneous calls produced exactly one provider invocation, one terminal batch, and five predictions per checkpoint; later calls reused the terminal result. `pnpm test:m3a` passed 30 pgTAP assertions, 8 focused provider/input unit tests, the concurrency test, and both applicable desktop/mobile recovery-result browser journeys.
- The existing M2B timing suite passed 34 pgTAP assertions; the M3B scoring suite passed 22 pgTAP assertions; 10 focused scoring tests passed. The recovery E2E's global pressed-button assertion was narrowed to dilemma choices after the sound toggle made the old selector ambiguous.
- `pnpm check` passed canonical-content verification, ESLint, TypeScript, 106 unit tests with 4 intentional live/integration skips, the Next.js production build, and all three client/tracked-secret/static-security scans.

## 7. Phase 4 — Production-shaped email and Resend boundary

### Outcome

Local code has a truthful, idempotent, retryable email state machine and a production Resend adapter, while Mailpit remains the default local transport.

### Transport work

- [x] Extend the typed email-provider boundary to support local SMTP, disabled delivery, and Resend without letting production silently fall back to Mailpit.
- [x] Add the minimum Resend dependency/configuration required by the chosen adapter.
- [x] Require an application-level idempotency key for every send. Derive stable keys from message type, owning entity, and attempt rather than generating a new value on every retry.
- [x] Keep invitation, reminder, result-ready, support, and Supabase Auth email responsibilities explicit. Supabase Auth will use custom SMTP in hosted staging; application messages will use the server-side provider adapter.
- [x] Add an environment policy that prevents preview/staging from emailing arbitrary production recipients. Use an allowlist or mail sink until production is explicitly authorized.

### State-machine work

- [x] Make queued, sending, sent, delivered, retrying, failed, bounced, and complained transitions explicit and monotonic where appropriate.
- [x] Make an invitation send failure visible as failure, not `Invitation sent.`
- [x] Make reminder failure visible as failure and allow a bounded retry without permitting a second successful reminder.
- [x] Permit result-ready notification retry after a transient failure while preserving one successful notification per invitation.
- [x] Record attempt numbers consistently and avoid parallel queued/final rows that make the latest state ambiguous.
- [x] Keep invitation lifecycle separate from email delivery state.

### Webhook work

- [x] Add a Resend webhook route that verifies the signature against the raw request body before parsing or mutating data.
- [x] Store the provider event ID needed for at-least-once webhook deduplication.
- [x] Handle sent, delivered, delayed/failed, bounced, complained, and suppressed outcomes required by Trolley. Do not add open or click tracking.
- [x] Make out-of-order provider events safe by comparing event timestamps/state precedence.
- [x] Apply permanent bounce/complaint suppression to later non-security email.
- [x] Add signed fixture tests for valid, invalid-signature, and replayed events, plus database tests for duplicate and out-of-order delivery events.

### Exit evidence

- [x] Local Mailpit delivery still works.
- [x] Resend adapter contract tests pass without requiring real external sends.
- [x] Invitation, reminder, result-ready, and support failure tests show truthful UI/state.
- [x] Retry tests prove no duplicate successful email.
- [x] Webhook verification, deduplication, suppression, and ordering tests pass.

### Completion evidence — August 11, 2026

- Forward migrations `20260811230000_add_suppressed_email_status.sql` and `20260811231000_production_email_delivery.sql` replay from empty and add one durable row per message attempt, stable business idempotency keys, service-only delivery reservation/completion functions, bounded invitation/reminder/result-ready retries, provider-event receipts, monotonic webhook transitions, and permanent bounce/complaint/suppression records.
- The existing plain-text provider boundary now supports disabled, local Mailpit SMTP, and Resend through the server-only `resend` SDK. Hosted environments cannot fall back to local SMTP, and non-production Resend use fails closed without an explicit recipient allowlist. No React Email/template framework, queue, worker, or live provider call was added.
- Provider exceptions receive one bounded retry with the identical idempotency key. Invitation, reminder, and result-ready reservations prevent a second successful send; support submissions carry a stable per-form key. Failed invitation and reminder actions now report failure and expose only their bounded retry path.
- `/api/webhooks/resend` verifies the raw request body and Svix signature before database work. Signed tests cover valid, invalid, changed-body, and expired replay-window inputs; pgTAP covers duplicate receipts, out-of-order events, unknown message IDs, complaint suppression, and terminal state protection.
- A fresh local reset passed all 16 pgTAP suites, including 33 new email-delivery assertions, and database lint passed. `pnpm check` passed canonical-content verification, ESLint, TypeScript, 116 unit tests with 4 intentional skips, the Next.js production build, and all three client/tracked-secret/static-security scans.
- Mailpit-backed invitation and support browser journeys passed, as did the corrected current-copy Circle dashboard journey. The long Pair browser journey passed its database contract but reached its pre-existing 120-second whole-test timeout at the final results button; stabilizing that broad gameplay timing remains in Phase 6 and is not Phase 4 email evidence.
- The real Resend API key and sending domain were deliberately not used locally. Hosted webhook creation, provider secrets, Supabase Auth custom SMTP, recipient allowlisting, and a controlled real-email smoke test remain staging work under Phases 7–8 and still require explicit authorization.

## 8. Phase 5 — Render purity and narrow production hardening

### Outcome

Page rendering primarily reads state. Durable mutations and provider work use explicit, idempotent lifecycle boundaries.

### Work

- [x] Move guest claiming, invitation completion, and result-ready reservation/send out of the invited-play page render path.
- [x] Move checkpoint-B initiation out of the general guest-state loader. Trigger it through the existing explicit checkpoint/action flow backed by the Phase 3 reservation.
- [x] Keep read loaders safe to execute more than once during rendering, navigation, or refresh.
- [x] Add a branded root `not-found.tsx` and an appropriate error boundary with a safe retry/recovery route. Do not expose internal provider or database messages.
- [x] Add bounded throttling to the public analytics endpoint before its service-role insert. Preserve the strict event/property allowlist.
- [x] Add tests that repeat or concurrently invoke the changed lifecycle boundaries.
- [x] Avoid unrelated component, CSS, or route refactors.

### Exit evidence

- [x] Source review finds no email send or billable AI call initiated merely by rendering a page.
- [x] Refresh, prefetch-like repeat reads, and duplicate tabs do not duplicate lifecycle transitions or provider work.
- [x] Expected unavailable/not-found states use Trolley-owned UI.
- [x] Analytics abuse checks prove invalid or excessive requests cannot create unbounded rows.

### Completion evidence — August 11, 2026

- Guest claiming, invitation completion, and result-ready delivery now run through one authenticated, same-origin, idempotent Server Action after hydration. The invited-play and direct-play Server Components only load and render state.
- Checkpoints A and B are both surfaced as explicit checkpoint states; the existing reserved prediction action owns provider work. `pnpm test:m3a` passed 30 pgTAP assertions, 8 focused tests, the database-backed parallel checkpoint test, and recovery browser coverage.
- The invited completion run exposed and fixed one real state-selection race: an already-materialized account result could hide the invited run's tenth reveal. Active guest gameplay now wins until the reveal is acknowledged. The M5A invited Personal journey and the M5B Mailpit-backed Pair/result-ready/recursive-invite journey both passed.
- Root Trolley error and not-found surfaces provide safe recovery without rendering internal error text. The analytics route rejects invalid payloads before database access and caps valid public traffic at 120 events per ten-minute hashed client fingerprint before its service-role insert.
- Four focused files passed 16 unit assertions covering error surfaces, analytics validation/throttling, factual results, and prediction-lock behavior. ESLint and TypeScript passed, source review found no page-render email/provider mutations, and `git diff --check` was clean.
- The Pair result-ready email was corrected to the canonical PRD subject/body during the gate; Mailpit and the durable email event both confirmed one successful delivery.

## 9. Phase 6 — Local pre-staging gate

### Outcome

The repository is ready to connect to isolated hosted staging without carrying known data-contract or provider-state defects into remote services.

### Required verification

- [x] Start from an intentional clean Git checkpoint containing only the reviewed hardening scope.
- [x] Run `pnpm check`.
- [x] Run `pnpm scan:deps`.
- [x] Recreate Supabase from empty using the exact migration-only deployment path.
- [x] Run the complete pgTAP suite and database lint gate.
- [x] Run focused browser journeys covering new guest play, checkpoint concurrency, sign-in/recovery, email invitation, invited completion, result-ready notification, and Pair result.
- [x] Run reminder failure/retry UI and state-machine contract coverage at the focused component and pgTAP boundaries.
- [x] Run provider-disabled and deterministic provider-failure paths.
- [x] Run Mailpit email smoke tests.
- [x] Confirm tracked and client bundles contain no secret material.
- [x] Update this plan's status/evidence and produce a current pre-staging release snapshot tied to the exact Git commit and migration head.

### Completion evidence — August 11, 2026

- Phase 6 began from clean application checkpoint `90828a31bf83973feaf623065c51465625f4381e`. `pnpm check` passed canonical-content drift detection, ESLint, TypeScript, 121 tests with four intentional skips, the Next.js production build, a 25-asset client scan, a 343-path tracked-secret scan, and the 147-file/6-boundary security audit. `pnpm scan:deps` found no known high-severity vulnerabilities.
- `pnpm db:smoke` rebuilt local Supabase without the TypeScript seed and replayed all 35 migrations through `20260811231000_production_email_delivery.sql`. Fourteen bootstrap assertions proved the exact two-set/ten-warm-up/twenty-dilemma catalog from migrations alone.
- All 16 pgTAP suites passed against the fresh state and database lint passed with only the two exact, documented temporary-table analyzer false positives.
- The M3A gate covered new guest recovery, both checkpoint reservations, parallel duplicate requests, and provider failure. M5A covered invited Personal completion and M5B covered result-ready Mailpit delivery, symmetric Pair access, and recursive sharing. A fresh six-test M4A/M4B browser run covered passwordless identity, returning-player recovery, claimable and email invitations, one-time claiming, and local email capture.
- Eleven focused provider, delivery, and Your Friends tests passed, including disabled/failing provider behavior and truthful reminder failure/retry UI. The email state-machine pgTAP suite supplied the retry/idempotency transaction evidence; this deliberately avoids a brittle browser test that stops and restarts local SMTP merely to reproduce the same boundary.
- `pnpm test:live:email` delivered one non-sensitive message to local Mailpit. No Resend key, hosted database, domain, DNS, cloud resource, or external recipient was used.
- The durable pre-staging record is `trolley-pre-staging-release-snapshot.md`. This is readiness for an isolated hosted staging setup only; it is not public-launch approval and does not replace the separately deferred comprehensive desktop/mobile QA pass.

This gate does not claim the separate comprehensive desktop/mobile pre-launch QA pass, physical-device coverage, production deliverability, hosted load, or public-launch approval.

## 10. Phase 7 — Create isolated hosted staging

**Start condition:** Phases 1–6 pass and Lance explicitly authorizes creation of the named cloud resources.

### Resources

- [ ] Create a staging Supabase project separate from future production.
- [ ] Create or link a Vercel staging/preview project without enabling production promotion.
- [ ] Configure a Resend staging/test sending domain or other explicitly approved staging sender.
- [ ] Use separate staging Supabase keys, application secrets, AI keys/budgets, Resend API key, and webhook secret.
- [ ] Configure Vercel preview/staging email restrictions so test code cannot send to arbitrary recipients.

### Supabase configuration

- [ ] Apply committed migrations to the empty staging project; do not repair drift manually in the dashboard.
- [ ] Verify canonical content counts and hashes immediately after migration.
- [ ] Configure Auth site URL and exact redirect URLs for the staging domain.
- [ ] Configure Supabase Auth custom SMTP through the approved email provider.
- [ ] Install the reviewed OTP email template without changing the scanner-safe code flow.
- [ ] Review Auth rate limits, database version compatibility, RLS exposure, backups available for the chosen plan, and non-production data policy.

### Vercel and Resend configuration

- [ ] Set the complete validated staging environment matrix.
- [ ] Register the staging webhook endpoint and retain its signing secret only in the correct environment.
- [ ] Configure SPF, DKIM, and DMARC for the approved staging sender as applicable.
- [ ] Keep feature controls available so invitations, AI calls, or new play can be disabled independently.
- [ ] Verify `/api/health` and provider health without exposing sensitive detail.

## 11. Phase 8 — Hosted staging verification

### Database and environment

- [x] Prove staging can be recreated from committed migrations with no manual content repair.
- [x] Compare staging schema, migration history, content versions, and hashes with the local release snapshot.
- [x] Confirm no staging secret appears in browser bundles, responses, logs, or source control.

### Auth and recovery

- [x] Create a fresh account through Supabase Auth OTP delivered by custom SMTP.
- [x] Verify scanner-safe confirmation, refresh, returning-player recovery, sign-out, and expired-session behavior on the Vercel domain.

### Email

- [ ] Send an allowlisted invitation and confirm provider accepted, delivered, and in-product states separately.
- [ ] Exercise reminder eligibility and a successful one-reminder send.
- [ ] Exercise result-ready and support email.
- [ ] Replay webhook events and verify idempotency.
- [ ] Exercise failed, delayed, bounced, complained, and suppressed fixtures or provider-supported tests without harming sender reputation.

### Gameplay and AI

- [ ] Complete both direct modes and an invited Personal run using the configured live provider within an approved spend bound.
- [ ] Run a duplicate-tab/concurrent checkpoint test and confirm one provider request owns each checkpoint.
- [ ] Confirm provider timeout/failure does not block completion.
- [ ] Verify result commentary remains one-per-run and non-blocking.

### Operations

- [ ] Confirm health checks, logs, provider identifiers, and non-sensitive failure telemetry are usable.
- [ ] Prove feature controls can disable new play, invitations, and AI independently while preserving existing results.
- [ ] Record staging deployment ID, database migration head, sender/domain state, known limitations, and rollback procedure.

### Phase 8 partial evidence and human-test handoff — August 12, 2026

- Staging deployment `dpl_DdPqyV6ghBM7Gt8FxzT61eFXEK3x` is Ready at `https://trolley-game-staging.vercel.app`; `/api/health` reported application and database health without sensitive detail.
- Supabase staging project `umomcaglphficvjxzhyz` contains all 35 committed migrations through `20260811231000`. Hosted counts are two question sets, ten profile questions, twenty dilemmas, twenty profile mappings, and twenty dilemma mappings. The hosted High Stakes and Social Stakes hashes match the local release snapshot.
- Client-asset and tracked-source secret scans passed. A separate scan of the hosted JavaScript and CSS assets found no private environment names or recognizable Supabase service-role, Resend, webhook, or AI credential material.
- A fresh account completed the scanner-safe email OTP flow through custom SMTP. Session refresh, explicit sign-out, returning-player recovery, and expired-session redirection/recovery all passed on the staging domain.
- Hosted Auth initially differed from the committed application contract. The Confirm sign-up template was replaced with the repository's scanner-safe OTP template, Confirm email was disabled to match `supabase/config.toml`, and email OTP length was changed from eight digits to the application's expected six. The flow passed after those corrections.
- Exhaustive browser automation was stopped at Lance's request after infrastructure and auth verification. The unfinished email, gameplay, AI/concurrency, feature-control, and operational checks above remain open; Phase 8 is not complete and this is not a production GO record.

#### Manual hosted acceptance checklist for Lance

The production user-testing release is now available at `https://trolleygame.com`. Use this checklist there; this is still acceptance testing, not evidence that every release gate below has passed.

- [ ] Complete High Stakes and Social Stakes from a fresh start through final results.
- [ ] Refresh during warm-ups and dilemmas; close and reopen one saved game; confirm progress and completed results remain intact.
- [ ] Create one email invitation and one private-link invitation; confirm the recipient, sender, and code/link are correct.
- [ ] As the invitee, verify the OTP, finish the invited Personal run, and open the comparison-ready Pair result from both accounts.
- [ ] Trigger one eligible reminder and confirm it cannot send twice; confirm result-ready and support-email behavior.
- [ ] Exercise the core flow once on desktop and once on a real mobile browser, including account, recovery, support, privacy, and terms.
- [ ] Record defects with the exact URL, account role, action, and observed result; avoid real personal or sensitive test data.

## 12. Phase 9 — Production preparation and release gate

**Start condition:** Hosted staging evidence is current and Lance explicitly authorizes production resource creation and deployment planning.

- [x] Create separate production Supabase, Vercel environment, email/SMTP, secrets, webhook, and domain configuration. Monitoring beyond the existing health surface remains a separate open gate.
- [x] Apply migrations to an empty production database without copying staging test data.
- [ ] Re-run the relevant hosted acceptance checks with production-safe accounts and bounded sends.
- [ ] Complete the separate production requirements for domains, SPF/DKIM/DMARC, backups/PITR, alert destinations, incident ownership, privacy/subprocessors/regions, legal review, and rollback.
- [ ] Complete any still-required content/pilot/release gates from the PRD and build ledger.
- [ ] Run the separately authorized comprehensive desktop/mobile pre-launch QA pass and required physical-browser/device coverage.
- [x] Replace the stale local RC decision with a release record tied to the exact production commit, migration head, content hashes, environment, and deployment IDs.
- [ ] Require an explicit final production GO decision. Staging success is not authorization to promote.

### Production user-testing release record — August 12, 2026

- Public domains: `https://trolleygame.com` and `https://www.trolleygame.com`; both returned HTTP 200 over HTTPS after DNS and certificate issuance. `https://trolleygame.com/api/health` reported application and database health.
- Vercel: project `trolley-game`, production deployment `dpl_EZqvmsLtBoCLH5FSvCro9oK1UEUg`, source commit `abb325fea5bcbcdd3f9c7f9f7aaf727a69aeb433`, state Ready. The rollback target is that immutable deployment.
- Supabase: production project `gqueivbfsnkcayaprdfm` in `us-west-1`, with all 35 committed migrations through `20260811231000`. No staging test data was copied.
- Production content snapshot: High Stakes hash `d331d60276f22cc7fafd9857dac37f71a7a6d9443e349fc1db60bb171279acb7`; Social Stakes hash `f313e3fbd0dce2a18b3498e32f03238308dada1e61f0389def7ffd5100d73141`.
- Auth and email: Supabase Auth uses the committed six-digit scanner-safe OTP template through custom Resend SMTP. Application email uses the temporary approved sender `Trolley <trolley@send.sweatreceipts.com>`. The signed Resend webhook is enabled at `https://trolleygame.com/api/webhooks/resend` for the configured delivery-state events.
- Domain routing: GoDaddy apex DNS points to Vercel and `www` uses Vercel's CNAME target. Vercel manages the certificate and automatic renewal.
- Scope caveat: this release makes production available for Lance's hands-on user testing. The unchecked Phase 8 email/gameplay/AI/operations cases and the unchecked Phase 9 production, legal, monitoring, comprehensive device-QA, and final-GO gates remain open; this record does not silently mark them complete.

## 13. How to resume this plan

When returning in a later session:

1. Read `AGENTS.md`, `trolley-v1-prd.md`, `trolley-v1-build-plan.md`, `trolley-v1-build-ledger.md`, and this file.
2. Inspect Git status and current migration/content state instead of relying on this document as a current-state claim.
3. Select the first incomplete phase whose start condition is satisfied.
4. Work only inside that phase's scope and preserve unrelated changes.
5. Run its exit checks, record direct evidence here or in the build ledger, and checkpoint before continuing.
6. Stop before any hosted phase unless that phase's named external actions have been explicitly authorized.

## 14. Completion definition

This plan is complete only when:

- the local code/data contract is deterministic and passes the pre-staging gate;
- hosted staging proves Supabase, Vercel, Auth SMTP, Resend application email, webhooks, concurrency, recovery, and operations;
- production-specific external gates have current evidence;
- the final release record names the exact code, migrations, content hashes, providers, domains, and rollback target; and
- Lance has made an explicit production GO decision.
