# Trolley V1 Build Ledger

**Status:** Live traceability tracker
**Version:** 1.3
**Date:** August 8, 2026
**Product authority:** [Trolley V1 PRD, Version 1.5](trolley-v1-prd.md)
**Execution authority:** [Trolley V1 Build Plan](trolley-v1-build-plan.md)

---

## 1. How to use this ledger

This ledger maps every labeled mandatory PRD requirement, every release-blocking gate, and the mandatory non-ID contracts that could otherwise fall between implementation tasks. The PRD remains authoritative; summaries below exist for traceability and never override its exact language.

The implementation agent updates only rows affected by the authorized milestone. Evidence must point to real files, migrations, tests, runtime checks, provider settings, or approval records. A milestone cannot be marked `Verified` while any owned mandatory row is merely `Implemented`.

### Status values

| Status | Meaning |
|---|---|
| `Not started` | No qualifying implementation evidence exists yet |
| `Pending content/visual validation` | Local behavior may be implemented, but real pilot/base-rate or final-art evidence required for public release is unresolved |
| `In progress` | Work is actively authorized and incomplete |
| `Implemented` | The behavior/configuration exists but full acceptance evidence is incomplete |
| `Verified` | Implementation plus required automated and manual evidence pass against the current PRD version |
| `Blocked` | A named external decision, dependency, or failure prevents meaningful progress |
| `N/A — approved` | The PRD explicitly makes the item inapplicable; approval and PRD version are recorded |

### Evidence-entry format

- **Implementation:** exact file, migration, function, component, configuration, or deployed setting.
- **Automated:** exact test/check, command, environment, date, and result.
- **Manual:** exact journey, role, device/browser, state, date, and observed result.
- **Deviation:** approving owner, date, revised PRD version, and exact disposition. Blank means no deviation.

## 2. Milestone register

| Milestone | Outcome | Prerequisites | Status | Completion record |
|---|---|---|---|---|
| M0A | Two-mode build-content contract | None | `Verified` | `src/content/catalog.ts`, `types.ts`, `validate.ts`, `hash.ts`, and `catalog.test.ts`; exact PRD v1.5 field comparison and pinned SHA-256 manifests; focused tests and `pnpm check` passed August 8, 2026; handoff: `milestone-handoffs/M0A.md` |
| M0B | Content and final-art release gate | M1C; may run alongside later build | `Pending content/visual validation` | — |
| M1A | Project and environment foundation | M0A | `Verified` | Typed environment/provider boundaries, local SMTP, CSP/security headers, CI/scans, schema-neutral migration/seed path, and reproducible checks in commit checkpoint recorded by `milestone-handoffs/M1A.md`; `pnpm check`, dependency audit, database reset/migration smoke, Mailpit delivery, Gemini live smoke, and disabled-provider smokes passed August 8, 2026 |
| M1B | Data, authorization, and content foundation | M1A | `Verified` | Versioned migration, deterministic catalog seed, strict draft/lock request contracts, least-privilege RLS, published-content immutability, and pgTAP evidence recorded by `milestone-handoffs/M1B.md`; `pnpm db:verify` and `pnpm check` passed August 8, 2026 |
| M1C | Responsive two-mode content renderer | M1B | `Verified` | Equal mode selector, global/focused shells, warm-up and dilemma renderers, one placeholder system, choice semantics, responsive result primitives, and browser evidence recorded by `milestone-handoffs/M1C.md`; `pnpm test:m1c` and `pnpm check` passed August 8, 2026 |
| M2A | Mode entry and shared warm-ups | M1C | `Verified` | Exact-set guest runs, signed 30-day browser credentials, age attestation, population-balanced immutable warm-up assignment, autosave/resume, and cross-mode profile reuse recorded by `milestone-handoffs/M2A.md`; `pnpm test:m2a`, `pnpm db:verify`, and `pnpm check` passed August 8, 2026 |
| M2B | Direct provisional selection and commitment | M2A | `Verified` | Ten-question direct play in both modes, persisted drafts, stable count-up timing, explicit immutable first-lock-wins answers, cross-mode isolation, and browser evidence recorded by `milestone-handoffs/M2B.md`; `pnpm test:m2b` and `pnpm check` passed August 8, 2026 |
| M2C | Recovery and AI-disabled completion | M2B | `Verified` | Refresh/back/reopen/offline/duplicate-tab recovery plus idempotent ten-answer completion and a useful no-email AI-unavailable decision trail recorded by `milestone-handoffs/M2C.md`; `pnpm test:m2c` and `pnpm check` passed August 8, 2026 |
| M3A | Sealed AI predictions | M2C | `Verified` | Two strict five-item runtime checkpoints, immutable pre-render sealing, explicit failure rows, bounded provider telemetry, cross-mode prompt isolation, and independent launch forecasts recorded by `milestone-handoffs/M3A.md`; `pnpm test:m3a`, live Gemini checkpoint/forecast acceptance, and `pnpm check` passed August 8, 2026 |
| M3B | Scoring and deterministic results | M3A; M0A | `Verified` | Per-mode fixture/pilot/production base-rate manifests, exact 100-answer transitions, immutable personal snapshots, raw/difficult/surprise scoring, Circle/Humanity functions, factual odds flags, and evidence-linked deterministic observations recorded by `milestone-handoffs/M3B.md`; `pnpm test:m3b` and `pnpm check` passed August 8, 2026 |
| M3C | Complete solo Personal and Humanity experience | M3B | `Verified` | Persistent post-lock reveals, complete non-gating Personal results, separate summary-backed Humanity boards, 20/100 and segment-cell thresholds, results hub, score challenge, native-share fallbacks, and cached non-personal Open Graph cards recorded by `milestone-handoffs/M3C.md`; `pnpm test:m3c`, `pnpm db:verify`, and `pnpm check` passed August 8, 2026 |
| M4A | Verified identity and guest claim | M3C | `Not started` | — |
| M4B | Invitations, token lifecycle, and honest progress | M4A | `Not started` | — |
| M5A | Combined invited-round play | M4B | `Not started` | — |
| M5B | Mutual Pair result and recursive loop | M5A | `Not started` | — |
| M6A | Circle depth and consent | M5B | `Not started` | — |
| M6B | Notifications, sharing, measurement, and administration | M6A | `Not started` | — |
| M7A | Safety, security, and data rights | M6B | `Not started` | — |
| M7B | Reliability, accessibility, and operations | M7A | `Not started` | — |
| M7C | Release reconciliation | M7B; M0B | `Not started` | — |

## 3. Mandatory non-ID contract ledger

These rows do not duplicate the labeled requirements. They ensure that mandatory section-level contracts—formulas, schemas, interfaces, states, exact content, and tests—also receive an owner and evidence.

