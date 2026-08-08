# Trolley V1 Build Plan

**Status:** Execution-ready planning artifact  
**Version:** 1.0  
**Date:** August 7, 2026  
**Product owner:** Lance Jones  
**Product authority:** [Trolley V1 PRD, Version 1.3](trolley-v1-prd.md)  
**Companion tracker:** [Trolley V1 Build Ledger](trolley-v1-build-ledger.md)

---

## 1. Purpose and authority

This plan converts the full Trolley V1 PRD into bounded, dependency-ordered implementation milestones. It is an execution map, not a replacement for the PRD.

If this plan and the PRD differ, the PRD wins. Any product change must be approved and entered in the PRD before this plan or the ledger is changed to match it. An implementation agent must read the complete PRD during orientation and then work only on the currently authorized milestone.

The build ledger is the audit trail. A milestone is not complete because its code exists; it is complete only when its exit condition is demonstrated and the owned requirements have current evidence in the ledger.

## 2. Visual-decision boundary

Fine-grained art direction is deliberately not decided in this document. A future `trolley-v1-visual-production-bible.md` will own the selected design language, prompt architecture, typography, color, motion, asset specifications, responsive crops, and final visual QA.

This plan does preserve the product contracts that engineering must not violate:

- One pre-generated, shared, setup-only header image per dilemma.
- No runtime image generation.
- Images depict the unresolved setup, not either option.
- Images cannot split, map, preview, or advocate for the two choices.
- Option-order randomization never changes the image.
- Every image has reviewed alternative text and responsive behavior.
- A material visual-semantic change creates a new dilemma version.

Until the visual bible is approved, work may establish asset slots, interfaces, fixtures, responsive constraints, accessibility hooks, and temporary neutral placeholders. It may not invent or freeze the final style. Final asset production and visual approval are an explicit gate in Milestone M0B.

## 3. Operating rules

1. **One milestone at a time.** Completing a milestone does not authorize the next one.
2. **Build vertical slices.** Each milestone ends in a coherent behavior that can be run and inspected.
3. **Use real launch contracts.** Content, schema, scoring, permissions, and states come from versioned sources—not duplicated UI literals.
4. **Test boundaries as they appear.** Authorization, idempotency, recovery, and provider failure tests are built with the feature they protect.
5. **No silent product judgment.** Ambiguity, contradiction, unsafe behavior, or material scope change is recorded and escalated.
6. **Evidence before status.** `Implemented` means code exists; `Verified` requires the milestone's automated and manual evidence.
7. **Stop at the exit.** The agent updates the ledger and hands off before beginning later work.

## 4. Milestone map

| Milestone | User-visible outcome | Depends on | Exit summary |
|---|---|---|---|
| M0A — Content pilot and freeze | The ten dilemmas and warm-up bank are proven buildable | None | Phase 0 gates pass and pilot manifests are frozen |
| M0B — Visual production gate | The approved question experience has ten usable setup-only assets | M0A | Visual bible, responsive screen, and all ten assets pass review |
| M1A — Project and environment foundation | The product has reproducible local, preview, and production-shaped environments | M0A | App, database, CI, configuration, and deployment skeleton run safely |
| M1B — Data, authorization, and content foundation | Versioned content and protected records have a stable source of truth | M1A | Migrations, seed, indexes, RLS skeleton, and content validation pass |
| M1C — Responsive content renderer | Every exact warm-up and dilemma renders accessibly from versioned content | M1B; M0B for final imagery | All content renders at target sizes without embedding product state |
| M2A — Guest entry and warm-ups | A 16+ visitor can begin anonymously and finish four stable warm-ups | M1C | Signed guest, age gate, assignment, autosave, and resume work |
| M2B — Direct dilemma play | A guest can make ten immutable timed choices | M2A | Choice hierarchy, timers, locking, idempotency, and progress work |
| M2C — Recovery and AI-disabled completion | The direct game survives interruption and completes without AI | M2B | Refresh, duplicate-tab, failure, and no-email completion journeys pass |
| M3A — Sealed AI predictions | Every eligible AI forecast is demonstrably made before the choice appears | M2C | Two checkpoints, hashes, immutability, cost controls, and failure path pass |
| M3B — Scoring and deterministic results | Every outcome is reproducible from frozen evidence | M3A; M0A | Base rates, scoring, thresholds, and approved rule engine pass |
| M3C — Personal and Humanity experience | A player receives factual personal results and safe public context | M3B | Personal result, Humanity Board, public sharing rules, and guest result pass |
| M4A — Verified identity and guest claim | A guest can safely keep a run using passwordless email | M3C | Auth, claim, collision, cross-device, export identity, and privacy pass |
| M4B — Invitations and token lifecycle | A verified player can invite one specific person safely | M4A | Email and claimable-link creation, delivery, limits, races, and recovery pass |
| M5A — Invited two-column play | An invited player answers for self and predicts the subject without spoilers | M4B | Acceptance, reuse, two timers, confidence, and progressive reveals pass |
| M5B — Mutual Pair result and recursive loop | Both people receive the same authorized contest result; the invitee can invite next | M5A | Pair scoring, mutual visibility, relational rules, and recursive invite pass |
| M6A — Circle depth and consent | Three and five predictors deepen a subject's private Circle safely | M5B | Aggregate unlocks, roster states, consent, leave/remove, and privacy pass |
| M6B — Notifications, sharing, and measurement | Genuine new results create safe return and sharing loops that can be measured | M6A | Consolidated email, functional share paths, analytics, and admin controls pass |
| M7A — Safety, security, and data rights | Abuse paths and personal-data controls are production-ready | M6B | Security, terms/privacy, export/deletion, retention, and abuse tests pass |
| M7B — Reliability, accessibility, and operations | The complete game meets its non-functional contract | M7A | Browser, accessibility, performance, load, backup, monitoring, and rollback pass |
| M7C — Release reconciliation | Every mandatory contract has evidence | M7B | Entire ledger and all 27 release gates are verified |

