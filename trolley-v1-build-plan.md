# Trolley V1 Build Plan

**Status:** Execution-ready planning artifact
**Version:** 1.5
**Date:** August 8, 2026
**Product owner:** Lance Jones
**Product authority:** [Trolley V1 PRD, Version 1.7](trolley-v1-prd.md)
**Companion tracker:** [Trolley V1 Build Ledger](trolley-v1-build-ledger.md)

---

## 1. Purpose and authority

This plan converts the full Trolley V1 PRD into bounded, dependency-ordered implementation milestones. It is an execution map, not a replacement for the PRD.

If this plan and the PRD differ, the PRD wins. Any product change must be approved and entered in the PRD before this plan or the ledger is changed to match it. An implementation agent must read the complete PRD during orientation and then work only on the currently authorized milestone.

The build ledger is the audit trail. A milestone is not complete because its code exists; it is complete only when its exit condition is demonstrated and the owned requirements have current evidence in the ledger.

## 2. Two-mode and visual-decision boundary

The product contract now contains High Stakes and Social Stakes. Engineering must implement both complete ten-question modes, one shared versioned warm-up profile, mode-bound invitations/Circles, and fully separate mode results. No milestone may simplify the product back to one mode or combine evidence across modes.

Fine-grained art direction is deliberately unresolved. `trolley-product-visual-assets.md` records the current visual-production boundary and will later be superseded or expanded by an approved visual-production bible. For the complete local build:

- Every one of the twenty dilemmas uses the same polished coded 16:9 placeholder component.
- The placeholder carries only development-safe mode/question identity and reserves the final art region without implying an outcome.
- The three existing files in `public/assets/scenarios/` are reference/archive material and are not wired into the canonical sets.
- No final scenario art is generated, selected, or treated as required by an implementation milestone.
- Option-order randomization never changes the placeholder.
- Final art production, alt text, responsive crops, semantic review, and visual pilot remain public-release gates.

The builder may create interface tokens, layout, Framer Motion choreography, result visualizations, and accessibility behavior without choosing an illustration style. A future approved image manifest replaces placeholders through the versioned asset boundary rather than a screen rewrite.

## 3. Operating rules

1. **One milestone at a time.** Work is implemented and verified one milestone at a time. A normal assignment authorizes only its named milestone. The full local-build kickoff may explicitly authorize a dependency-ordered sequence; in that case each exit is a checkpoint and commit before the agent continues.
2. **Build vertical slices.** Each milestone ends in a coherent behavior that can be run and inspected.
3. **Use real launch contracts.** Content, schema, scoring, permissions, and states come from versioned sources—not duplicated UI literals.
4. **Test boundaries as they appear.** Authorization, idempotency, recovery, and provider failure tests are built with the feature they protect.
5. **No silent product judgment.** Ambiguity, contradiction, unsafe behavior, or material scope change is recorded and escalated.
6. **Evidence before status.** `Implemented` means code exists; `Verified` requires the milestone's automated and manual evidence.
7. **Honor the authorization envelope.** At each exit, update the ledger and create a clean checkpoint. Stop when the current authorization ends; when a full-build kickoff explicitly authorizes the next milestone, continue automatically after verifying its dependencies.

## 4. Milestone map