| ID | PRD source | Contract | Owner | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|---|
| CT-01 | Sections 4–6 | Audience, language, two-mode definitions, roles, and permission model remain consistent across the product. | M7C | `Not started` | — | — | — | — |
| CT-02 | Section 7 | All direct, combined invited, returning, owner, multi-Circle, and cross-mode journeys follow the specified order and boundaries. | M7C | `Not started` | — | — | — | — |
| CT-03 | Section 8 | Route inventory, equal mode selection, placeholder shell, provisional/commitment screens, combined invited rounds, reveal order, mode-specific result views, and Circle surface match the page contracts. | M7C | `Not started` | M1C implements the shared shell, equal mode selector, warm-up/direct renderer, placeholder, choice, progress, other-mode, and result-shell primitives; full route/journey reconciliation remains M7C | — | — | — |
| CT-04 | Section 10 | Raw, difficult-question, surprise-weighted, Circle, and Humanity calculations use the specified formulas and frozen base-rate rules. | M3B | `Verified` | `src/lib/scoring/core.ts`; `personal.ts`; migration `20260808060000_m3b_scoring.sql`; frozen per-run exact-set manifests select production independently at 100, then approved pilot, then visibly non-pilot local fixture | 12 golden-vector tests plus 20 pgTAP assertions cover raw/weighted/shared eligibility, difficult subtotal, tie band, Circle consensus, Humanity 20/100 and seven-point boundaries, per-dilemma source transition, immutability, and deterministic replay | Hand calculations covered clear win, tie, lopsided exclusion, unavailable AI, Circle split, insufficient Humanity sample, and exact 100-answer transition | Final cold-start pilot weighting remains correctly blocked by M0B |
| CT-05 | Section 11 | Personal, Pair, Circle, and Humanity result contents include the required evidence and exclude personality/moral inference. | M3B | `Verified` | `src/lib/scoring/observations.ts` permits only enumerated literal answer rules with exact evidence; `FactualResult` renders raw eligible accuracy, weighted total, fixture disclosure, conditional odds flags, and evidence expanders without trait/moral/compatibility claims | Observation safety tests reject personality, morality, compatibility, unsupported psychology, and missing evidence; scoring tests pin approved raw/difficult/weighted/availability states | AI-disabled desktop and 320px results show honest unavailable state; exact stored-choice observations expose **Why am I seeing this?** evidence | Pair/Circle/Humanity surface composition occurs in their owning later milestones without changing this result contract |
| CT-06 | Section 12 | Score-powered invitation hierarchy, complete-solo-to-social loop, result-ready email, evidence-honest sharing, and no simulated reward constraints remain intact. | M6B | `Not started` | — | — | — | — |
| CT-07 | Section 13 | Visibility matrix, consent, minimization, retention/deletion, and safety/reporting rules are enforced. | M7A | `Not started` | — | — | — | — |
| CT-08 | Section 14 | AI role, checkpoints, inputs, structured output, explanation, failure, global forecast, and cost controls match the contract. | M3A | `Not started` | — | — | — | — |
| CT-09 | Section 15 | Both mode manifests, the separate shared warm-up profile, editorial gate, and set invariants are represented in one validated versioned source. | M1B | `Verified` | `scripts/seed-content.ts`; `src/content/catalog.ts`; migration `20260808010000_m1b_schema.sql`; seed refuses to overwrite published/retired sets and records an administrative audit event | `pnpm db:verify` reset the database, seeded 2 draft sets/10 warm-ups/20 dilemmas, and pinned both set hashes plus ten checkpoint-A mappings | Database inspection confirmed one shared `trolley-warmups-v1` bank, isolated mode mappings, draft-only anonymous denial, and published-set-only content visibility | — |
| CT-10 | Section 16 | The shared ten-candidate warm-up bank, assignment/reuse rules, and acceptance criteria are versioned independently from mode sets. | M0A | `Verified` | `src/content/catalog.ts`; `src/content/types.ts`; bank `trolley-warmups-v1` is separate from both mode manifests and encodes two anchors, eight oblique candidates, the 1+3 assignment contract, and the excluded scheduling pair | `pnpm vitest run src/content/catalog.test.ts --reporter=verbose` and `pnpm check` passed August 8, 2026; five content tests and eight repository tests passed | PRD-to-catalog review covered all ten warm-up IDs/prompts/options plus all twenty dilemma IDs/scenarios/two-level labels; both sets remain visibly `draft` and all twenty map to `trolley-scenario-placeholder-v1` | — |
| CT-11 | Section 17 | The exact twenty dilemmas, two-level labels, mode pacing, placeholder boundary, independent pilots, and later twenty-asset release gate are approved. | M0B | `Pending content/visual validation` | PRD v1.5 supplies provisional exact content and local placeholder contract | — | — | — |
| CT-12 | Section 18 | Required stack, application boundaries, environment separation, and deployment model are implemented without speculative infrastructure. | M1A | `Verified` | `package.json`; `.env.example`; `next.config.ts`; `.github/workflows/ci.yml`; `src/lib/env/config.ts`; `src/lib/ai/provider.ts`; `src/lib/email/provider.ts`; `supabase/config.toml`; `supabase/migrations/20260808000000_m1a_foundation.sql`; `supabase/seed.sql`; `README.md` | Frozen install, `pnpm check`, `pnpm scan:deps`, `pnpm db:smoke`, live Gemini and Mailpit smoke tests, and disabled-provider smoke tests passed August 8, 2026 | Local app/API/Studio/Mailpit/SMTP verified at ports 3000/54321/54323/54324/54325; app returned 200 with CSP/security headers; `gemini-3.1-flash-lite` verified live after OpenAI reported `credit_balance_exhausted` | — |
| CT-13 | Section 19 | All required tables, draft/final boundaries, combined-round records, invitation evidence, constraints, versioning, and indexes are implemented and migrated. | M1B | `Verified` | `supabase/migrations/20260808010000_m1b_schema.sql` implements 33 identity/content/gameplay/social/scoring/operational tables, enums, lifecycle checks, canonical uniqueness, required indexes, and published-content immutability | `pnpm db:verify` applied both migrations from an empty database; 36 pgTAP assertions covered table/RLS inventory, seed invariants, constraints, indexes, canonical-run collision, lifecycle failure, and immutable published content | Schema reviewed against PRD §19 with service-mediated sensitive writes and exact direct/combined presentation records | — |
| CT-14 | Sections 20–21 | Draft and atomic-lock server interfaces, authorization intent, security-definer boundaries, RLS, and token safety are implemented and tested. | M1B | `Verified` | `src/lib/contracts/gameplay.ts` freezes strict visible-timer, provisional-draft, direct-lock, invited-draft, and atomic invited-lock envelopes; migration uses fixed-search-path security-definer relationship checks and service-only sensitive tables | Six contract tests and the 36-test pgTAP suite passed; pgTAP proves no raw-token storage column, raw invitation denial, guest mediation, owner/member/unrelated isolation, and service-role access | Representative owner, active predictor, unrelated user, anonymous guest, and service-role database paths were inspected; raw invitation email/token fields remain unavailable to application roles | — |
| CT-15 | Section 22 | Passwordless authentication, required email types, and production deliverability controls meet the contract. | M4B | `Not started` | — | — | — | — |
| CT-16 | Section 23 | Result observations come only from enumerated deterministic rules with evidence and forbidden-inference protection. | M3B | `Verified` | Versioned `personal_literal_choice:{dilemma}:{option}` rules emit at most four within-mode factual observations; each has one exact question/answer evidence record and the mandated evidence label | Three observation suites enumerate every rendered sentence path and fail forbidden inference or evidence-free copy | Completed result visibly exposes the evidence disclosure beneath each literal observation | Higher-order pair rules remain absent until pair data exists; literal fallback is the PRD-approved safe behavior |
| CT-17 | Section 24 | Event taxonomy, dashboards, viral-coefficient measurement, invitation-evidence separation, and experiment guardrails are implemented without changing product rules. | M6B | `Not started` | — | — | — | — |
| CT-18 | Sections 26–27 | Invitation state machines, provisional recovery, first-lock-wins behavior, and protected content/operational administration behave as specified. | M6B | `Not started` | — | — | — | — |
| CT-19 | Section 28 | Unit, integration, authorization, E2E, visual/content, performance, and load tests cover explicit direct locks, atomic invited rounds, honest invitation progress, and all other required behavior. | M7B | `Not started` | — | — | — | — |
| CT-20 | Sections 31–32 | Deferred features remain out of V1 and final product decisions are not contradicted by implementation. | M7C | `Not started` | — | — | — | — |

## 4. Labeled requirement ledger

**Coverage:** 178 of 178 labeled mandatory requirements assigned to exactly one owning milestone.

### M1A — Project and environment foundation

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| NFR-033 | § 25.4 Security | Content Security Policy restricts scripts, connections, frames, and image sources to required origins. | `Verified` | `next.config.ts` sets CSP, no-referrer, nosniff, frame denial, Permissions Policy, and disables the powered-by header | `pnpm check` production build passed August 8, 2026 | Local HTTP response contained the expected CSP and security headers; only self, data/blob images, and the local Supabase origin were permitted | — |
| NFR-034 | § 25.4 Security | No secret or service-role key appears in a browser bundle. | `Verified` | `scripts/check-client-secrets.mjs`; server providers import `server-only`; only the anon key is in the typed public environment | `pnpm scan:client` passed across 10 production client assets during `pnpm check` August 8, 2026 | Live provider and local service credentials remained server/local-only and were never printed | — |
| NFR-035 | § 25.4 Security | Dependency, static analysis, and secret scanning run in CI. | `Verified` | `.github/workflows/ci.yml`; `scripts/scan-secrets.mjs`; `package.json` check/audit scripts | `pnpm check` passed lint, type-check, tests, build, client scan, and tracked-file scan; `pnpm scan:deps` found no known vulnerabilities August 8, 2026 | CI definition reviewed with read-only contents permission, frozen install, checkpoint suite, and high-severity audit | — |

### M1B — Data, authorization, and content foundation

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| PR-001 | § 6 Roles and permissions | Authorization is enforced server-side and with Row Level Security; hidden browser controls are insufficient. | `Verified` | Migration `20260808010000_m1b_schema.sql` enables RLS on every public table, revokes default application privileges, grants only purpose-specific reads, and routes sensitive writes through the service boundary | `supabase/tests/m1b_schema_rls.test.sql` passed all 36 assertions after a clean reset/seed, including owner/member/unrelated/anon/service access cases | Direct database-role inspection confirmed application roles cannot select raw invitations or guest credentials and cannot directly mutate sealed/locked records | — |

