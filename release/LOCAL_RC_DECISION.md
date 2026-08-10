# Trolley V1 local release-candidate decision

## Decision

- Local release candidate: **GO for local review**
- Public/production release: **NO-GO**
- Decision date: August 8, 2026
- Authority: PRD Version 1.7 and the full local-build kickoff

The Version 1.7 code, schema migration, database contracts, and production build are ready for local review. The prior complete browser journey passed under Version 1.5 and was not rerun for the invitation-metadata simplification or AI-checkpoint interstitial. Public release still requires that current journey evidence plus owner-controlled M0B pilots/content/final art and external legal, hosting, deliverability, monitoring, backup/PITR, browser/device, and release-approval evidence.

## Version snapshot

- Application: Next.js 16.3.0, React 19.2.8, TypeScript, local Supabase/Postgres/Auth/Storage/Mailpit
- Database migrations: `20260808000000` through `20260808150000`, immutable and replayed from empty local state
- PRD/content: v1.7; two draft exact ten-question sets and independent shared `trolley-warmups-v1` bank
- Content manifest hashes: High Stakes `45a9220258e37705934d1dd06178e0b38481f2a19e5ee5b66864b3a31811688d`; Social Stakes `ef59a2f55fb92572429eec3dff7c0ea1d9ace002725dc5e5959e4109878ec1a8`; warm-ups `fed1ed68f3ad4a3b595bb1a58e9ae3cbc4be9c480878fbab9ae18140b53b0eb7`
- Visuals: `trolley-scenario-placeholder-v1` coded 16:9 placeholder on all twenty dilemmas; no final-art claim
- Live AI: Gemini `gemini-3.1-flash-lite`, prompt `prompt-v1`; real checkpoint and global-forecast acceptance passed. OpenAI remained configured but its account returned exhausted credits.
- Scoring: `personal-score-v1`, `pair-score-v1`, versioned `circle-score-v1:*`; local base rates `local-fixture-v1-not-pilot`
- Email: local Mailpit transport with production adapter boundary; no external sender/domain claim
- Release checkpoint: the M7C commit containing this decision record

## Local acceptance snapshot

- Ledger: all 173 labeled IDs actually present in PRD v1.7, 20 mandatory contract rows, 32 release gates, and 20 milestones are present exactly once with owner, status, evidence, and blocker disposition
- Complete journey: direct guest play → ten locks/result → OTP identity/guest claim → safe claimable invitation → ten combined atomic rounds → mutual Pair → recursive invitation → Circle n=5, consent, leave to n=4, owner removal to n=3 → scoped export → deletion/session revocation last passed under Version 1.5; Version 1.7 non-browser checks pass, but that browser journey is not claimed as current evidence
- Reliability: recovery/idempotency/race/provider-failure/email-failure suites, 30-way local reference load, health/synthetic monitor, feature controls, retention, and encrypted isolated restore pass
- Accessibility/performance: local Axe WCAG 2.2 AA automation, keyboard/focus/non-color/reduced-motion/44px/zoom/320px checks, production-build LCP/interaction/lock/initial-JS/placeholder budgets, and desktop/mobile Chrome viewport matrix pass
- Security/privacy: cumulative RLS/authorization, same-origin, secret/client/dependency/static scans, abuse/block, export/deletion, and retention tests pass locally

## Public-release blockers

1. M0B: two independent 100+ eligible-response pilots, owner content approval, approved cold-start base-rate manifests, and twenty final neutral scenario images with crop/compression/alt/interpretation evidence.
2. Product/legal: owner release decision, operating jurisdictions, qualified Terms/Privacy review, final subprocessors/regions, support contact, and external security/penetration review.
3. Infrastructure: explicitly authorized hosted application/database, production domain, sending domain, SPF/DKIM/DMARC, external sender, secrets/configuration, and deployment record.
4. Operations: representative hosted mobile RUM and traffic-shaped load, 99.9% observation window, provider-managed daily encrypted backups/PITR and timed restore, alert destination/on-call owner, incident drill, and proven deployment rollback ID.
5. Browser/device: physical Safari, Firefox, Edge, representative phones/tablets, and manual assistive-technology review, including approved final art.

No blocker above is waived. None was authorized by the local kickoff, and no cloud resource, domain, sender, outreach, pilot, final art, or deployment was created.

## Rollback decision

The application can be rolled back locally to the last verified milestone commit only when its required migration level is compatible. Applied migrations are never rewritten; data-contract failures use narrow feature controls and a forward corrective migration. Database restoration is first proven in an isolated target. Production deployment rollback cannot be approved until a hosted deployment ID and production database/PITR evidence exist.