| Milestone | User-visible outcome | Depends on | Exit summary |
|---|---|---|---|
| M0A — Two-mode content contract | Both exact ten-question modes and the shared warm-up bank are buildable | None | Typed manifests match PRD v1.7 and placeholder rules |
| M0B — Content and final-art release gate | Both modes have pilot base rates and twenty approved setup-only assets | M1C; may run alongside later build | Both pilots and the final art manifest pass release review |
| M1A — Project and environment foundation | The product has a reproducible local environment and production-shaped provider boundaries | M0A | App, local database, checks, configuration, and live-AI/local-email boundaries run safely |
| M1B — Data, authorization, and content foundation | Versioned content and protected records have a stable source of truth | M1A | Migrations, seed, indexes, RLS skeleton, and content validation pass |
| M1C — Responsive content renderer | Both modes and the shared warm-ups render accessibly from versioned content | M1B | All twenty dilemmas render with the placeholder contract at target sizes |
| M2A — Mode entry and shared warm-ups | A 16+ visitor chooses a mode and completes or reuses four stable warm-ups | M1C | Mode binding, signed guest, age gate, profile assignment/reuse, autosave, and resume work |
| M2B — Direct dilemma play | A guest can make and deliberately commit ten timed choices in either mode | M2A | Provisional drafts, explicit lock, timing, idempotency, isolation, and progress work |
| M2C — Recovery and AI-disabled completion | The direct game survives interruption and completes without AI | M2B | Refresh, duplicate-tab, failure, and no-email completion journeys pass |
| M3A — Sealed AI predictions | Every eligible AI forecast is demonstrably made before the choice appears | M2C | Two checkpoints, hashes, immutability, cost controls, and failure path pass |
| M3B — Scoring and deterministic results | Every outcome is reproducible from frozen evidence | M3A; M0A | Base rates, scoring, thresholds, and approved rule engine pass |
| M3C — Personal and Humanity experience | A player receives a complete no-share AI payoff and safe public context | M3B | Solo AI result, Humanity access, score-powered invitation prompt, public sharing rules, and guest result pass |
| M4A — Verified identity and guest claim | A guest can safely keep a run using passwordless email | M3C | Auth, claim, collision, cross-device, export identity, and privacy pass |
| M4B — Invitations and token lifecycle | A verified player can invite one specific person safely with honest progress | M4A | Email/link creation, distinct delivery/share/lifecycle evidence, limits, races, and recovery pass |
| M5A — Combined invited-round play | An invited player answers for self and predicts the subject without spoilers | M4B | Acceptance, reuse, one timer, atomic lock, confidence, and progressive reveals pass |
| M5B — Mutual Pair result and recursive loop | Both people receive the same authorized contest result; the invitee can invite next | M5A | Pair scoring, mutual visibility, relational rules, and recursive invite pass |
| M6A — Circle depth and consent | Three and five predictors deepen a subject's private Circle safely | M5B | Aggregate unlocks, roster states, consent, leave/remove, and privacy pass |
| M6B — Notifications, sharing, and measurement | Genuine new results create safe return and sharing loops that can be measured | M6A | Consolidated email, functional share paths, analytics, and admin controls pass |
| M7A — Safety, security, and data rights | Abuse paths and personal-data controls are production-ready | M6B | Security, terms/privacy, export/deletion, retention, and abuse tests pass |
| M7B — Reliability, accessibility, and operations | The complete game meets its non-functional contract | M7A | Browser, accessibility, performance, load, backup, monitoring, and rollback pass |
| M7C — Release reconciliation | Every mandatory contract has evidence | M7B; M0B | Entire ledger and every current release gate are verified |

## 5. Dependency path

The critical path is:

`M0A → M1A → M1B → M1C → M2A → M2B → M2C → M3A → M3B → M3C → M4A → M4B → M5A → M5B → M6A → M6B → M7A → M7B → M7C`

`M0B` is a separate release-evidence track. It may begin once the real responsive question screen exists in M1C and may run alongside later local product milestones. It is not a dependency for implementing the complete local game with placeholders, but M3B cannot be fully verified with real cold-start scores and M7C cannot exit until M0B supplies both approved pilot manifests and the final twenty-image asset manifest.

## 6. Milestone briefs

### M0A — Two-mode build-content contract

**Goal:** Freeze enough exact content structure for a builder to implement the complete local product without inventing or shortening either mode.

**PRD authority:** Sections 4, 7–9, 15–17, 29 Phase 0; FR-004 through FR-009 and FR-030 through FR-038.

**Required work:**

- Encode the exact High Stakes and Social Stakes orders, IDs, scenarios, short labels, full labels, dimensions, and mode metadata from PRD v1.7.
- Encode the shared ten-question warm-up bank and its version separately from either question set.
- Validate that each mode has exactly ten unique ordered dilemmas and that every choice has a stable semantic code plus both label levels.
- Establish one coded 16:9 development placeholder contract for all twenty dilemmas.
- Mark both sets `draft` until their independent pilots pass; use explicitly synthetic/fixture base rates for development tests only.