### M1C — Responsive content renderer

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-004 | § 4.2 Eligibility and mode entry | Direct entry offers equal High Stakes and Social Stakes choices with the required framing/content notes and no default or preferred mode. | `Verified` | `ModeSelector` renders the two catalog manifests as equal full-card links with exact framing/content notes and no selected state | Playwright verifies exactly two equal-height keyboard-operable mode links on desktop and 320px | Desktop and 320px Chrome review showed equal visual weight and separate High/Social destinations | — |
| FR-010 | § 8.2 Global shell | Header contains Trolley wordmark and, when signed in, a compact Circles/account control. | `Verified` | `AppShell` supplies the text wordmark plus optional signed-in Circles/account primitive | Component test verifies public, signed-in, and focused shell variants | Header reviewed on landing and both mode routes; final identity remains the M0B visual gate | — |
| FR-011 | § 8.2 Global shell | During active play, navigation is minimized to prevent accidental exit. | `Verified` | `AppShell minimal` removes account/navigation links and retains only wordmark plus status | Component and Playwright route tests verify the focused shell has no Circles link | Both mode renderer routes showed the minimized shell on desktop and mobile | — |
| FR-013 | § 8.2 Global shell | A progress indicator shows `Warm-up 2 of 4` or `Question 6 of 10`, not a faux moral score. | `Verified` | `Progress` renders factual kind/current/total text and native progressbar semantics | Component test verifies `Warm-up 2 of 4`; Playwright verifies `Question 6 of 10` | Desktop/mobile review showed calm factual progress with no moral or score framing | — |
| FR-014 | § 8.2 Global shell | All core interactions work at 320 CSS pixels and on desktop widths. | `Verified` | Responsive grid/stack tokens and 44px-plus interactive choice cards in `trolley.module.css` | Playwright at 320px verifies no horizontal overflow, stable 16:9 slot, in-bounds cards, stacked decision layout, keyboard use, and axe | All twenty dilemmas reviewed at 1440px and 320px Chrome layouts | — |
| FR-045A | § 9.3 Self answers | Every initial actionable dilemma choice card renders its immutable action-first `shortLabel` and factual consequence-oriented `fullLabel`; the accessible name includes both. Compact post-choice surfaces may use the short label alone as defined in Section 8.5. | `Verified` | `ChoicePair` renders both versioned fields in one button and combines them in `aria-label` | Renderer tests cover both accessible label levels for all 40 cards; axe/browser checks pass | Desktop/mobile review confirmed neither label depends on hover, tooltip, or expansion | — |
| FR-045B | § 9.3 Self answers | The two full labels for a dilemma must be comparable in length, specificity, grammatical structure, and emotional force. They state concrete outcomes without moral adjectives, arguments, inferred motives, euphemisms, or “good person” framing. | `Verified` | Renderer consumes the exact M0A PRD-v1.5 label pairs without UI rewriting | Exact-field catalog comparison plus all-twenty renderer coverage passed | All 20 rendered pairs reviewed together at desktop/mobile sizes; M0B retains final editorial/pilot approval | — |
| FR-045C | § 9.3 Self answers | Direct play and both invited-play columns use the exact same versioned short/full label pairs. Option-order randomization moves each pair intact and preserves its semantic option code. | `Verified` | `ChoicePair` accepts only semantic option order and moves the complete immutable pair with `data-semantic-option` | Semantic-pairing test reverses B/A and proves complete labels/codes remain attached; all routes alternate order during review | Alternating rendered orders showed no option-copy separation or placeholder change | — |

### M2A — Guest entry and warm-ups

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-005 | § 4.2 Eligibility and mode entry | Mode selection binds the run to the exact current question-set version before profile reuse/assignment or AI work. | `Verified` | `start_guest_play` resolves the requested published set slug/version and stores its exact `question_set_id` before creating or reusing a profile | M2A pgTAP rejects mismatched set/bank inputs and proves canonical exact-set run reuse | Browser journey entered both named mode routes and database inspection showed separate set-bound runs | — |
| FR-006 | § 4.2 Eligibility and mode entry | A player may complete both modes through separate runs, answers, results, and Circles. | `Verified` | The canonical run uniqueness key includes player identity plus exact question set, so High Stakes and Social Stakes create separate runs while sharing only the product profile | M2A pgTAP and browser journey create two distinct set-bound runs for one guest without collision | Chrome completed warm-ups in High Stakes, then entered a separate Social Stakes run | Later milestones add answers, results, and Circles to these isolated run records |
| FR-001 | § 4.2 Eligibility | Before beginning, a visitor must confirm: **“I am 16 or older.”** | `Verified` | `AgeGate` renders the exact required checkbox and the server action requires its explicit `yes` value for a new guest | Playwright proves unchecked submission is rejected and checked submission starts play | Desktop and 320px Chrome review confirmed the gate precedes warm-ups | — |
| FR-002 | § 4.2 Eligibility | A visitor who does not confirm may not play or accept an invitation. | `Verified` | `startGuestPlayAction` creates no guest or run until a fresh visitor supplies the required attestation | Playwright verifies unchecked submission remains at the gate and creates no guest cookie | Browser network/cookie inspection showed no credential before confirmation | Invitation acceptance remains owned by M4B |
| FR-003 | § 4.2 Eligibility | The age confirmation is a self-attestation, not identity verification. | `Verified` | The gate stores only `age_confirmed_at`; it asks for no identity document, birth date, or third-party verification | M2A browser journey proves the single checkbox is the only eligibility input | Desktop/mobile gate review confirmed the self-attestation wording and absence of identity collection | — |
| FR-020 | § 9.1 Guest sessions and identity | Starting direct play creates a cryptographically random guest ID stored in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie and a matching server record. | `Verified` | `credential.ts` signs a UUID plus 256-bit nonce; only its SHA-256 hash is stored; `startGuestPlayAction` sets the protected cookie and service-created database record | Credential unit tests cover valid, tampered, wrong-key, and 30-day cases; Playwright asserts HttpOnly, Secure, SameSite=Lax attributes | Chrome cookie inspection matched the database-backed session without exposing the raw credential server-side | — |
| FR-021 | § 9.1 Guest sessions and identity | Guest progress autosaves after every submitted answer. | `Verified` | `WarmupFlow` submits each answer immediately to the idempotent `submit_guest_warmup` RPC and refreshes from canonical server state | Browser journey reloads and opens a duplicate tab after an answer; both resume at the next assignment | Chrome displayed a polite Saved acknowledgement after each submission | — |
| FR-022 | § 9.1 Guest sessions and identity | A guest can resume on the same browser for 30 days. | `Verified` | Signed cookie and matching guest record use a rolling 30-day expiry refreshed by valid play; expired credentials are rejected | Credential unit test pins 30-day lifetime; pgTAP and Playwright verify resume/refresh behavior | Browser cookie expiry was approximately 30 days and reload retained canonical progress | — |
| FR-030 | § 9.2 Warm-up assignment | A player without a completed current-bank profile receives exactly four questions selected from the bank of ten. | `Verified` | `buildWarmupAssignment` selects one anchor plus three oblique candidates and `start_guest_play` persists exactly four ordered assignments | Assignment unit tests and M2A pgTAP prove exact count/category composition | Chrome showed four sequential warm-ups before the first-dilemma boundary | — |
| FR-031 | § 9.2 Warm-up assignment | Assignment balances coverage across the population while preventing duplicate dimensions in one run where possible. | `Verified` | Assignment selects among least-used candidates with random tie-breaking, filters duplicate dimensions, and avoids configured exclusion groups | Unit tests prove least-used selection, one-per-dimension behavior, excluded-pair avoidance, and AB/BA randomization | Persisted assignments were reviewed with stable positions and distinct dimensions | — |
| FR-032 | § 9.2 Warm-up assignment | The assignment, order, copy version, and response are immutable after submission. | `Verified` | Assignment rows pin question/version/position/order; response rows pin selected option and idempotency key; database triggers reject updates/deletes | M2A pgTAP proves assignment and submitted-response mutation fail | Duplicate-tab review showed canonical server state rather than a browser-local rewrite | — |
| FR-034 | § 9.2 Warm-up assignment | A partially completed player resumes the same assigned warm-ups and question order. | `Verified` | `loadGuestPlayState` reads persisted assignments and responses, returning the first unanswered fixed position | PgTAP proves canonical run/profile reuse; Playwright reload and duplicate-tab paths resume at warm-up 2 | Chrome retained the same second prompt and option order after reload | — |
| FR-035 | § 9.2 Warm-up assignment | The warm-up bank belongs to the product and a completed profile is reused across modes while its bank version matches. | `Verified` | Profiles are keyed by guest plus independently versioned warm-up bank and linked from separate exact-set runs | PgTAP and browser journey prove one completed profile is attached to both mode runs | Social Stakes displayed the reuse disclosure and skipped repeated warm-ups | — |
| FR-036 | § 9.2 Warm-up assignment | A second-mode run discloses profile reuse, skips repeated warm-ups, and proceeds to the selected mode's first checkpoint. | `Verified` | The ready state compares profile completion with run creation and renders an explicit reuse notice before the first-dilemma boundary | Playwright completes High Stakes, starts Social Stakes, asserts reuse copy, and asserts warm-ups are absent | Desktop Chrome proceeded directly to Social Stakes first-dilemma readiness | — |
| FR-038 | § 9.2 Warm-up assignment | A new required bank version creates a new profile without mutating earlier profile responses or provenance. | `Verified` | Profile uniqueness includes `warmup_bank_id`; start RPC creates a separate current-bank profile and immutable prior rows remain linked to their original bank | M2A pgTAP creates bank v2 and proves a new profile while v1 assignments/responses remain unchanged | Database provenance review confirmed no in-place profile-bank migration path | — |