## 5. Dependency path

The critical path is:

`M0A → M1A → M1B → M1C → M2A → M2B → M2C → M3A → M3B → M3C → M4A → M4B → M5A → M5B → M6A → M6B → M7A → M7B → M7C`

`M0B` begins only after `M0A` and must finish before final imagery is accepted in `M1C`. Engineering may use neutral placeholders while `M0B` is pending, but the release cannot pass without the approved image set.

## 6. Milestone briefs

### M0A — Content pilot and launch-content freeze

**Goal:** Prove that the exact text-only launch set is clear, consequential, socially compelling, sufficiently varied, and resistant to an always-majority strategy before software or final-image production begins.

**PRD authority:** Sections 15–17, 28.5, 28.7, 29 Phase 0; Release Gates RG-18 and RG-19.

**Required work:**

- Run the exact ten dilemmas and ten-candidate warm-up bank as a neutral plain form with at least 100 eligible respondents.
- Preserve response-level pilot data, content IDs, semantic versions, order, and consent basis.
- Evaluate comprehension, option distributions, Newlywed curiosity, warm-up usefulness, pairwise correlations, named redundancy, and safety feedback.
- Run the always-majority surprise-weighted simulation.
- Revise and re-version failures, then rerun affected content.
- Freeze the approved content manifest, pilot dataset/version, pilot base rates, and editorial approval record.
- Seal the independent global AI launch forecast without using pilot distributions.

**Explicit exclusions:** Application scaffold, production schema, final image generation, and product UI.

**Automated evidence:** Dataset validation; respondent count; split-gate report; majority-strategy simulation; correlation report; immutable manifest hashes.

**Manual evidence:** Editorial review record covering comprehension, framing symmetry, redundancy, safety, and curiosity.

**Exit:** At least 100 eligible respondents; at least six dilemmas between 40/60 and 60/40; none beyond 75/25; always-majority weighted simulation below `0.35` per dilemma; correlation/redundancy review complete; approved versioned pilot base rates frozen.

### M0B — Visual production gate

**Goal:** Supply an approved visual contract and ten setup-only images without changing the already validated choice semantics.

**PRD authority:** Sections 8.5, 15, 17.1, 17.3, 28.5; FR-103; NFR-004, NFR-023; Release Gates RG-07 and RG-19.

**Required work:**

- Approve the visual production bible separately from this build plan.
- Validate the final responsive question-screen hierarchy with one neutral image slot and two balanced choice cards.
- Produce and review golden examples before producing the full set.
- Deliver ten versioned source assets plus required responsive outputs and alternative text.
- Test that imagery does not materially shift choice distribution or comprehension relative to the text-only pilot.
- Record visual-semantic versions and content-to-asset mapping.

**Explicit exclusions:** Marketing/landing-page art and runtime image generation.