**Explicit exclusions:** Recruiting/running the pilots, final image generation, public content approval, and product UI beyond seed/manifest validation.

**Automated evidence:** Typed content validation, manifest hashes, exact-order tests, cross-mode ID uniqueness, label completeness, and placeholder mapping.

**Manual evidence:** PRD-to-seed comparison for all twenty dilemmas and all ten warm-up candidates.

**Exit:** Both exact mode manifests and the shared warm-up manifest load from one validated source with no final-art dependency. This authorizes local foundation work, not public publication.

### M0B — Content and final-art release gate

**Goal:** Supply the real evidence and assets required to convert the fully built local game from draft content to public-release content.

**PRD authority:** Sections 15–17.6, 28.5, 28.7, 29 Phase 5; FR-117 through FR-119; NFR-004, NFR-023; the content/art release gates.

**Required work:**

- Run a separate 100+ eligible-response pilot for each mode and preserve the complete evidence required by Section 17.6.
- Revise and re-version any failing dilemma; reconcile the application seed and affected tests.
- Freeze independent High Stakes and Social Stakes base-rate manifests and global AI launch forecasts.
- Approve the final visual-production bible after reviewing the real responsive question screen.
- Produce, review, and map twenty final setup-only images with responsive outputs and authored alt text.
- Test that each image agrees with its scenario and does not materially bias or remap the choices.

**Explicit exclusions:** Campaign/marketing art, runtime image generation, and silently changing published semantics.

**Automated evidence:** Two pilot dataset validations; per-mode split/simulation/correlation reports; content and asset manifest validation; file/dimension/format/missing-alt checks; responsive layout-shift tests.

**Manual evidence:** Per-mode editorial approval, final art direction approval, setup-only/option-bias review, mobile/desktop crop review, accessibility review, and content safety sign-off.

**Exit:** Both pilots, both base-rate/forecast manifests, and all twenty final assets pass PRD release gates. Until then, release-owned rows remain `Pending content/visual validation`; local functional milestones may still be implemented and verified against draft fixtures where their behavior does not depend on real pilot outcomes.

### M1A — Project and environment foundation

**Goal:** Establish the smallest production-shaped Next.js, TypeScript, Supabase, AI-provider, and transactional-email foundation required for the complete local build.

**PRD authority:** Sections 18, 22.3, 25.4; NFR-033 through NFR-035.

**Required work:**

- Create application structure, package scripts, formatting, type-checking, test runners, and CI.
- Define local configuration now and typed preview/production boundaries without provisioning external environments.
- Add typed environment validation with no secrets in source or client bundles.
- Establish migration, seed, local reset, and future deployment paths with rollback conventions.
- Add dependency, static-analysis, and secret scanning.
- Add provider adapters that support the selected live AI provider and allow AI/email failure states to be exercised safely in isolated tests.

**Explicit exclusions:** Product journeys, final schemas, cloud-resource creation, unbounded provider use beyond the protected foundation smoke test, and production deployment.

**Automated evidence:** Clean install; lint; type-check; unit-test harness; build; migration smoke test; secret scan.

**Manual evidence:** Local setup from a clean checkout, Docker/Supabase health checks, local email-inbox access, protected live-provider smoke test, and provider-disabled fallback smoke test.

**Exit:** A new agent can start the local stack from documented commands, run the complete check suite, exercise the configured live AI boundary without exposing secrets, and verify local email plus provider-disabled fallback behavior. Hosted preview and CI-service evidence remain external until separately authorized.

### M1B — Data, authorization, and content foundation

**Goal:** Make the PRD's versioned content and protected gameplay/social records structurally enforceable.

**PRD authority:** Sections 15, 18.2, 19–21, 27; NFR-013, NFR-015, NFR-030 through NFR-038.

**Required work:**