### M2B — Direct dilemma play

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-039 | § 9.3 Self answers | Provisional direct or invited selections may persist only as resumable mutable draft state; they never count or unlock a reveal/result. | `Verified` | `dilemma_presentations` stores mutable owner-only draft fields separately from `self_responses`; direct UI restores only the draft until explicit lock | M2B pgTAP proves draft updates leave canonical response count at zero; browser reload restores the provisional card | Chrome showed no reveal, score, or vote state before lock | Invited draft half remains exercised by M5A under its separate atomic contract |
| FR-040 | § 9.3 Self answers | A player may commit exactly one final self answer per dilemma version in the active mode/set. | `Verified` | Canonical unique indexes plus `lock_direct_self_answer` bind one response to the exact run/dilemma version | PgTAP locks ten exact dilemmas once and proves separate mode-bound runs | Desktop and mobile completed ten-question runs with one stored answer per screen | — |
| FR-041 | § 9.3 Self answers | A card tap is provisional; the player may switch freely before lock while first/final selection, valid first-selection timing, and change count are recorded without becoming gameplay limits. | `Verified` | `DirectDilemmaFlow` updates local selection immediately and asynchronously persists increasing draft sequences; RPC freezes first option/time and increments only semantic switches | PgTAP proves A-to-B revision, first A/final B, and change count one; Playwright revises before lock | No change limit, separate timer, or punitive copy appears | — |
| FR-042 | § 9.3 Self answers | A self answer becomes immutable only after the enabled explicit commitment action succeeds; after lock it cannot be edited. | `Verified` | Distinct `Lock it in` enables only after a saved selection and canonical timer start; response and post-lock presentation triggers reject mutation | PgTAP proves pre-lock mutability, explicit lock creation, and post-lock draft/response mutation failure | Keyboard and pointer journeys confirmed selection alone does not advance; lock does | — |
| FR-043 | § 9.3 Self answers | The answer operation uses an idempotency key so retries cannot create duplicate votes. | `Verified` | Client retains one lock idempotency key for safe retry; service RPC checks it before canonical uniqueness | PgTAP repeats the same lock and retains exactly one response; first lock wins under advisory serialization | Failure copy accurately tells the player it is safe to try again | — |
| FR-044 | § 9.3 Self answers | A self answer counts once in global aggregates regardless of how many circles the user joins. | `Verified` | Canonical response uniqueness is owned by player identity plus exact dilemma version, independent of Circle membership | PgTAP proves ten presentations yield ten canonical votes and another mode uses a distinct run | Schema review confirmed no Circle key participates in self-answer uniqueness | — |
| FR-045 | § 9.3 Self answers | Guest answers count provisionally; suspicious or duplicate runs may be excluded by an explicit `aggregate_eligible` flag without deleting the user’s result. | `Verified` | Lock inherits `play_runs.aggregate_eligible` into each guest response while retaining the response regardless of later eligibility review | PgTAP verifies canonical guest rows and immutable answer evidence; schema constraints retain the explicit boolean | Database inspection confirmed eligibility is evidence metadata, not deletion behavior | — |
| FR-046 | § 9.3A Decision timing | Each direct dilemma or combined invited round displays one non-pressuring **Thinking time** count-up beginning at `0:00`. | `Verified` | `DirectDilemmaFlow` displays one wall-clock count-up with a static accessible description and no deadline | Playwright verifies the direct timer on both modes and background elapsed progression | Desktop/mobile review showed calm monochrome count-up behavior | Combined invited-round timer remains M5A |
| FR-047 | § 9.3A Decision timing | Timing begins only when every currently required element and control for the direct dilemma or complete invited round reaches first stable actionable render. | `Verified` | Client waits two animation frames after the complete placeholder/scenario/choice/lock tree mounts, then the service stores the first render once | PgTAP proves first visible mark wins and later-tab marks cannot reset it | Timer appeared only with the complete actionable direct screen | Combined invited-round stable-render boundary remains M5A |
| FR-048 | § 9.3A Decision timing | The visible timer continues through provisional changes and stops only on explicit final lock; direct timing ends at self lock and invited timing is one combined-round duration. | `Verified` | Count-up derives from canonical server start through provisional changes; lock computes duration from server start to accepted lock and the 300ms acknowledgement freezes the display | Browser revision/background run and pgTAP valid-timing lock passed; p95 lock acknowledgement stayed within 500ms | Reloaded timer continued rather than restarting or pausing after a provisional choice | Invited combined duration remains M5A |
| FR-049 | § 9.3A Decision timing | Timer/draft state survives refresh and duplicate tabs; earliest valid start and first valid lock win, invalid timing becomes null, and timing/changes never affect scoring or inference. | `Verified` | Persisted presentation state uses advisory locks, increasing sequences, server timestamps, idempotency, and a 5-second display/server validation tolerance; invalid timing stores null without blocking lock | Thirty pgTAP assertions cover stale drafts, earliest start, retry, first lock, null timing, ten-answer completion, and cross-mode isolation; Playwright covers refresh/duplicate tab | Chrome restored selected card and elapsed wall-clock time after reload; no timing-based judgment is rendered | — |

### M2C — Recovery and AI-disabled completion

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-012 | § 8.2 Global shell | Browser Back or closing with an unsubmitted choice does not corrupt progress; submitted answers remain saved. | `Verified` | Canonical route state derives from immutable responses plus the one persisted presentation draft/timer; no browser-only answer state determines progress | M2C Playwright covers refresh at question six, home/Back, close/reopen, offline retry, and duplicate tabs; pgTAP proves stale drafts and duplicate locks do not rewrite evidence | Chrome restored question six and its provisional selection after every ordinary navigation interruption | Traceability owner corrected from M1C to M2C because persistence was excluded from M1C |
| FR-023 | § 9.1 Guest sessions and identity | A guest can see their current result without giving an email. | `Verified` | `complete_direct_run_without_ai`, `loadGuestPlayState`, and `FactualResult` return the exact ten-answer trail from the signed guest session with no identity requirement | M2C pgTAP proves exact-ten/idempotent completion and no invented prediction; Playwright asserts ten rows, reload persistence, and no email input | Desktop and 320px Chrome showed the complete mode-labeled factual result from the guest cookie alone | Traceability owner corrected from M2A to M2C because a result exists only after direct completion |

### M3A — Sealed AI predictions

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-037 | § 9.2 Warm-up assignment | AI may use the shared warm-ups and earlier answers from the active mode only; all other-mode answers, predictions, and aggregates are excluded. | `Verified` | `composePredictionInput` admits four shared warm-ups and, only at B, exact active-set answers 1–5; targets are sliced from the same set manifest | Input-isolation tests inject an other-mode response and prove it is absent; live Gemini sealed both same-mode checkpoints | Payload review confirmed no name, email, relationship, Circle, geography, aggregates, or other-mode content | — |
| AIR-001 | § 14.5 Sealing and immutability | Predictions are created server-side and never accepted from the client. | `Verified` | `ensurePredictionCheckpoint` and service-role-only `seal_ai_prediction_batch` own creation; no client action accepts prediction fields | pgTAP proves anon cannot execute sealing and service role can; client bundle secret scan passes | Browser requests contain only choice/timing mutations, never prediction output | — |
| AIR-002 | § 14.5 Sealing and immutability | Store player/run ID, dilemma version, predicted option, confidence, reason codes, model ID, prompt version, creation time, checkpoint, and a canonical payload hash. | `Verified` | `ai_predictions` plus immutable `ai_prediction_batches` persist every required field, request ID, attempt count, latency, and token totals | 25 pgTAP assertions pin five exact items per checkpoint, usage metadata, payload hash, failure code, and two-batch total | Live Gemini acceptance stored two successful batches and ten eligible predictions without printing payloads | — |
| AIR-003 | § 14.5 Sealing and immutability | Once sealed, a prediction row cannot be updated. Corrections require a new prediction version that is not used for an already-started run. | `Verified` | Update/delete triggers protect prediction and batch rows; prompt-version correction is rejected after any target presentation renders | pgTAP rejects prediction update, batch delete, and post-render prompt-v2 sealing; same-version retry reuses the batch | Database inspection confirmed no ordinary mutation path exists | — |
| AIR-004 | § 14.5 Sealing and immutability | The app server must verify the prediction timestamp precedes the server timestamp recording first render of the relevant dilemma. | `Verified` | Sealing RPC rejects a checkpoint once any target has `first_rendered_at`; route ensures A before presentation preparation and B before question six | pgTAP compares sealed timestamp to canonical first render and rejects late correction | Live two-checkpoint run sealed predictions without rendering a target first | — |
| NFR-011 | § 25.2 Reliability | Gameplay remains completable when OpenAI or email delivery is unavailable. | `Verified` | Disabled/failed providers seal five explicit ineligible outcomes and route continues; M2C result excludes them rather than fabricating a score | Disabled-provider desktop/mobile E2E completes ten choices; pgTAP verifies five failure rows and failed batch status | AI-disabled result states prediction unavailable and shows no accuracy denominator | Email-unavailable invitation behavior remains additionally exercised in M4B |

### M3B — Scoring and deterministic results

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| CR-001 | § 11.5 No personality quiz | No result screen may name or imply a player “type.” | `Verified` | Result engine emits literal stored-choice facts only; forbidden pattern rejects `type` and personality language | Forbidden-copy suite | Completed result inspected | — |
| CR-002 | § 11.5 No personality quiz | No overall moral score or compatibility percentage may be calculated. | `Verified` | Score model contains only raw correctness, PRD surprise weights, difficulty, eligibility, and contest winner fields | Tests reject morality/compatibility copy and no such calculation exists | Result inspected without moral or compatibility output | — |
| CR-003 | § 11.5 No personality quiz | All interpretive sentences must map to an enumerated, testable rule over stored answers. | `Verified` | `buildLiteralPersonalObservations` derives each sentence from a versioned dilemma/option rule ID | Tests validate IDs and evidence for every emitted observation | Result sentence matched its stored answer | — |
| CR-004 | § 11.5 No personality quiz | The interface must offer **Why am I seeing this?** with the underlying questions/answers for every observation. | `Verified` | Each observation renders a native details disclosure containing the exact title and full selected answer | Missing/wrong evidence-label assertions fail closed | Evidence disclosure inspected in result | — |