**Automated evidence:** Asset manifest validation; file/dimension/format checks; missing-alt checks; responsive layout-shift test.

**Manual evidence:** Art-direction approval; setup-only review; option-bias review; mobile and desktop crop review; content safety review.

**Exit:** The visual bible, responsive question screen, and all ten setup-only assets pass the PRD review gates. Until then, ledger items owned by M0B remain `Pending visual production`.

### M1A — Project and environment foundation

**Goal:** Establish the smallest production-shaped Next.js, TypeScript, Supabase, Vercel, OpenAI, and transactional-email foundation required by the PRD.

**PRD authority:** Sections 18, 22.3, 25.4; NFR-033 through NFR-035.

**Required work:**

- Create application structure, package scripts, formatting, type-checking, test runners, and CI.
- Define local, preview, and production environment separation.
- Add typed environment validation with no secrets in source or client bundles.
- Establish migration, seed, and deployment paths with rollback conventions.
- Add dependency, static-analysis, and secret scanning.
- Add provider adapters so AI and email failures can be simulated without live calls.

**Explicit exclusions:** Product journeys, final schemas, live provider credentials, and production deployment.

**Automated evidence:** Clean install; lint; type-check; unit-test harness; build; migration smoke test; secret scan.

**Manual evidence:** Local setup from a clean checkout and preview-environment smoke test.

**Exit:** A new agent can start the stack from documented commands, produce a preview build, and run CI without hidden local state.

### M1B — Data, authorization, and content foundation

**Goal:** Make the PRD's versioned content and protected gameplay/social records structurally enforceable.

**PRD authority:** Sections 15, 18.2, 19–21, 27; NFR-013, NFR-015, NFR-030 through NFR-038.

**Required work:**

- Implement migrations for identity, content, gameplay, social, operational, scoring-manifest, consent, and deletion/export records required by V1.
- Add required uniqueness constraints, foreign keys, check constraints, indexes, and idempotency fields.
- Build a validated, typed, versioned content seed from the frozen M0A manifest.
- Implement least-privilege RLS policies and narrowly scoped server-side functions.
- Ensure raw tokens are never stored and cannot enter analytics, referrers, errors, or share metadata.
- Add safe content administration commands with audit records; no general CMS is required.

**Explicit exclusions:** User-facing flows and generic future group infrastructure.

**Automated evidence:** Migration up/down or rollback test; seed validation; schema contract tests; RLS matrix skeleton; index/constraint tests; token-leak tests.

**Manual evidence:** Database inspection using representative guest, verified user, unrelated user, and service roles.

**Exit:** The versioned launch content loads from one source; protected tables deny unauthorized access; schema invariants fail closed.

### M1C — Responsive content renderer

**Goal:** Render the exact launch experience accessibly from versioned content without yet implying completed gameplay behavior.

**PRD authority:** Sections 8, 15–17; FR-010 through FR-014, FR-045A through FR-045C; NFR-004, NFR-005, NFR-020 through NFR-027.

**Required work:**

- Build the global shell, progress treatment, warm-up renderer, dilemma header slot, scenario copy, two-level choice cards, compact labels, and result-shell primitives.
- Preserve each option's short/full labels and semantic code under order randomization.
- Implement responsive behavior down to 320 CSS pixels, keyboard/focus behavior, accessible names, reduced motion, and no-color-only states.
- Load final M0B assets when approved; otherwise use clearly non-final neutral fixtures.

**Explicit exclusions:** Persisted gameplay, scoring, authentication, invitations, and final marketing/landing-page work.

**Automated evidence:** Component tests; content fixture coverage; keyboard tests; accessibility scan; 320-pixel layout test; semantic option-pairing test.

**Manual evidence:** All four warm-up slots and ten dilemmas reviewed on target desktop/mobile layouts with browser zoom.

**Exit:** Every exact content item renders from the versioned source with correct hierarchy, accessible naming, and stable responsive layout.

### M2A — Guest entry and warm-ups

**Goal:** Let an eligible visitor begin without email and complete a stable four-question prediction profile.

**PRD authority:** Sections 4.2, 7.1, 8.3–8.4, 9.1–9.2, 16, 26.1; FR-001 through FR-003, FR-020 through FR-024, FR-030 through FR-034.

**Required work:**