- Implement migrations for identity, content, gameplay, social, operational, scoring-manifest, consent, and deletion/export records required by V1.
- Add required uniqueness constraints, foreign keys, check constraints, indexes, and idempotency fields.
- Build a validated, typed, versioned content seed containing both mode manifests and the separate shared warm-up manifest from M0A.
- Implement least-privilege RLS policies and narrowly scoped server-side functions.
- Ensure raw tokens are never stored and cannot enter analytics, referrers, errors, or share metadata.
- Add safe content administration commands with audit records; no general CMS is required.

**Explicit exclusions:** User-facing flows and generic future group infrastructure.

**Automated evidence:** Migration up/down or rollback test; seed validation; schema contract tests; RLS matrix skeleton; index/constraint tests; token-leak tests.

**Manual evidence:** Database inspection using representative guest, verified user, unrelated user, and service roles.

**Exit:** Both versioned mode sets and the shared prediction-profile bank load from one source; mode boundaries and protected tables deny unauthorized access; schema invariants fail closed.

### M1C — Responsive content renderer

**Goal:** Render both exact launch modes accessibly from versioned content without yet implying completed gameplay behavior or final illustration approval.

**PRD authority:** Sections 8, 15–17; FR-010 through FR-014, FR-045A through FR-045C; NFR-004, NFR-005, NFR-020 through NFR-027.

**Required work:**

- Build the equal mode selector, global shell, progress treatment, warm-up renderer, coded 16:9 placeholder, scenario copy, two-level choice cards, compact labels, other-mode navigation primitive, and mode-labeled result-shell primitives.
- Preserve each option's short/full labels and semantic code under order randomization.
- Implement responsive behavior down to 320 CSS pixels, keyboard/focus behavior, accessible names, reduced motion, and no-color-only states.
- Use the one clearly non-final coded placeholder component for all twenty dilemmas. Do not load the archived Golden Three files into either canonical set. Preserve a versioned asset interface for later M0B replacement.

**Explicit exclusions:** Persisted gameplay, scoring, authentication, invitations, and final marketing/landing-page work.

**Automated evidence:** Component tests; content fixture coverage; keyboard tests; accessibility scan; 320-pixel layout test; semantic option-pairing test.

**Manual evidence:** Both mode cards, all four warm-up slots, and all twenty dilemmas reviewed on target desktop/mobile layouts with browser zoom.

**Exit:** Every exact content item in both modes renders from the versioned source with correct hierarchy, placeholder behavior, accessible naming, and stable responsive layout.

### M2A — Mode entry and shared warm-ups

**Goal:** Let an eligible visitor choose either mode without email and complete or reuse one stable four-question prediction profile.

**PRD authority:** Sections 4.2, 7.1, 8.3–8.4, 9.1–9.2, 16, 26.1; FR-001 through FR-003, FR-020 through FR-024, FR-030 through FR-034.

**Required work:**

- Implement equal High Stakes/Social Stakes selection, concise framing/content notes, exact-set binding, the 16+ self-attestation gate, and under-age rejection.
- Create the cryptographically random signed guest identity and server record.
- Assign exactly four warm-ups using the balance rules and persist one prediction-profile assignment/order/version independently from mode runs.
- Reuse a completed profile for the second mode when `warmup_bank_version` matches, disclose the reuse briefly, and create no duplicate profile responses.
- Lock submitted warm-up responses, autosave after each answer, and resume the same run for 30 days.
- Keep result access available without email while gating verified-only actions.

**Explicit exclusions:** Dilemma answers, AI calls, account creation, and invitations.

**Automated evidence:** Mode-selection/binding tests; age-gate tests; cookie/security attributes; assignment invariants; cross-mode reuse/no-duplication; autosave/resume; 30-day expiry; verified-action gate.

**Manual evidence:** First High Stakes run, first Social Stakes run, second-mode profile reuse, under-age, refresh, same-browser resume, and expired-guest journeys.

**Exit:** An eligible guest can choose either mode, receives or reuses the correct immutable profile, resumes without drift, and reaches that mode's first dilemma.

### M2B — Direct dilemma play