### M3C — Personal and Humanity experience

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-008 | § 4.2 Eligibility and mode entry | Every completed Personal or Pair experience prominently offers or opens the other mode according to prior completion. | `Verified` | Personal result keeps the exact other-mode action and `/results` shows independent mode completion/navigation cards | Desktop/mobile complete-solo E2E | Completed High Stakes result offered Social Stakes | Pair variant remains M5B |
| FR-009 | § 4.2 Eligibility and mode entry | Account navigation labels and separates every Personal, Pair, Circle, Humanity, AI, timing, and scoring context by mode. | `Verified` | Mode title persists in shells, result tabs, separate Humanity URLs, and results-hub cards; no combined denominator exists | Mode-isolation pgTAP and board E2E | Both board/result headers inspected | Pair/Circle tabs appear only when later unlocked |
| FR-110 | § 9.8 Result unlocks | Personal results unlock after all ten self answers. | `Verified` | Final reveal acknowledgement precedes the exact-ten completion/snapshot path | Completion/reveal pgTAP and two full browser runs | Result unavailable before tenth lock and visible after **See my results** | — |
| FR-113 | § 9.8 Result unlocks | Whole-population Humanity percentages display at 20 aggregate-eligible self answers per dilemma. | `Verified` | Exact-mode summary rows suppress below 20; earned/retired board details read summary rows only | pgTAP proves 19 suppressed and 20 visible; threshold unit vectors | One-answer board says **Not enough answers yet** | — |
| FR-114 | § 9.8 Result unlocks | Warm-up or relationship segment percentages display at 100 aggregate-eligible answers in the segment and 20 in each displayed option cell. | `Verified` | Trigger maintains exact warm-up question/option summary rows; board exposes only the player's eligible segments after both thresholds | Segment threshold vectors and pgTAP summary/suppression assertions | Partial player sees only threshold-safe segment message | Relationship segments begin when invitation labels exist |
| FR-115 | § 9.8 Result unlocks | If a threshold is not met, use **“Not enough answers yet”** and do not infer or approximate. | `Verified` | Global and segment UI use the exact phrase and expose no estimated percentage | Browser and snapshot assertions | Verified at n=1 | — |
| FR-116 | § 9.8 Result unlocks | Global and segment results remain hidden from a player until that player’s corresponding self answer is locked. The final Humanity tab shows only completed questions. | `Verified` | `answered` exact-dilemma gate controls earned detail; public active board remains non-directional; retired sets alone unlock public detail | Before-play and one-lock E2E; reveal persistence pgTAP | Board inspected before play and after first lock | — |
| FR-117 | § 9.8 Result unlocks | Every result, aggregate, base rate, forecast, accuracy figure, and timing observation belongs to one mode/set and is never combined across modes. | `Verified` | All loaders and summary keys require exact question-set/dilemma version; `/humanity` and `/results` explicitly separate modes | Cross-mode denominator pgTAP and disjoint board tests | No blended score on either hub | — |
| FR-118 | § 9.8 Result unlocks | A results hub may show two adjacent mode sections; each opens separate Personal, Pair, Circle, and Humanity views. | `Verified` | `/results` renders independent status cards with Personal/play and Humanity destinations | Build and result snapshot tests | Guest hub inspected | Pair/Circle links remain unavailable until earned |
| FR-119 | § 9.8 Result unlocks | Cross-mode behavior is limited to navigation/completion state; no consistency, contradiction, type, compatibility, or overall score is calculated. | `Verified` | Hub states this boundary and stores no cross-mode interpretation object | Forbidden-copy and mode-isolation suites | Hub inspected | — |
| FR-120 | § 12.6 Sharing constraints | Share actions may create result cards containing the player’s own chosen display name, aggregate score, and approved non-sensitive copy. | `Verified` | Guest Personal share text uses only own mode/raw score or approved score-free prompt; no hosted personal result URL is created | Score/fallback result snapshots | Native-share fallback inspected | Display name is omitted until verified identity exists |
| FR-121 | § 12.6 Sharing constraints | A public share card must never contain another person’s name, email, exact answer, or Circle membership without that person’s explicit share action. | `Verified` | Strict Humanity card payload allowlists brand/mode/title/non-directional outcome/running score/CTA; Personal guest share contains no other person | Sixty per-dilemma/outcome payload permutations pass key/privacy tests | Public cards inspected | — |
| FR-124 | § 12.6 Sharing constraints | Public Humanity Board and per-dilemma Open Graph cards may be shared freely because they contain no personal data or choice direction. Personal Pair/Circle result URLs remain authenticated and unguessable; they are not public bearer links. | `Verified` | Mode and 20 per-dilemma share routes use cached `ImageResponse` cards and native-share fallbacks; active pages omit direction; no Pair/Circle public URL exists | Production build prerenders 20 outcome pages; payload privacy and active-board browser tests | Generic card and fallback inspected | Cards refresh every five minutes locally; launch scheduling remains operational |
| FR-125 | § 9.9 Complete solo payoff | Every eligible direct round and final Personal result form a complete AI contest without identity or sharing. | `Verified` | Server-persistent reveal gives choice, sealed prediction/confidence/correctness/odds/running score; final gives raw/weighted/evidence/timing trail | Healthy/unavailable reveal snapshots plus full no-share E2E | Desktop and 320px complete flows | — |
| FR-126 | § 9.9 Complete solo payoff | Humanity access depends only on corresponding committed self answers and sample thresholds, never a share or invitation action. | `Verified` | Committed response membership and summary threshold are the only earned-detail predicates | One-lock browser test and threshold pgTAP | No email/share/invite control required | — |
| FR-127 | § 9.9 Complete solo payoff | The post-result invitation prompt uses the actual eligible raw AI score, with the specified score-free fallback below eight eligible predictions. | `Verified` | `FactualResult` derives challenge from immutable snapshot `aiCorrect/aiEligible`; `<8` uses exact fallback | Both result snapshots | AI-disabled completion shows fallback | — |
| FR-128 | § 9.9 Complete solo payoff | Invitation surfaces accurately state the recipient's mission to make the same choices, predict the subject, and beat the sealed AI score without promising a share unlock. | `Verified` | Challenge card states the full mission and explicitly says sharing does not unlock/change results | Result-content snapshot | Prompt inspected | Creation/acceptance repeats this in M4B |
| FR-129 | § 9.9 Complete solo payoff | Guest results persist in-browser; verified email adds cross-device saving, social status/results, and requested completion notification under accurate CTA framing. | `Verified` | Result retains 30-day guest statement and exact **Save my game and notify me when my friend finishes** framing after all solo content | Reload recovery E2E | Result reload and non-gating copy inspected | Actual verified claim/email begins M4A/M4B |

### M4A — Verified identity and guest claim

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-024 | § 9.1 Guest sessions and identity | Creating a Circle, sending an invitation, cross-device access, and email notifications require verified email authentication. | `Not started` | — | — | — | — |
| FR-025 | § 9.1 Guest sessions and identity | Claiming a guest run must be atomic and idempotent. A run can be claimed by only one verified account. | `Not started` | — | — | — | — |
| FR-026 | § 9.1 Guest sessions and identity | If a verified account already has answers for the same question-set and dilemma versions, claim does not overwrite them. The user keeps the earlier locked answers and the duplicate guest run is marked non-counting for aggregates. | `Not started` | — | — | — | — |
| FR-027 | § 9.1 Guest sessions and identity | V1 uses passwordless email authentication; no password creation is required. | `Not started` | — | — | — | — |
| FR-028 | § 9.1 Guest sessions and identity | Email addresses are never displayed to other players. | `Not started` | — | — | — | — |