- Implement the 16+ self-attestation gate and under-age rejection.
- Create the cryptographically random signed guest identity and server record.
- Assign exactly four warm-ups using the balance rules and persist assignment/order/version.
- Lock submitted warm-up responses, autosave after each answer, and resume the same run for 30 days.
- Keep result access available without email while gating verified-only actions.

**Explicit exclusions:** Dilemma answers, AI calls, account creation, and invitations.

**Automated evidence:** Age-gate tests; cookie/security attributes; assignment invariants; autosave/resume; 30-day expiry; verified-action gate.

**Manual evidence:** New eligible, under-age, refresh, same-browser resume, and expired-guest journeys.

**Exit:** An eligible guest starts anonymously, receives the correct immutable warm-up assignment, resumes without drift, and reaches the first dilemma.

### M2B — Direct dilemma play

**Goal:** Let a guest complete ten trustworthy, timed, immutable binary choices.

**PRD authority:** Sections 8.5, 9.3–9.3A, 26.1; FR-040 through FR-049; NFR-003, NFR-010, NFR-013, NFR-027.

**Required work:**

- Submit one canonical self answer per dilemma version with an idempotency key.
- Store initial choice, final choice, change flag, presentation start, `response_ms`, `finalized_ms`, and validation state.
- Permit at most one change during the five-second window and prevent editing after lock.
- Start the count-up timer only at stable actionable render; stop it at first valid selection; never create urgency or affect scoring.
- Make earliest valid timer start and first valid lock win across retries and tabs.
- Keep option-label pairs intact during randomization and count each canonical answer once.

**Explicit exclusions:** AI scoring, invited prediction timers, and final result claims.

**Automated evidence:** Idempotency and concurrency tests; timer boundary tests; one-change tests; canonical-vote uniqueness; submission latency check.

**Manual evidence:** Ten-question desktop/mobile runs including change/no-change, background tab, slow image, retry, and keyboard-only choice.

**Exit:** Ten choices lock exactly once with valid evidence; timing survives ordinary navigation and never blocks a valid answer.

### M2C — Recovery and AI-disabled completion

**Goal:** Make direct play reliable through interruption and useful when AI is unavailable.

**PRD authority:** Sections 7.1, 11.1, 14.7, 26.1, 26.4; FR-021 through FR-023; NFR-010 through NFR-013.

**Required work:**

- Recover progress and the earliest valid active timer after refresh, navigation, or duplicate-tab use.
- Resolve stale client writes and duplicate submissions without changing locked evidence.
- Complete the run when the AI adapter is disabled or fails.
- Provide the factual decision trail and a clear AI-unavailable state without inventing an accuracy score.
- Preserve pending verified-only actions for later authentication.

**Explicit exclusions:** Live AI integration and social results.

**Automated evidence:** Refresh/duplicate-tab/retry tests; stale-write test; provider-disabled E2E; locked-answer survival test.

**Manual evidence:** Refresh during question six, close/reopen, duplicate-tab race, offline/retry, and no-email completion.

**Exit:** A guest can always finish the exact launch set and receive a useful factual result with AI disabled.

### M3A — Sealed AI predictions

**Goal:** Make personal AI prediction honest, pre-choice, immutable, structured, and non-blocking.

**PRD authority:** Section 14; AIR-001 through AIR-005; NFR-011; Release Gates RG-15 through RG-17.

**Required work:**

- Make exactly two checkpoint prediction calls for a fresh eligible player.
- Validate strict structured output, model/prompt/content versions, confidence, payload hashes, timestamps, and eligibility.
- Commit prediction records before the first covered dilemma becomes actionable.
- Prevent client prediction writes and all post-seal mutation.
- Implement timeout, invalid-output, partial-checkpoint, and provider-unavailable behavior without falsifying scores.
- Add cost/completion telemetry and configurable model/provider controls.

**Explicit exclusions:** Friend prediction scoring and free-form personality interpretation.

**Automated evidence:** Schema validation; sealed-before-render proof; immutable-row test; replay/hash verification; provider failure matrix; call-count/cost test.

**Manual evidence:** Slow, failed, malformed, partial, and healthy provider journeys with visible honest states.

**Exit:** Every eligible prediction can be proven to predate the corresponding actionable choice, and no provider failure blocks completion.

### M3B — Base rates, scoring, and deterministic results

**Goal:** Produce reproducible contest outcomes from frozen inputs without personality, morality, or compatibility claims.

**PRD authority:** Sections 10, 14.6, 14.8, 23; CR-001 through CR-004; Release Gates RG-10, RG-11, RG-16, RG-20, RG-21.