**Goal:** Let a guest freely consider and then deliberately commit ten trustworthy timed binary choices in either mode without cross-mode data leakage.

**PRD authority:** Sections 8.5, 9.3–9.3A, 26.1; FR-039 through FR-049; NFR-003, NFR-010, NFR-013, NFR-027.

**Required work:**

- Persist provisional direct selections as resumable draft state that never counts as an answer, vote, reveal trigger, or AI input.
- Let the player switch freely between choice cards while the question remains open; store initial option, final option, selection-change count, optional first-selection timing, final `response_ms`, and validation state.
- Enable a visually distinct **Lock it in** action only after selection; its first successful idempotent server operation commits the one canonical self answer and prevents later editing.
- Start the count-up timer only at stable actionable render; keep it running through provisional changes and stop it only on successful explicit lock; never create urgency or affect scoring.
- Make earliest valid timer start and first valid lock win across retries and tabs.
- Keep option-label pairs intact during randomization, count each canonical answer once within its set, and never reuse an answer across modes.

**Explicit exclusions:** AI scoring, invited combined-round timing, and final result claims.

**Automated evidence:** Draft/final separation; unrestricted pre-lock revision; explicit-lock idempotency and concurrency; timer boundary tests; canonical-vote uniqueness; submission latency check.

**Manual evidence:** One complete ten-question desktop/mobile run in each mode, including multiple provisional changes, disabled/enabled lock, background tab, placeholder stability, retry, and keyboard-only choice/commitment.

**Exit:** Ten choices in either mode lock exactly once with valid evidence; timing survives ordinary navigation and never blocks a valid answer; cross-mode isolation tests pass.

### M2C — Recovery and AI-disabled completion

**Goal:** Make direct play reliable through interruption and useful when AI is unavailable.

**PRD authority:** Sections 7.1, 11.1, 14.7, 26.1, 26.4; FR-021 through FR-023; NFR-010 through NFR-013.

**Required work:**

- Recover progress, provisional draft, and earliest valid active timer after refresh, navigation, or duplicate-tab use.
- Resolve stale client writes and duplicate submissions without changing locked evidence.
- Complete the run when the AI adapter is disabled or fails.
- Provide the factual decision trail and a clear AI-unavailable state without inventing an accuracy score.
- Preserve pending verified-only actions for later authentication.

**Explicit exclusions:** Live AI integration and social results.

**Automated evidence:** Refresh/duplicate-tab/retry tests; stale-write test; provider-disabled E2E; locked-answer survival test.

**Manual evidence:** Refresh during question six, close/reopen, duplicate-tab race, offline/retry, and no-email completion.

**Exit:** A guest can always finish either exact mode and receive a useful mode-specific factual result with AI disabled.

### M3A — Sealed AI predictions

**Goal:** Make personal AI prediction honest, pre-choice, immutable, structured, and non-blocking.

**PRD authority:** Section 14; AIR-001 through AIR-005; FR-037; NFR-011; Release Gates RG-17 through RG-19 and RG-22.

**Required work:**

- Make exactly two checkpoint prediction calls for each fresh eligible mode run.
- At both checkpoint boundaries, show the compact translucent AI-locking interstitial concurrently with the real server request for at least the deliberate 3–4 second beat and until the batch actually resolves.
- Supply the shared warm-up profile plus only earlier self answers from the active mode; prove that other-mode answers and results are excluded.
- Validate strict structured output, model/prompt/content versions, confidence, payload hashes, timestamps, and eligibility.
- Commit prediction records before the first covered dilemma becomes actionable.
- Prevent client prediction writes and all post-seal mutation.
- Implement timeout, invalid-output, partial-checkpoint, and provider-unavailable behavior without falsifying scores.
- Add cost/completion telemetry and configurable model/provider controls.

**Explicit exclusions:** Friend prediction scoring and free-form personality interpretation.

**Automated evidence:** Schema validation; sealed-before-render proof; immutable-row test; replay/hash verification; cross-mode prompt-isolation test; provider failure matrix; call-count/cost test.