### M4B — Invitations and token lifecycle

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-007 | § 4.2 Eligibility and mode entry | An invitation cannot switch modes; its other-mode CTA starts an independent direct run and does not alter the invitation. | `Not started` | — | — | — | — |
| FR-050 | § 9.4 Invitations | V1 supports two first-class invitation channels: `email` and `claimable_link`. The inviter chooses the channel deliberately. | `Not started` | — | — | — | — |
| FR-051 | § 9.4 Invitations | Sending the first invitation creates the inviter’s Personal Circle for this question set if absent. | `Not started` | — | — | — | — |
| FR-052 | § 9.4 Invitations | Each invitation has a random high-entropy token; only its hash is stored. | `Not started` | — | — | — | — |
| FR-053 | § 9.4 Invitations | Every token is bound to circle, subject, mode, question-set version, and channel, plus the channel-specific recipient binding. | `Not started` | — | — | — | — |
| FR-053A | § 9.4 Invitations | Before creation and again on preview/acceptance, the product states that the recipient will play the inviter's same named mode and shows its content note. | `Not started` | — | — | — | — |
| FR-053B | § 9.4 Invitations | Predicting the other mode requires a separate invitation; membership, completion, and predictions never satisfy both. | `Not started` | — | — | — | — |
| FR-054 | § 9.4 Invitations | Canonical invitation states are `created`, `claimed`, `started`, `completed`, `declined`, `revoked`, or `expired`; delivery/share evidence remains separate. | `Not started` | — | — | — | — |
| FR-055 | § 9.4 Invitations | Email invitations expire after 30 days. Claimable links expire after 7 days. An expired invitation may be replaced by a new one. | `Not started` | — | — | — | — |
| FR-056 | § 9.4 Invitations | A recipient who authenticates with a different email sees no subject answers and is asked to use the invited address or request a new invitation from the sender. | `Not started` | — | — | — | — |
| FR-057 | § 9.4 Invitations | The owner may revoke a created, claimed, or started invitation without erasing the recipient's existing self answers. | `Not started` | — | — | — | — |
| FR-058 | § 9.4 Invitations | One email reminder is allowed after 48 hours only while the invitation is created or claimed; no pre-claim link reminder exists. | `Not started` | — | — | — | — |
| FR-059 | § 9.4 Invitations | A verified user may create at most 20 new invitations across both channels per rolling 24 hours and 100 per rolling 30 days. Server-side abuse controls may impose stricter limits. | `Not started` | — | — | — | — |
| FR-060 | § 9.4 Invitations | Duplicate live email invitations to the same normalized email and Circle are blocked; the UI offers the eligible reminder instead. | `Not started` | — | — | — | — |
| FR-061 | § 9.4 Invitations | The invitation email must identify the inviter by their chosen display name, explain why the recipient was chosen, state the time commitment, and link to privacy information. | `Not started` | — | — | — | — |
| FR-062 | § 9.4 Invitations | The inviter never sees whether an email was opened or how often the page was viewed. | `Not started` | — | — | — | — |
| FR-063 | § 9.4 Invitations | An email invitation requires recipient email, a 1–40 character owner-facing label, and one relationship label: `Partner`, `Family`, `Close friend`, `Friend`, `Work`, `School`, or `Other`. | `Not started` | — | — | — | — |
| FR-064 | § 9.4 Invitations | A claimable link requires no recipient email. Its owner-facing label and relationship label are optional; after claim, the owner may complete them without changing locked pair data. The claimant’s verified display name remains the identity shown in the Pair result. | `Not started` | — | — | — | — |
| FR-065 | § 9.4 Invitations | A subject may have at most three unclaimed, live claimable links at once. Each link is single-use, individually revocable, and visibly shows its expiry. | `Not started` | — | — | — | — |
| FR-066 | § 9.4 Invitations | First successful verified acceptance wins a claimable-link race atomically. Later attempts see **“This challenge has already been claimed.”** and no subject data. | `Not started` | — | — | — | — |
| FR-067 | § 9.4 Invitations | The claimable-link creation screen states: **“Anyone with this link can claim it. Send it directly to the person you intend. It expires in 7 days and can be revoked until claimed.”** | `Not started` | — | — | — | — |
| FR-068 | § 9.4 Invitations | Claimable-link acceptance does not require owner approval. Once claimed, the owner sees the verified user’s display name and can remove them under the ordinary Circle rules. | `Not started` | — | — | — | — |
| FR-069 | § 9.4 Invitations | On supported devices, the primary post-result action for a claimable link opens the native share sheet; fallback actions are **Copy private link** and **Send by email**. | `Not started` | — | — | — | — |
| FR-091 | § 9.4 Invitations | Link copy and completed native-share actions prove only the local action; UI copy never upgrades them to delivery, receipt, acceptance, or completion. | `Not started` | — | — | — | — |
| FR-092 | § 9.4 Invitations | Email transport status uses a separate queued/sending/sent/delivered/retrying/failed/bounced/complained record and never tracks or implies opens. | `Not started` | — | — | — | — |
| FR-093 | § 9.4 Invitations | Dashboard labels are channel-aware and evidence-derived; generic **Shared** is not used for link copy or share-sheet completion alone. | `Not started` | — | — | — | — |
| FR-094 | § 9.4 Invitations | `claimed` requires verified acceptance; `started` requires the first actionable invited round; delivery/preview does neither. | `Not started` | — | — | — | — |
| FR-095 | § 9.4 Invitations | The Pair payoff and any social benefit unlock only on exact-set completion, never creation, send, copy, preview, claim, or start. | `Not started` | — | — | — | — |
| FR-096 | § 9.4 Invitations | Delivery and share-action evidence may remain for operations/analytics without changing canonical lifecycle. | `Not started` | — | — | — | — |
| FR-097 | § 9.4 Invitations | Terminal send failure, bounce, decline, revocation, and expiry render honestly with only state-valid recovery actions. | `Not started` | — | — | — | — |
| FR-070 | § 9.5 Invitation acceptance and passwordless authentication | Email links must land on an interstitial confirmation page rather than directly consuming a single-use sign-in token. | `Not started` | — | — | — | — |
| FR-071 | § 9.5 Invitation acceptance and passwordless authentication | The user explicitly taps **Accept and continue** to exchange the server-held token/OTP and establish a session. This avoids automated email-security scanners consuming the link. | `Not started` | — | — | — | — |
| FR-072 | § 9.5 Invitation acceptance and passwordless authentication | Accepting creates or signs into the account, records circle membership, and redirects to the correct play state. | `Not started` | — | — | — | — |
| FR-073 | § 9.5 Invitation acceptance and passwordless authentication | Acceptance is idempotent; reopening the link while signed in goes to the active or completed pairing. | `Not started` | — | — | — | — |
| FR-074 | § 9.5 Invitation acceptance and passwordless authentication | If a link is expired or used on another account, show a safe recovery path without exposing the invited email in full. | `Not started` | — | — | — | — |
| FR-075 | § 9.5 Invitation acceptance and passwordless authentication | A bound email recipient or verified claimant can decline without creating a public status; the inviter sees only `Declined`. An anonymous visitor to an unclaimed link cannot put it into a terminal state—the owner must revoke it. | `Not started` | — | — | — | — |
| FR-076 | § 9.5 Invitation acceptance and passwordless authentication | Before acceptance, both channels state: **“When you both finish, you and [name] will be able to see each other’s ten answers, your prediction of [name], the AI’s prediction of [name], and your agreement count.”** | `Not started` | — | — | — | — |
| FR-077 | § 9.5 Invitation acceptance and passwordless authentication | Email acceptance verifies that the authenticated email matches the invitation. Claimable-link acceptance permits any eligible verified account and binds the invitation to that account in the same transaction. | `Not started` | — | — | — | — |
| FR-078 | § 9.5 Invitation acceptance and passwordless authentication | A verified user cannot claim their own link or create a second membership in the same Circle. | `Not started` | — | — | — | — |
| FR-079 | § 9.5 Invitation acceptance and passwordless authentication | A claimable link must not reveal more safe preview data than an email invitation before acceptance; neither channel exposes subject answers before the two required round choices lock. | `Not started` | — | — | — | — |
| FR-123 | § 12.6 Sharing constraints | The product does not request address-book access. | `Not started` | — | — | — | — |
| PR-015 | § 13.2 Named circle-sharing consent | The inviter sees the same mutual-pair visibility disclosure immediately before creating either invitation type; creation records the subject’s acceptance. The recipient accepts it separately under `FR-076`. Pair visibility is therefore symmetric and disclosed to both participants, not inferred from general Circle consent. | `Not started` | — | — | — | — |
| NFR-012 | § 25.2 Reliability | A failed email does not create a second membership or duplicate invitation when retried. | `Not started` | — | — | — | — |

### M5A — Combined invited-round play

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-033 | § 9.2 Warm-up assignment | Another Circle reuses the completed warm-up profile and exact invited-set self answers. | `Not started` | Traceability owner corrected from M2A to M5A because exact invited-set self-answer reuse is exercised only by combined invited play | — | — | — |
| NFR-010 | § 25.2 Reliability | Locked direct answers and invited atomic round locks survive retries/refresh while resumable drafts remain non-counting. | `Not started` | Direct lock/draft recovery is verified by M2B–M2C; final owner corrected from M2C to M5A because the same requirement includes the not-yet-built invited atomic lock | M2B pgTAP and M2C Playwright already prove the direct half | Direct refresh/offline/duplicate-tab journey passed; invited half remains M5A | — |
| FR-100 | § 9.7 Reuse across circles | If an invited player already completed the exact question-set version, the system reuses their self answers rather than asking them to vote again. | `Not started` | — | — | — | — |
| FR-101 | § 9.7 Reuse across circles | Before reuse, show the player that their prior choices will remain locked and will be used in this comparison. | `Not started` | — | — | — | — |
| FR-102 | § 9.7 Reuse across circles | The player must still make fresh friend predictions about the new subject. | `Not started` | — | — | — | — |
| FR-103 | § 9.7 Reuse across circles | A material semantic or post-publication visual version change requires a new self answer; V1 never mixes versions. Pre-publication placeholder replacement follows the approved art manifest rule. | `Not started` | — | — | — | — |
| FR-104 | § 9.7A Combined invited rounds | Each invited dilemma is one scenario with `YOU` and `[NAME]` sections plus one shared **Thinking time** counter; it remains ten rounds, not twenty questions. | `Not started` | — | — | — | — |
| FR-105 | § 9.7A Combined invited rounds | The player may answer either section first and revise either provisional selection freely; **Lock both choices** requires both selections. | `Not started` | — | — | — | — |
| FR-106 | § 9.7A Combined invited rounds | One atomic lock commits a first-time invitee's canonical self answer, friend prediction, optional confidence, and combined duration with no partial reveal. | `Not started` | — | — | — | — |
| FR-107 | § 9.7A Combined invited rounds | A reused self answer is visible/read-only; **Lock prediction** atomically commits the fresh prediction, optional confidence, and combined duration. | `Not started` | — | — | — | — |
| FR-108 | § 9.7A Combined invited rounds | Optional **Sure / Not sure** appears after a provisional prediction, never blocks lock, and commits with the prediction. | `Not started` | — | — | — | — |
| FR-109 | § 9.7A Combined invited rounds | Subject/AI evidence remains hidden until the first valid combined atomic lock wins across retries/tabs. | `Not started` | — | — | — | — |
| AIR-005 | § 14.5 Sealing and immutability | A friend comparison always uses the subject’s original eligible sealed prediction. | `Not started` | — | — | — | — |

