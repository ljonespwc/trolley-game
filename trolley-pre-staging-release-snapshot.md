# Trolley V1 Local Pre-Staging Release Snapshot

**Gate completed:** August 11, 2026

**Application checkpoint:** `90828a31bf83973feaf623065c51465625f4381e`

**Branch:** `main`

**Migration head:** `20260811231000_production_email_delivery.sql`

**Decision:** Ready to connect to a new, isolated hosted staging environment after explicit authorization.

## Scope represented by this snapshot

This snapshot records the completed local hardening work in Phases 1–6 of `trolley-pre-cloud-hardening-plan.md`. The application checkpoint contains the reviewed product and hardening code. This evidence file and the ledger/plan updates are committed immediately afterward without changing application behavior.

No GitHub push, Vercel project, hosted Supabase project, Resend API call, webhook, domain, DNS record, external recipient, or production resource was created or changed during this gate.

## Reproducible data contract

- Local Supabase was reset with `supabase db reset --no-seed`.
- All 35 committed migrations replayed successfully from empty.
- The migration-only database produced exactly two draft V1 sets, ten shared warm-ups, twenty dilemmas, and twenty mappings.
- High Stakes V1 hash: `d331d60276f22cc7fafd9857dac37f71a7a6d9443e349fc1db60bb171279acb7`
- Social Stakes V1 hash: `f313e3fbd0dce2a18b3498e32f03238308dada1e61f0389def7ffd5100d73141`
- Fourteen migration-only bootstrap assertions, all 16 pgTAP suites, and the database lint gate passed.

## Application and security gate

- `pnpm check`: passed.
  - Canonical content migration drift check
  - ESLint and TypeScript
  - 121 tests passed; four intentional live/integration tests skipped
  - Next.js production build
  - Client-bundle scan across 25 assets
  - Tracked-secret scan across 343 paths
  - Static security audit across 147 application files and six mutation boundaries
- `pnpm scan:deps`: no known high-severity vulnerabilities.
- Root error/not-found recovery, analytics validation/throttling, provider failure, email provider, and reminder failure/retry contracts passed focused tests.

## Stateful journey evidence

- New guest play and question-six recovery passed.
- Parallel checkpoint A and B requests produced one provider invocation and one sealed batch per checkpoint; deterministic provider failure preserved playable ineligible results.
- Six fresh passwordless identity, returning-player recovery, claimable-link, and email-invitation browser tests passed after the migration-only reset.
- Invited Personal play passed both explicit prediction checkpoints, all ten dilemmas, the tenth reveal, and the Personal result.
- The owner received one local Mailpit result-ready notification with answer/score-free PRD copy.
- Both participants opened the same private ten-choice Pair, and the invited player created a new recursive claimable invitation.
- The focused local Mailpit smoke delivered one non-sensitive message.

## Boundaries and remaining work

This snapshot is not public-launch approval. It intentionally does not claim:

- hosted Supabase/Vercel/Resend behavior;
- sender-domain, SPF, DKIM, DMARC, webhook, bounce, or complaint evidence;
- hosted concurrency, region, backup, monitoring, or rollback evidence;
- the separately deferred comprehensive desktop/mobile QA pass;
- physical Safari, Firefox, Edge, assistive-technology, or device coverage;
- legal/privacy final approval or public traffic readiness.

The next authorized phase is Phase 7: create isolated hosted staging and configure only staging-scoped resources and credentials. Phase 8 then proves hosted behavior before any production-release decision.