**Required work:**

- Load versioned pilot base rates until each production dilemma reaches 100 eligible answers; then snapshot the production-rate transition.
- Implement raw accuracy, difficult-question subtotal, surprise weighting, ties, coin-flip/split comparison, and frozen winner calculation.
- Implement global and segment thresholds and independent sealed global forecast handling.
- Build approved deterministic result rules with evidence fields and forbidden-inference tests.
- Render factual played-the-odds and against-the-crowd states only when their conditions are true.

**Explicit exclusions:** LLM-generated result interpretation and any decision-time scoring.

**Automated evidence:** Golden scoring vectors; base-rate transition tests; frozen-result regression; threshold tests; forbidden-copy tests; deterministic replay.

**Manual evidence:** Hand-calculated sample runs for clear win, tie, majority-only behavior, unavailable AI, and insufficient sample.

**Exit:** The same stored inputs always produce the same result, explanation, and evidence across reruns.

### M3C — Personal result and Humanity experience

**Goal:** Give a guest an interesting factual result and a public AI-versus-Humanity surface that cannot spoil active choices.

**PRD authority:** Sections 8.6–8.8, 10.1, 10.5, 11.1, 11.4, 12.6, 24; FR-110, FR-113 through FR-116, FR-120 through FR-124; NFR-006, NFR-007.

**Required work:**

- Build round reveals and the complete Personal result, including decision trail, eligible AI comparison, confidence, factual timing note, and approved share card.
- Build `/humanity` with sample sizes, participant-population disclaimer, and threshold behavior.
- While the set is active, expose only non-directional AI-right/wrong public outcomes; expose directions/full percentages only after retirement.
- Produce static/cached, non-personal Humanity share cards and safe web-share fallbacks.
- Keep all corresponding Humanity results hidden until the player's own answer locks.

**Explicit exclusions:** Pair/Circle results, public personal-result URLs, and personalized generated images.

**Automated evidence:** Result-content snapshots; threshold tests; published/retired board tests; cache/static generation; no-personal-data share tests.

**Manual evidence:** Guest result, active Humanity board before play, after partial play, after completion, and retired-set review.

**Exit:** A guest sees a useful honest result; public surfaces attract without revealing active choice direction or personal data.

### M4A — Passwordless identity and atomic guest claim

**Goal:** Let a guest safely keep the completed run, move across devices, and unlock verified-only actions.

**PRD authority:** Sections 9.1, 13, 19.1, 22.1, 26.4; FR-024 through FR-028; NFR-031, NFR-040 through NFR-044.

**Required work:**

- Implement prefetch-safe passwordless verification and account/session handling.
- Atomically and idempotently claim one guest run to one verified account.
- Preserve the account's earlier canonical answers on same-version collisions and mark the duplicate guest run non-counting.
- Keep email addresses private and enforce verified-only Circle, invitation, cross-device, and email behavior.
- Establish account-scoped export/deletion identity without yet completing the full operational workflow.

**Explicit exclusions:** Sending social invitations and password authentication.

**Automated evidence:** Claim race; collision; session fixation/CSRF; cross-device resume; email privacy; unauthorized-account tests.

**Manual evidence:** New account, existing account with no collision, existing account with collision, expired auth, and link-prefetch simulation.

**Exit:** A guest result becomes one verified canonical run without lost answers, duplicate Humanity votes, or identity leakage.

### M4B — Invitations and token lifecycle

**Goal:** Let a verified subject invite a specific person by email or private claimable link with safe lifecycle behavior.

**PRD authority:** Sections 9.4–9.5, 12, 22.2–22.3, 26.2; FR-050 through FR-079; NFR-012, NFR-013, NFR-036, NFR-038.

**Required work:**

- Create the Personal Circle on first invite and support explicit email/link channel choice.
- Implement high-entropy hashed tokens, channel bindings, states, expiry, revocation, decline, reminder, and replacement rules.
- Enforce email-address binding, atomic first eligible claim, self/duplicate prevention, three-live-link cap, and rolling invitation limits under concurrency.
- Provide safe previews, mandatory mutual-visibility disclosure, interstitial confirmation, native share sheet, and fallbacks.
- Build transactional invite/reminder delivery with retry safety, complaint/bounce handling, and no open tracking.

**Explicit exclusions:** Contact import, owner approval for a claim, public Circle URLs, and more than one system reminder.