**Manual evidence:** Slow, failed, malformed, partial, and healthy provider journeys with visible honest states.

**Exit:** Every eligible prediction can be proven to predate the corresponding actionable choice, and no provider failure blocks completion.

### M3B — Base rates, scoring, and deterministic results

**Goal:** Produce reproducible contest outcomes from frozen inputs without personality, morality, or compatibility claims.

**PRD authority:** Sections 10, 14.6, 14.8, 23; CR-001 through CR-004; Release Gates RG-12, RG-13, and RG-23.

**Required work:**

- Implement independent per-mode base-rate manifests. Use explicit fixtures locally until M0B supplies approved pilot rates; after import, use only the exact set's pilot rates until each production dilemma reaches 100 eligible answers, then snapshot that dilemma's production-rate transition.
- Implement raw accuracy, difficult-question subtotal, surprise weighting, ties, coin-flip/split comparison, and frozen winner calculation.
- Implement global and segment thresholds and independent sealed global forecast handling.
- Build approved deterministic result rules with evidence fields and forbidden-inference tests.
- Render factual played-the-odds and against-the-crowd states only when their conditions are true.

**Explicit exclusions:** LLM-generated result interpretation and any decision-time scoring.

**Automated evidence:** Golden scoring vectors; base-rate transition tests; frozen-result regression; threshold tests; forbidden-copy tests; deterministic replay.

**Manual evidence:** Hand-calculated sample runs for clear win, tie, majority-only behavior, unavailable AI, and insufficient sample.

**Exit:** The same stored inputs always produce the same mode-specific result, explanation, and evidence across reruns; no cross-mode denominator or score is possible. Final verification of real cold-start weighting waits for M0B.

### M3C — Personal result and Humanity experience

**Goal:** Give a guest a complete factual mode-specific AI contest and two separate public AI-versus-Humanity surfaces that cannot spoil active choices.

**PRD authority:** Sections 8.6–8.8, 9.9, 10.1, 10.5, 11.1, 11.4, 12.6–12.7, 24; FR-110, FR-113 through FR-121, FR-124 through FR-129; NFR-006, NFR-007; Release Gate RG-31.

**Required work:**

- Build round reveals and the complete no-share Personal result, including decision trail, running/final eligible AI comparison, confidence, factual timing note, and approved share card.
- Build `/humanity` as a mode index plus separate mode boards with sample sizes, participant-population disclaimer, and threshold behavior; never combine their scores.
- Unlock eligible Humanity data through the player's committed answers alone; do not gate Personal or Humanity results behind identity, invitation creation, email delivery, link copy, native sharing, claim, or completion.
- Turn the actual eligible AI raw score into the post-result one-person challenge, use the approved score-free fallback when availability is insufficient, and frame verified email accurately as saving the game plus completion notification.
- Build a results hub that shows separate completion/navigation cards and the exact other-mode CTA without producing cross-mode interpretations.
- While the set is active, expose only non-directional AI-right/wrong public outcomes; expose directions/full percentages only after retirement.
- Produce static/cached, non-personal Humanity share cards and safe web-share fallbacks.
- Keep all corresponding Humanity results hidden until the player's own answer locks.

**Explicit exclusions:** Pair/Circle results, public personal-result URLs, and personalized generated images.

**Automated evidence:** Result-content snapshots; no-share solo completion; score-powered/fallback challenge copy; non-gating tests; threshold tests; published/retired board tests; cache/static generation; no-personal-data share tests.

**Manual evidence:** Guest result, active Humanity board before play, after partial play, after completion, and retired-set review.

**Exit:** A guest sees a useful honest result for either mode; mode-separated public surfaces attract without revealing active choice direction or personal data.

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

**Goal:** Let a verified subject invite a specific person by email or private claimable link with safe lifecycle behavior and evidence-honest progress.

**PRD authority:** Sections 9.4–9.5, 12, 22.2–22.3, 26.2; FR-050 through FR-079, FR-091 through FR-097, FR-123; PR-015; NFR-012, NFR-013, NFR-036, NFR-038; Release Gate RG-32.