### M5B — Mutual Pair result and recursive loop

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-085 | § 9.6 Circle rules | One completed member unlocks that member’s named Pair result with the subject. | `Not started` | — | — | — | — |
| FR-111 | § 9.8 Result unlocks | Pair results unlock only after all ten friend predictions for that pair. | `Not started` | — | — | — | — |
| PR-010 | § 13.2 Named circle-sharing consent | Pair participants see progressive subject reveal after each combined invited round lock and symmetric named Pair evidence after completion, as disclosed before acceptance. | `Not started` | — | — | — | — |
| PR-016 | § 13.2 Named circle-sharing consent | Either person may stop before Pair completion. After mutual answers have been revealed they cannot be made unseen; leaving/removal ends future application access and aggregate use according to the deletion rules but the disclosure must not promise retroactive secrecy. | `Not started` | — | — | — | — |

### M6A — Circle depth and consent

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-080 | § 9.6 Circle rules | Each verified user has at most one Personal Circle per question set and is its immutable subject. | `Not started` | — | — | — | — |
| FR-081 | § 9.6 Circle rules | Only the owner can send invitations into their Personal Circle in V1. | `Not started` | — | — | — | — |
| FR-082 | § 9.6 Circle rules | A user may be a member of any number of other circles. | `Not started` | — | — | — | — |
| FR-083 | § 9.6 Circle rules | Circle membership is never transitive and circles never merge automatically. | `Not started` | — | — | — | — |
| FR-084 | § 9.6 Circle rules | Joining Lance’s Circle does not reveal the identities, emails, named answers, or pair results of other members by default. | `Not started` | — | — | — | — |
| FR-086 | § 9.6 Circle rules | Three completed predictors unlock circle-level aggregates. The subject is not counted as a predictor. | `Not started` | — | — | — | — |
| FR-087 | § 9.6 Circle rules | Five completed predictors unlock question-level human consensus observations; only statistically/factually true observations may render. | `Not started` | — | — | — | — |
| FR-088 | § 9.6 Circle rules | A member can leave. Their friend predictions stop appearing in future Circle aggregates, but their own self answers remain in de-identified Humanity totals unless they delete their account. | `Not started` | — | — | — | — |
| FR-089 | § 9.6 Circle rules | An owner can remove a member with the same result as leaving. | `Not started` | — | — | — | — |
| FR-090 | § 9.6 Circle rules | There is no hard visible Circle-size limit. Rate limits and anti-abuse controls apply to invitations. | `Not started` | — | — | — | — |
| FR-112 | § 9.8 Result unlocks | Circle aggregates unlock at three completed predictors and display `n` prominently. | `Not started` | — | — | — | — |
| PR-011 | § 13.2 Named circle-sharing consent | Circle-wide named answers are off by default. | `Not started` | — | — | — | — |
| PR-012 | § 13.2 Named circle-sharing consent | A member may explicitly opt in to **“Let members of this Circle see my name beside my predictions.”** Consent is per Circle, revocable, and not bundled with acceptance. | `Not started` | — | — | — | — |
| PR-013 | § 13.2 Named circle-sharing consent | Revocation removes named display prospectively; aggregate inclusion remains unless the member leaves or deletes data. | `Not started` | — | — | — | — |
| PR-014 | § 13.2 Named circle-sharing consent | Consent records include version, timestamp, and scope. | `Not started` | — | — | — | — |

### M6B — Notifications, sharing, measurement, and administration

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-122 | § 12.6 Sharing constraints | Email and single-use claimable links are both first-class V1 invitation paths. Prefer native Web Share immediately after the Pair result; fall back to copying the claimable link or creating an email invitation. | `Not started` | — | — | — | — |

### M7A — Safety, security, and data rights

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| NFR-030 | § 25.4 Security | Follow OWASP guidance for authentication, authorization, injection, CSRF, XSS, SSRF, secrets, and rate limiting. | `Not started` | — | — | — | — |
| NFR-031 | § 25.4 Security | Mutations use CSRF-resistant same-site sessions and origin checks where applicable. | `Not started` | — | — | — | — |
| NFR-032 | § 25.4 Security | All user-visible text fields are length-limited, normalized, escaped, and never rendered as HTML. | `Not started` | — | — | — | — |
| NFR-036 | § 25.4 Security | Rate limits cover guest creation, auth requests, invite preview/acceptance, email sends, answer submission, and AI checkpoint creation. | `Not started` | — | — | — | — |
| NFR-037 | § 25.4 Security | Production admin/service operations require protected server routes and are never exposed through client-supplied roles. | `Not started` | — | — | — | — |
| NFR-038 | § 25.4 Security | Claimable-link tokens are excluded from analytics payloads, outbound referrers, error messages, and Open Graph image URLs. Link preview crawlers may read only the safe preview metadata in Section 12.4; previews never consume, claim, or authenticate the invitation and never echo the token into metadata or asset URLs. | `Not started` | — | — | — | — |
| NFR-040 | § 25.5 Privacy and compliance readiness | Publish plain-language Terms and Privacy pages before collecting production emails. | `Not started` | — | — | — | — |
| NFR-041 | § 25.5 Privacy and compliance readiness | Provide data export and deletion request paths. | `Not started` | — | — | — | — |
| NFR-042 | § 25.5 Privacy and compliance readiness | Document subprocessors and data regions before launch. | `Not started` | — | — | — | — |
| NFR-043 | § 25.5 Privacy and compliance readiness | Do not market the product to under-16 users or knowingly retain their data. | `Not started` | — | — | — | — |
| NFR-044 | § 25.5 Privacy and compliance readiness | Complete a jurisdiction-appropriate privacy/legal review before public marketing; this PRD is product design, not legal advice. | `Not started` | — | — | — | — |

### M7B — Reliability, accessibility, and operations

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| NFR-001 | § 25.1 Performance | Landing page Largest Contentful Paint target: ≤2.5 seconds at the 75th percentile on representative mobile traffic. | `Not started` | — | — | — | — |
| NFR-002 | § 25.1 Performance | Interaction to Next Paint target: ≤200 ms at the 75th percentile for local UI transitions. | `Not started` | — | — | — | — |
| NFR-003 | § 25.1 Performance | Direct or combined-round lock acknowledgement is p95 ≤500 ms; asynchronous draft persistence never delays local selection feedback. | `Not started` | — | — | — | — |
| NFR-004 | § 25.1 Performance | The scenario-header region causes no layout shift; placeholders require no image download, and later approved images are responsive, compressed, and lazy-loaded. | `Not started` | — | — | — | — |
| NFR-005 | § 25.1 Performance | Initial JavaScript should exclude result visualizations, Circle management, and other code not needed for landing/first interaction. | `Not started` | — | — | — | — |
| NFR-006 | § 25.1 Performance | Aggregate queries use summary tables/views and do not scan raw response rows per page view. | `Verified` | Insert-time exact-dilemma refresh maintains `aggregate_dilemma_results`; board loaders query only global/segment summary rows and sealed forecasts | SQL assertions inspect refreshed summaries; source test pins query boundary | Board response inspected | Local synchronous refresh is bounded; M7B load gate remains |
| NFR-007 | § 25.1 Performance | `/humanity` is statically rendered or safely cached from the public summary view; aggregate refresh regenerates cards asynchronously and never blocks answer writes. | `Verified` | `/humanity` index is static; 20 dilemma pages are SSG/ISR at 300 seconds; OG routes are cached at 300 seconds; personalized board is summary-backed | `next build` route table proves static/SSG/cached surfaces; direct locks remain successful | Public board and card paths inspected | Async production job orchestration remains M6B/M7B; local bounded trigger is authoritative |
| NFR-013 | § 25.2 Reliability | Provider webhooks and all public mutations are idempotent. | `Not started` | — | — | — | — |
| NFR-014 | § 25.2 Reliability | Target production availability is 99.9% excluding planned maintenance and third-party outages. | `Not started` | — | — | — | — |
| NFR-015 | § 25.2 Reliability | Daily encrypted database backups and tested point-in-time recovery are enabled before public launch. | `Not started` | — | — | — | — |
| NFR-020 | § 25.3 Accessibility | Meet WCAG 2.2 AA for all core play, authentication, invitation, and result flows. | `Not started` | — | — | — | — |
| NFR-021 | § 25.3 Accessibility | Full keyboard operation with logical focus order and visible focus states. | `Not started` | — | — | — | — |
| NFR-022 | § 25.3 Accessibility | Choice and prediction states are never communicated by color alone. | `Not started` | — | — | — | — |
| NFR-023 | § 25.3 Accessibility | Development placeholders are hidden from assistive technology; approved images later use authored alt text and decorative treatments remain hidden. | `Not started` | — | — | — | — |
| NFR-024 | § 25.3 Accessibility | A screen reader announces progress, provisional selection, successful lock, and reveal without per-second timer announcements or whole-page repetition. | `Not started` | — | — | — | — |
| NFR-025 | § 25.3 Accessibility | Respect `prefers-reduced-motion`; reveal suspense uses sequencing, not required motion. | `Not started` | — | — | — | — |
| NFR-026 | § 25.3 Accessibility | Minimum 44 × 44 CSS pixel targets, readable type at 200% zoom, and no horizontal scrolling at 320 CSS pixels. | `Not started` | — | — | — | — |
| NFR-027 | § 25.3 Accessibility | One calm visible count-up per direct or combined invited round continues through provisional changes, stops only on explicit lock, and never creates urgency, repeated announcements, blocking, or penalty. | `Not started` | — | — | — | — |