**Automated evidence:** Token entropy/hash test; acceptance races; wrong-email/self/duplicate tests; expiry/revoke/decline tests; rate-limit concurrency; idempotent email/webhook tests; leak scan.

**Manual evidence:** Complete email and claimable-link journeys, forwarded link, scanner/prefetch, claimed link, expired link, revoked link, reminder eligibility, and native-share fallback.

**Exit:** Both invitation channels work safely and reveal no subject answer before the required choices lock.

### M5A — Invited two-column play

**Goal:** Let an accepted member answer for self and predict the subject in one clear, spoiler-free flow.

**PRD authority:** Sections 7.2–7.3, 8.5–8.6, 9.7, 10.3; FR-100 through FR-103; AIR-005; PR-010; Release Gates RG-03 through RG-05, RG-08.

**Required work:**

- Render `YOU` and `[NAME]` columns using the exact same versioned label pairs and content order contract.
- Collect a canonical self answer and a fresh friend prediction before revealing subject or AI evidence.
- Run independent visible self and prediction timers with the direct-play timing semantics.
- Offer skippable `Sure`/`Not sure` confidence after prediction without changing score.
- Reuse prior same-version self answers with disclosure while always collecting fresh subject predictions.
- Reveal the subject and original sealed AI prediction progressively only after both required choices lock.

**Explicit exclusions:** Circle-wide named visibility and synchronous play.

**Automated evidence:** No-spoiler authorization tests; same-version reuse; new-version behavior; independent timers; exact-label pairing; confidence optionality; reveal-order E2E.

**Manual evidence:** First-time invitee, returning invitee, partially completed invitee, uncertain prediction, and failed-AI comparison journeys.

**Exit:** An invitee completes ten valid self/prediction rounds with no premature answer access and no duplicate Humanity votes.

### M5B — Mutual Pair result and recursive invitation loop

**Goal:** Give both participants the identical authorized Pair payoff and let the invited player immediately become a new subject.

**PRD authority:** Sections 10.3, 11.2, 12.1, 13.1; FR-085, FR-111, FR-120 through FR-123; CR-001 through CR-004; PR-010, PR-015, PR-016.

**Required work:**

- Compute and display raw friend/AI counts, difficult-question subtotal, surprise-weighted winner, agreement count, confidence evidence, and deterministic relational observations.
- Give the direct pair identical access to each other's ten self answers and the subject-prediction comparison after completion.
- Enforce pair-only authorization and stopping/unsee boundaries.
- Add pair-result-ready state and route.
- Offer the invited player a clear action to create their own challenge and Personal Circle.

**Explicit exclusions:** Relationship ratings, compatibility scores, named Circle-wide sharing, and public pair URLs.

**Automated evidence:** Pair result golden vectors; symmetric-access tests; unrelated-user denial; deterministic-observation tests; recursive-invite E2E.

**Manual evidence:** Subject and predictor compare identical evidence; removed/left member boundary; invitee starts a new outbound challenge.

**Exit:** Both people receive the intended “Wait—you chose that?” payoff, and the social loop can continue without broadening data visibility.

### M6A — Circle depth, lifecycle, and consent

**Goal:** Let multiple independent predictors deepen one subject's model without becoming a public or transitive group.

**PRD authority:** Sections 7.4–7.5, 8.9, 9.6, 10.4, 11.3, 13; FR-080 through FR-090, FR-112; PR-011 through PR-016.

**Required work:**

- Implement subject-centered, non-transitive, non-merging membership and private roster states.
- Unlock aggregate Circle results at three completed predictors and deeper consensus at five.
- Compute weighted Circle-versus-AI results from eligible member predictions only.
- Keep member identity and named answers hidden by default.
- Implement explicit versioned per-Circle named-sharing opt-in, prospective revocation, disclosure, leave, and remove.
- Preserve personal self answers in Humanity totals after leave/remove unless the account is deleted.

**Explicit exclusions:** Chat, presence, leaderboards, public Circle pages, and generic group/Trolley Car infrastructure.

**Automated evidence:** Threshold tests; non-transitivity; no-auto-merge; aggregate calculation; consent version/scope; revoke/leave/remove; cross-circle RLS matrix.

**Manual evidence:** One-, three-, and five-predictor Circles; two unrelated Circles sharing a member; consent on/off; leave/remove; no-members-yet state.

**Exit:** Circle results deepen at the correct thresholds, and every displayed datum is authorized for that exact viewer and scope.