**Required work:**

- Create the mode-specific Personal Circle on first invite and support explicit email/link channel choice.
- Keep invitation input minimal: email requires only the recipient address, while a claimable link requires no recipient identity metadata. Use the verified recipient display name only after claim.
- Disclose the inherited mode before creation, bind it through the exact question-set version, repeat it on preview/acceptance, and prevent in-invitation switching.
- Implement high-entropy hashed tokens, channel bindings, `created → claimed → started → completed` lifecycle, expiry, revocation, decline, reminder, and replacement rules.
- Enforce email-address binding, atomic first eligible claim, self/duplicate prevention, three-live-link cap, and rolling invitation limits under concurrency.
- Provide safe previews, mandatory mutual-visibility disclosure, interstitial confirmation, native share sheet, and fallbacks.
- Store native-share completion and link copy as local action receipts only. Model email `queued/sent/delivered/bounced/complained` events separately from invitation lifecycle; never infer receipt, reading, acceptance, or reward from a copy/share action.
- Advance `claimed` only on valid verified acceptance and `started` only when the first combined invited round becomes actionable. Build transactional invite/reminder delivery with retry safety, complaint/bounce handling, and no open tracking.

**Explicit exclusions:** Contact import, owner approval for a claim, public Circle URLs, and more than one system reminder.

**Automated evidence:** Token entropy/hash test; exact mode/set binding; separate other-mode invitation requirement; lifecycle and acceptance races; delivery/share-state separation; truthful-label snapshots; wrong-email/self/duplicate tests; expiry/revoke/decline tests; rate-limit concurrency; idempotent email/webhook tests; leak scan.

**Manual evidence:** Complete email and claimable-link journeys, forwarded link, scanner/prefetch, claimed link, expired link, revoked link, reminder eligibility, and native-share fallback.

**Exit:** Both invitation channels work safely and reveal no subject answer before the required choices lock.

### M5A — Combined invited-round play

**Goal:** Let an accepted member answer for self and predict the subject in ten clear, combined, spoiler-free rounds.

**PRD authority:** Sections 7.2–7.3, 8.5–8.6, 9.7–9.7A, 10.3; FR-100 through FR-109; AIR-005; PR-010; Release Gates RG-07, RG-10, and RG-14.

**Required work:**

- Render one scenario once with `YOU` and `[NAME]` sections using the invitation's exact mode, content order, and versioned label pairs; use columns on desktop and stacked sections on mobile.
- Persist both provisional selections as one resumable round draft. Allow either order and unrestricted revision while open.
- Run one visible **Thinking time** counter from stable display of the complete round through the successful atomic lock; never label the duration as separate self or prediction time.
- Enable **Lock both choices** only when both selections exist, then atomically commit the fresh canonical self answer, friend prediction, supplied optional confidence, and combined duration before revealing subject or AI evidence.
- Offer skippable `Sure`/`Not sure` after a provisional prediction and before lock without adding a screen, timer, or blocking requirement.
- Reuse prior same-version self answers with disclosure while always collecting fresh subject predictions; reuse no self answer from the other mode.
- For reused self answers, show the self section read-only and use **Lock prediction** to atomically commit the new prediction, optional confidence, and combined duration.
- Reveal the subject and original sealed AI prediction progressively only after both required choices lock.

**Explicit exclusions:** Circle-wide named visibility and synchronous play.

**Automated evidence:** No-spoiler authorization tests; draft/final separation; atomic first-lock-wins behavior; same-version reuse; new-version behavior; one shared timer; exact-label pairing; confidence optionality; reveal-order E2E.

**Manual evidence:** First-time invitee, returning invitee, partially completed invitee, uncertain prediction, and failed-AI comparison journeys.

**Exit:** An invitee completes ten valid combined rounds with one lock each, no premature answer access, and no duplicate Humanity votes.

### M5B — Mutual Pair result and recursive invitation loop

**Goal:** Give both participants the identical authorized Pair payoff and let the invited player immediately become a new subject.