## 5. Release-blocking gate ledger

These are the 32 checks in PRD Section 28.7. A gate is `Verified` only when its underlying requirement rows are verified and the complete release-shaped behavior has direct evidence.

| Gate | Release condition | Owner | Status | Evidence | Deviation |
|---|---|---|---|---|---|
| RG-01 | A new visitor can finish without email or sharing and see the complete Personal AI contest, decision trail, observations, and eligible Humanity result. | M3C | `Not started` | — | — |
| RG-02 | Direct entry gives both modes equal weight; each completes and the other-mode action behaves correctly. | M3C | `Verified` | Equal home cards, complete High/Social browser journeys, other-mode result CTA, and separate results hub | — |
| RG-03 | A verified completer can send email or one of at most three live single-use claimable links. | M4B | `Not started` | — | — |
| RG-04 | The recipient authenticates safely and sees no answers before locking predictions. | M4B | `Not started` | — | — |
| RG-05 | Every invitation discloses and inherits one mode; switching requires an independent direct run or separate invitation. | M4B | `Not started` | — | — |
| RG-06 | Email acceptance is address-bound and claimable-link acceptance atomically binds the first eligible verified account. | M4B | `Not started` | — | — |
| RG-07 | The recipient completes the exact inherited set as ten combined two-section rounds with one timer/atomic lock, progressive reveals, and optional pre-lock confidence. | M5A | `Not started` | — | — |
| RG-08 | Every initial choice card shows the exact short and balanced full labels; compact surfaces retain evidence access. | M1C | `Verified` | `ChoicePair`, exact-content validation, renderer component tests, and desktop/320px browser review prove all 40 initial cards show intact short/full pairs with combined accessible names | — |
| RG-09 | Local dilemmas use the stable placeholder contract; public release uses twenty approved neutral setup-only images. | M0B | `Pending content/visual validation` | Local placeholder contract specified in PRD v1.5; final assets pending | — |
| RG-10 | Direct and combined invited count-up timers continue through provisional changes, stop on explicit lock, persist with drafts, and remain non-scoring. | M5A | `Not started` | — | — |
| RG-11 | Pair participants consent to and receive identical mutual results; unrelated users are denied. | M5B | `Not started` | — | — |
| RG-12 | Friend/Circle-versus-AI winner language uses frozen surprise-weighted scores with exact-set base rates. | M3B | `Verified` | Generic shared-eligibility scorer, Circle majority model, immutable exact-set manifest, six-decimal weights, and 0.05 tie band define the only winner path | Golden vectors and database frozen replay | — |
| RG-13 | AI confidence and factual odds/crowd states never imply the AI read a person. | M3B | `Verified` | Result labels **played the odds** only on majority prediction and **went against the crowd—and got you right** only on minority correctness; confidence disclaimer rejects probability/psychological framing | Four factual-label conditions and forbidden-copy tests | — |
| RG-14 | Reused same-set self answers do not create duplicate Humanity votes and other-mode answers are never substituted. | M5A | `Not started` | — | — |
| RG-15 | Three completed predictors unlock only mode-specific aggregate Circle data. | M6A | `Not started` | — | — |
| RG-16 | Named Circle-wide answers remain off until explicit per-Circle consent. | M6A | `Not started` | — | — |
| RG-17 | AI predictions for every eligible round are proven sealed before render. | M3A | `Verified` | Two exact five-item checkpoint batches, timestamp guard, immutable rows, pgTAP proof, and live Gemini acceptance | — |
| RG-18 | Each mode's global AI forecasts are independently sealed without its pilot distribution before production review. | M3A | `Verified` | Separate exact-mode forecast payloads exclude pilot/base-rate fields; 20 immutable forecast rows sealed in live Gemini acceptance | — |
| RG-19 | Model failure does not block the game or falsify the score. | M3A | `Verified` | Disabled-provider E2E completes both mode paths with explicit unavailable outcomes and no invented score | — |
| RG-20 | Each mode independently passes its 100+ response pilot and freezes its own base rates. | M0B | `Pending content/visual validation` | — | — |
| RG-21 | Both exact ordered ten-question sets pass content review and all twenty final images pass the later visual gate. | M0B | `Pending content/visual validation` | Provisional exact sets in PRD v1.5; pilots and final art pending | — |
| RG-22 | One current-bank warm-up profile is reused across modes while all dilemma inputs/results remain isolated. | M3A | `Verified` | M2A profile reuse plus M3A active-set input construction and disjoint forecast/runtime tests prove the shared-profile/mode-isolation boundary | — |
| RG-23 | Result text comes only from approved deterministic rules. | M3B | `Verified` | Versioned literal-choice rules and fixed factual scoring labels are the only result interpretation paths; no result-time LLM call exists | Deterministic replay, rule/evidence, and forbidden-copy tests | — |
| RG-24 | Global and segment results respect exact-mode minimum sample sizes. | M3C | `Verified` | Global 20, forecast scoring 100, and segment 100 plus 20-per-cell gates are exact and mode-bound | — |
| RG-25 | Each Humanity board/share card exposes only non-directional published-set outcomes until retirement. | M3C | `Verified` | Active public board/card payload exposes only title/scenario/n/outcome/running score; retired status alone permits public directions | — |
| RG-26 | One-reminder and invitation limits work under concurrency. | M4B | `Not started` | — | — |
| RG-27 | Age confirmation, privacy, terms, export, deletion, and abuse paths exist. | M7A | `Not started` | — | — |
| RG-28 | RLS/authorization tests pass with no cross-circle or cross-mode leaks. | M7A | `Not started` | — | — |
| RG-29 | Core E2E, accessibility, browser, load, backup, and recovery checks pass. | M7B | `Not started` | — | — |
| RG-30 | Production domain, sending domain, SPF, DKIM, DMARC, monitoring, alerts, and rollback are verified. | M7B | `Not started` | — | — |
| RG-31 | The Personal result uses the actual eligible AI score for the invitation challenge, with the specified score-free fallback. | M3C | `Verified` | Immutable personal snapshot drives both score-powered and `<8` eligible fallback copy | — |
| RG-32 | Invitation progress keeps delivery/share evidence distinct from claim/start/completion and never presents a simulated share reward. | M4B | `Not started` | — | — |

## 6. Coverage and reconciliation checks

- Labeled mandatory requirements discovered in PRD Version 1.5: **178**.
- Labeled requirements assigned to an owning milestone: **178**.
- Mandatory non-ID contract rows: **20**.
- Release-blocking gates: **32**.
- Duplicate labeled requirement owners: **0 by construction**.
- Unowned labeled requirements: **0**.
- Local placeholder behavior is buildable now; real pilot/base-rate and final-art release items remain explicitly pending.

Before every milestone handoff, run a ledger check that fails if any current PRD requirement ID or Section 28.7 gate is missing, duplicated, or assigned no owner. Re-run the extraction whenever the PRD version changes.

## 7. Approved deviations and decisions

| Decision ID | Date | PRD version | Affected rows | Approved by | Decision and rationale |
|---|---|---|---|---|---|
| — | — | — | — | — | No deviations recorded |

## 8. Release sign-off

| Sign-off | Owner | Status | Evidence/date |
|---|---|---|---|
| Product contract reconciled | Product owner | `Not started` | — |
| Both content pilots and launch sets approved | Product/content owner | `Pending content/visual validation` | — |
| Final visual production approved | Product/design owner | `Pending content/visual validation` | — |
| Security and privacy review complete | Assigned reviewer | `Not started` | — |
| Reliability/accessibility/operations complete | Engineering owner | `Not started` | — |
| Production release authorized | Product owner | `Not started` | — |

A release decision is valid only when every mandatory requirement, contract row, and release gate is `Verified` or has an explicit PRD-backed `N/A — approved` disposition.