### M6B — Notifications, functional sharing, analytics, and administration

**Goal:** Complete the genuine-result return loop and make the launch observable and operable without exposing private behavior.

**PRD authority:** Sections 12.5–12.6, 22.2–22.3, 24, 27; FR-058, FR-069, FR-120 through FR-124; NFR-006, NFR-007, NFR-012.

**Required work:**

- Send one opt-out-able result-ready email when a predictor completes; consolidate the third/fifth-predictor milestone into that message.
- Complete channel-specific invitation and Humanity share templates with safe fallbacks.
- Instrument the required event taxonomy without raw invitation or authentication tokens and without email-open tracking.
- Build core funnel, completion, AI, invitation-channel, Circle-depth, timing-quality, and abuse dashboards/queries.
- Provide protected operational controls for content status, invitations, provider disablement, eligibility flags, audit review, and safe recovery.

**Explicit exclusions:** Empty return nudges, automated marketing campaigns, public leaderboards, and address-book access.

**Automated evidence:** Notification dedupe; milestone consolidation; analytics schema/privacy validation; static share-card test; admin authorization tests.

**Manual evidence:** Complete trigger/no-trigger matrix, share paths by device, dashboard reconciliation, and protected-admin review.

**Exit:** Every genuine new result produces at most the intended notification, sharing is functional, and core product behavior can be audited safely.

### M7A — Safety, security, privacy, and data rights

**Goal:** Close all abuse, access, compliance-readiness, retention, export, and deletion obligations before launch.

**PRD authority:** Sections 13, 21, 25.4–25.5, 26.4, 27; NFR-030 through NFR-044; Release Gates RG-24 and RG-25.

**Required work:**

- Complete OWASP, CSRF, normalization/escaping, CSP, secrets, dependency, rate-limit, admin, and token-exclusion controls.
- Publish terms and privacy information; document subprocessors, processing regions, 16+ posture, and legal-review sign-off.
- Implement authenticated export and deletion, retention/anonymization, consent auditability, and operational deletion propagation.
- Implement report, block, abuse review, and provider complaint/bounce handling.
- Execute the complete subject/member/unrelated/admin authorization matrix.

**Explicit exclusions:** Unsupported jurisdiction claims and policy invention without review.

**Automated evidence:** Security suite; dependency/static/secret scans; abuse/rate tests; export/deletion integration tests; authorization matrix; token leak scan.

**Manual evidence:** Data-rights request walkthrough; abuse report; consent history; legal/privacy approval record; penetration-oriented review.

**Exit:** Personal data can be accessed, exported, removed, retained, and disclosed only as the PRD allows, with auditable operational evidence.

### M7B — Reliability, accessibility, performance, and launch operations

**Goal:** Prove the complete product meets its browser, accessibility, performance, reliability, recovery, and operating contracts.

**PRD authority:** Sections 25–28; NFR-001 through NFR-027, NFR-014, NFR-015; Release Gates RG-26 and RG-27.

**Required work:**

- Complete keyboard, focus, screen-reader, zoom, contrast/non-color, alt-text, target-size, reduced-motion, and accessible-timer verification.
- Meet Core Web Vitals, submission latency, image loading, JavaScript, aggregate-query, and static/cached Humanity targets.
- Run supported-browser and representative-device E2E suites.
- Run launch-load tests for gameplay, invitations, claims, aggregates, email/webhooks, and AI controls.
- Verify backup/PITR restore, provider failure, alerts, monitoring, feature-disable controls, rollback, production domain, sending domain, SPF, DKIM, and DMARC.

**Explicit exclusions:** New product features or cosmetic redesign during hardening.

**Automated evidence:** Accessibility suite; browser E2E; performance budgets; load report; fault-injection tests; backup-restore evidence; synthetic monitoring.

**Manual evidence:** Assistive-technology review; physical-device/browser matrix; production-shaped incident and rollback drill; deliverability verification.

**Exit:** Every non-functional target and production control has current passing evidence or an explicitly approved PRD change.

### M7C — Release reconciliation

**Goal:** Decide release readiness from complete traceability rather than confidence or code volume.

**PRD authority:** Sections 28.7, 32, and 34; all mandatory requirement IDs.

**Required work:**