**PRD authority:** Sections 10.3, 11.2, 12.1, 13.1; FR-085, FR-111, FR-120 through FR-123; CR-001 through CR-004; PR-010, PR-015, PR-016.

**Required work:**

- Compute and display raw friend/AI counts, difficult-question subtotal, surprise-weighted winner, agreement count, confidence evidence, and deterministic relational observations.
- Give the direct pair identical access to each other's ten self answers and the subject-prediction comparison after completion.
- Enforce pair-only authorization and stopping/unsee boundaries.
- Add pair-result-ready state and route.
- Offer the invited player a clear action to create their own same-mode challenge and Personal Circle plus the independent other-mode play/view action.

**Explicit exclusions:** Relationship ratings, compatibility scores, named Circle-wide sharing, and public pair URLs.

**Automated evidence:** Pair result golden vectors; symmetric-access tests; unrelated-user denial; deterministic-observation tests; recursive-invite E2E.

**Manual evidence:** Subject and predictor compare identical evidence; removed/left member boundary; invitee starts a new outbound challenge.

**Exit:** Both people receive the intended “Wait—you chose that?” payoff, and the social loop can continue without broadening data visibility.

### M6A — Circle depth, lifecycle, and consent

**Goal:** Let multiple independent predictors deepen one subject's mode-specific model without becoming a public, transitive, or cross-mode group.

**PRD authority:** Sections 7.4–7.5, 8.9, 9.6, 10.4, 11.3, 13; FR-080 through FR-090, FR-112; PR-011 through PR-016.

**Required work:**

- Implement subject-centered, non-transitive, non-merging membership and private roster states separately for each mode/question-set version.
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

**PRD authority:** Sections 12.5–12.6, 22.2–22.3, 24, 27; FR-058, FR-069, FR-122; NFR-006, NFR-007, NFR-012.

**Required work:**

- Send one opt-out-able result-ready email when a predictor completes; consolidate the third/fifth-predictor milestone into that message.
- Complete channel-specific invitation and Humanity share templates with safe fallbacks and evidence-honest action receipts.
- Instrument the required event taxonomy without raw invitation or authentication tokens and without email-open tracking.
- Build core funnel, completion, AI, invitation-channel, Circle-depth, direct/combined timing-quality, and abuse dashboards/queries; keep delivery, share action, claim, start, and completion distinct.
- Provide protected operational controls for content status, invitations, provider disablement, eligibility flags, audit review, and safe recovery.

**Explicit exclusions:** Empty return nudges, automated marketing campaigns, public leaderboards, and address-book access.

**Automated evidence:** Notification dedupe; milestone consolidation; analytics schema/privacy validation; static share-card test; admin authorization tests.

**Manual evidence:** Complete trigger/no-trigger matrix, share paths by device, dashboard reconciliation, and protected-admin review.

**Exit:** Every genuine new result produces at most the intended notification, sharing is functional, and core product behavior can be audited safely.

### M7A — Safety, security, privacy, and data rights

**Goal:** Close all abuse, access, compliance-readiness, retention, export, and deletion obligations before launch.

**PRD authority:** Sections 13, 21, 25.4–25.5, 26.4, 27; NFR-030 through NFR-044; Release Gates RG-27 and RG-28.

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

**PRD authority:** Sections 25–28; NFR-001 through NFR-027, NFR-014, NFR-015; Release Gates RG-29 and RG-30.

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
- Reconcile every release gate in the current PRD and all mandatory non-ID contract rows.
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
10. **Checkpoint/stop condition:** update the ledger and commit when the milestone exit is met; stop there unless the assignment explicitly authorizes a continuing milestone sequence.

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
10. Create a concise milestone record and clean commit. Stop if the authorization envelope ends; otherwise continue to the next explicitly authorized milestone after verifying its dependencies.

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
- PRD version: 1.7
- Commit or build:
- Environment:
- User-visible outcome demonstrated:
- Automated checks and results:
- Manual journeys and results:
- Ledger rows updated:
- Deviations approved:
- Open blockers:
- Next milestone authorized: No / [explicit milestone or full-build authorization]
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