- Reconcile every `FR`, `CR`, `AIR`, `PR`, and `NFR` row in the ledger.
- Reconcile all 27 release gates and all mandatory non-ID contract rows.
- Confirm final content, visual, prompt, model, scoring, base-rate, schema, migration, and deployment versions.
- Run the single complete direct → invite → recipient → Pair → recursive invite → Circle journey.
- Review unresolved blockers, deviations, security findings, provider readiness, and rollback decision.
- Record the product owner's release decision and evidence snapshot.

**Explicit exclusions:** Treating post-V1 ideas as launch blockers or waiving requirements without a PRD decision.

**Automated evidence:** Full CI; release test suite; ledger validation with no missing owner/evidence/status; migration and rollback checks.

**Manual evidence:** Release checklist review, production configuration inspection, full journey, and product-owner approval.

**Exit:** Every mandatory row is `Verified` or has an explicit approved PRD disposition; every release gate is `Verified`; the production release and rollback paths are proven.

## 7. Agent assignment format

Every build assignment should state:

1. **Authorized milestone:** one milestone ID and name.
2. **Goal:** its user-visible outcome.
3. **PRD authority:** exact sections and requirement IDs.
4. **Dependencies:** verified ledger rows and artifacts.
5. **Required implementation:** the smallest complete behavior.
6. **Explicit exclusions:** nearby work that must not begin.
7. **Automated acceptance:** named commands and test cases.
8. **Manual acceptance:** exact journeys, roles, devices, browsers, and states.
9. **Evidence to return:** files, migrations, tests, screenshots, logs, and runtime URLs as applicable.
10. **Stop condition:** update the ledger and stop when the milestone exit is met.

## 8. Agent working protocol

For each milestone, the agent must:

1. Read the complete PRD, this plan, the ledger, and repository instructions.
2. Inspect the real code, schema, tests, configuration, and current worktree before proposing changes.
3. Confirm that dependencies are actually verified, not merely described.
4. Produce a milestone-scoped implementation plan and flag any PRD conflict.
5. Implement only the authorized scope.
6. Run the milestone's automated checks and preserve their outputs or links.
7. Perform the defined manual journeys against a running build.
8. Update every owned ledger row with implementation, automated, and manual evidence.
9. Record approved deviations and newly discovered blockers.
10. Hand off a concise completion report and stop.

## 9. Evidence standard

Evidence should be direct and reproducible:

| Evidence type | Acceptable | Not sufficient |
|---|---|---|
| Implementation | Exact file, migration, function, component, configuration, or deployed setting | “Done” or a prose summary |
| Automated | Named test/check, command, date, and passing result | “Tests pass” with no identity |
| Manual | Journey, role, environment, browser/device, state, and observed result | Screenshot without context |
| Operational | Provider/domain setting, dashboard/alert, backup restore, or rollback record | Intended future setup |
| Decision | Product owner, date, exact changed contract, and updated PRD version | Agent assumption |

A row moves through `Not started → In progress → Implemented → Verified`. `Implemented` does not imply acceptance. `Blocked` must name the blocking fact and owner. `N/A — approved` is allowed only after the PRD explicitly makes the item inapplicable.

## 10. Change and deviation protocol

When implementation reveals a contradiction, missing decision, unsafe behavior, or material cost/scope issue:

1. Stop only the affected work.
2. Cite the exact PRD clauses and current evidence.
3. Describe the smallest viable options and their consequences.
4. Obtain an explicit product decision.
5. Update the PRD first if product behavior changes.
6. Update this plan and the ledger second.
7. Resume against the revised authority.

Do not quietly simplify the product, substitute a later milestone, or mark a requirement verified through indirect evidence.

## 11. Milestone handoff record

Use this compact record after every milestone:

```markdown
## Milestone handoff — [ID and name]

- Status: Implemented / Verified / Blocked
- PRD version: 1.3
- Commit or build:
- Environment:
- User-visible outcome demonstrated:
- Automated checks and results:
- Manual journeys and results:
- Ledger rows updated:
- Deviations approved:
- Open blockers:
- Next milestone authorized: No / [explicit authorization]
```

## 12. Definition of build-plan success

This build plan succeeds when another capable agent can determine, without inventing product behavior:

- exactly what outcome to build now;
- which PRD requirements it owns;
- what must already be verified;
- what it must not build yet;
- which automated and manual checks must pass;
- what evidence must be returned;
- where uncertainty or deviation is recorded; and
- precisely when to stop.

The PRD defines Trolley V1. This plan makes the work executable. The ledger makes completion auditable.
