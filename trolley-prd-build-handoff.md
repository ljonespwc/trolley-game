# Trolley V1 PRD Build Handoff

**Status:** Current handoff method for PRD Version 1.22
**Version:** 1.10
**Date:** August 12, 2026
**Purpose:** Define how the complete Trolley V1 PRD should be converted into bounded, verifiable implementation work for an AI agent or small engineering team.

---

## 1. Core recommendation

Do not hand an agent the full PRD with only the instruction “build this.” Use
`trolley-full-build-kickoff.md` when authorizing the complete local build.

The full PRD should remain intact as the authoritative product contract. An execution layer should sit beneath it and translate the contract into dependency-ordered milestones, acceptance tests, and evidence. This prevents a large amount of plausible software from quietly omitting invitation races, privacy boundaries, scoring rules, failure states, or release requirements.

Do not split the PRD into independent summaries that gradually become competing sources of truth. Every implementation task should link back to the exact PRD sections and requirement IDs it satisfies.

## 2. Recommended artifact stack

### 2.1 Product contract

**`trolley-v1-prd.md`**

The authoritative definition of what V1 must do and what must be true at release. It should change only when an actual product decision changes.

### 2.2 Visual-production contract

**`trolley-product-visual-assets.md`**

The current visual-production boundary. For the next local build it requires one coded placeholder system and explicitly defers illustration style, final scenario assets, responsive crops, and final-art QA. A later approved visual-production bible may supersede or expand it.

### 2.3 Build plan

**`trolley-v1-build-plan.md`**

The dependency-ordered implementation plan. It should divide the PRD into runnable milestones and identify the exact PRD sections and requirements owned by each milestone.

### 2.4 Build ledger

**`trolley-v1-build-ledger.md`**

A live traceability checklist mapping every `FR`, `CR`, `AIR`, `PR`, and `NFR` requirement to:

- Owning milestone.
- Implementation status.
- Relevant files, migrations, or components.
- Automated test evidence.
- Manual verification evidence.
- Approved deviation, if any.

The build plan explains the journey. The build ledger proves that nothing disappeared along the way.

### 2.5 Machine-readable launch content

The shared warm-ups plus both mode-specific dilemma sets, labels, metadata, observation rules, and placeholder/art-manifest references should live in one versioned typed content system used by the application. High Stakes and Social Stakes are separate question-set manifests that point to one compatible warm-up-bank version.

## 3. Build principles

### 3.1 Build vertical slices

Each milestone should end with a coherent user journey that can be run and inspected. Avoid dividing the project into broad disconnected lanes such as “build the frontend,” “build the database,” and “build the API.”

### 3.2 One authoritative product contract

The PRD answers what the product must do. The build plan and ledger may organize or reference requirements, but they must not silently rewrite them.

### 3.3 One milestone at a time

An agent should read the full PRD during orientation and implement one milestone at a time. A normal assignment stops after its authorized milestone. The full local-build kickoff is a distinct explicit authorization for its complete named sequence: after proving and committing one milestone, the agent continues to the next dependency-satisfied milestone without waiting for another prompt.

### 3.4 Observable exit conditions

Every milestone needs a user-visible outcome and objective acceptance evidence. “Implemented authentication” or “built the game flow” is insufficient.

### 3.5 Preserve difficult requirements

Architecture and sequencing must preserve the PRD’s hard parts rather than simplifying them away. This particularly includes:

- Prediction sealing before display.
- Guest answer persistence and claiming.
- Invitation token races.
- Address-bound email acceptance.
- Claimable-link first-claim behavior.
- Canonical self-answer reuse.
- Pair privacy and owner-only invitation-management boundaries.
- Pilot and production base-rate manifests.
- Surprise-weighted scoring.
- Decision timing semantics.
- Provisional-versus-committed answer state.
- Shared idempotent Personal choice locks with invitation-bound exact-answer reuse.
- Separation of invitation delivery/share evidence from claim/start/completion.
- A complete solo AI payoff with threshold-safe player comparisons before social conversion.
- Data deletion and authorization.

## 4. Recommended build phases

### Phase 0 — Two-mode build-content contract

**Outcome:** Both exact provisional mode manifests and the shared warm-up bank are stable enough for a complete local build.

Includes:

- Encode the exact twenty dilemmas in their approved High Stakes and Social Stakes orders.
- Encode one separate shared warm-up-bank version.
- Validate IDs, labels, option semantics, mode binding, and content hashes.
- Define one polished coded 16:9 development placeholder used by all twenty scenarios.
- Keep both sets in draft status and use synthetic scoring fixtures until the real pilots pass.

**Exit:** The application can consume both exact mode manifests and the shared profile contract without final imagery or invented content.

### Phase 1 — Foundation and content renderer

**Outcome:** The real application can render both complete versioned modes responsively.

Includes:

- Application and environment setup.
- Database migrations and Row Level Security foundation.
- Versioned launch-content seed.
- Global shell and design tokens.
- Warm-up component.
- Equal mode selection and concise mode framing.
- Dilemma screen with stable placeholder, scenario, timer location, and two-level choice cards.
- Responsive layouts and accessibility foundation.

**Exit:** Both mode cards, all four warm-up slots, and all twenty exact dilemmas render from versioned content on desktop and mobile. No gameplay persistence, AI, authentication, or social behavior is yet implied unless explicitly included.

### Phase 2 — Direct guest game

**Outcome:** An anonymous visitor can complete the core game reliably with AI disabled.

Includes:

- Age confirmation.
- Signed guest session.
- Deterministic shared warm-up assignment and cross-mode reuse.
- Self-answer submission and locking.
- Visible persisted decision timing.
- Resumable provisional selections with unrestricted correction before commitment.
- Explicit same-screen **Lock it in** action; the timer continues until that lock succeeds.
- Autosave and resume.
- Refresh and duplicate-tab recovery.
- Completion state and useful AI-unavailable Personal result.

**Exit:** A guest can choose and complete either mode, reuse the same completed warm-up profile in the second mode, refresh during question six without losing progress or resetting the timer, complete without supplying email, and reach a useful mode-specific result with AI disabled.

### Phase 3 — AI and Personal result

**Outcome:** The solo AI contest is honest, sealed, fault-tolerant, complete without sharing, and understandable.

Includes:

- Two prediction checkpoints.
- Structured prediction schema.
- Immutable sealing and payload hashes.
- Prediction-before-render proof.
- Failure and unavailable states.
- Independent per-mode base-rate manifest interface, using explicit fixtures until the pilots are approved.
- Raw and surprise-weighted scoring.
- Personal result and decision trail.
- Optional one-per-run structured Gemini commentary after completion, with minimized inputs and a non-blocking failure path.
- Final raw AI score and score-powered invitation challenge, with a safe no-score fallback.
- Exact-set player comparison aggregates with a 20-answer minimum.
- Personal player-comparison access based on completed answers, never a share action.

**Exit:** Predictions are demonstrably created before the relevant choice is displayed, failures do not block play, and every result statement is reproducible from stored evidence.

### Phase 4 — Identity and invitations

**Outcome:** A guest can save the result and invite a specific person safely.

Includes:

- Passwordless authentication.
- Atomic guest-run claiming.
- Collision behavior when an account already has the set.
- Mode-specific Personal Circle creation and explicit same-mode invitation disclosure.
- Email invitations.
- Single-use claimable links.
- Expiry, revocation, first-claim race, and three-live-link limit.
- Safe invitation previews.
- Separate canonical `created/claimed/started/completed` lifecycle, email delivery events, and local link-share action receipts.
- Evidence-honest progress copy that never equates copy/share completion with receipt or acceptance.
- Transactional email delivery and failure states.

**Exit:** A verified completer can send an address-bound email invitation or create a claimable link that inherits the completed mode, and the intended mode, acceptance, and race behaviors pass integration tests.

### Phase 5 — Invited and Pair experience

**Outcome:** An invited player gets the complete Personal AI game for themselves, then both people receive a direct choice comparison.

Includes:

- Invitation acceptance and disclosure.
- Shared current-bank warm-ups, AI checkpoints, and Personal result.
- The normal one-player scenario and own-AI reveal sequence.
- Reuse of existing canonical self answers.
- One thirty-second decision countdown with overtime and one **Lock it in** action per dilemma.
- Resumable Personal choice drafts through the shared mutation path.
- Exact-version reused self answers skip replay and duplicate votes.
- No friend-prediction or friend-confidence input.
- No inviter answer or inviter AI reveal before Pair.
- Private ten-row same/different Pair comparison.
- Mutual ten-answer Pair result.
- Pair-result-ready email.

**Exit:** Both participants see the same authorized Pair evidence and result, unrelated users cannot access it, and the invited player can immediately begin a separate Your Friends invitation flow.

### Phase 6 — Your Friends, notifications, and functional sharing

**Outcome:** Owners can manage independent one-person invitations and open each finished Pair result safely.

Includes:

- Owner-only invitation identity and lifecycle management.
- Honest empty, pending, and completed activity states with no hard-coded denominator.
- One private Pair-result link per finished invitation.
- Non-transitive membership and cross-friend privacy boundaries.
- Functional email and private-link invitation sharing.
- One deduplicated Pair-result-ready notification per completion.

**Exit:** Your Friends shows only real invitation activity, keeps each Pair independent, and exposes no aggregate Circle Insights or cross-friend data.

### Phase 7 — Hardening and release

**Outcome:** Every release-blocking requirement has evidence.

Includes:

- Full authorization matrix.
- Accessibility verification.
- Supported browser testing.
- Performance and launch-load testing.
- AI and email provider failure testing.
- Backup and recovery checks.
- Abuse, export, and deletion flows.
- Deliverability and production-domain verification.
- Monitoring, alerting, feature-disable controls, and rollback.
- Complete release-checklist reconciliation.

**Exit:** Every PRD requirement and release-blocking checklist item maps to current implementation evidence. Missing or indirect evidence is treated as incomplete.

The two 100+ response pilots and final twenty-image production are release-evidence tracks rather than prerequisites for starting the local product. They may run once the real question screen is available, but public release remains blocked until both mode pilots, independent base rates/forecasts, final art manifest, and visual QA are complete.

## 5. Milestone brief template

Every implementation assignment should contain the following sections.

### Goal

The concrete user-visible outcome to achieve.

### In-scope PRD authority

- Exact PRD sections.
- Exact requirement IDs.
- Exact launch-content versions.

### Dependencies

The verified milestones, migrations, components, or assets that must already exist.

### Required implementation

The minimum complete set of product behavior, interfaces, schema changes, components, and operational work required for the goal.

### Explicit exclusions

Related work the agent must not begin during this milestone.

### Automated acceptance

Specific unit, integration, authorization, end-to-end, accessibility, or load tests that must pass.

### Manual acceptance

Specific user journeys, devices, browsers, states, and visual checks that must be performed.

### Completion evidence

The exact files, commands, screenshots, logs, test results, or runtime behavior that prove the milestone is complete.

### Open decisions

Any ambiguity that cannot be resolved from the PRD and requires a product decision. An open decision must not be silently converted into implementation.

## 6. Example of a properly bounded milestone

“Build direct play” is too vague.

A properly bounded version is:

> A guest can choose either mode, complete or reuse the shared four-question warm-up profile, answer that mode's ten exact dilemmas, see both levels of every choice card, revise provisional selections freely, refresh during question six without losing the draft or active timer, explicitly lock each answer, complete with AI disabled, and reach a useful mode-specific Personal result without supplying an email address.

That assignment should reference the exact relevant PRD sections and requirements, list the expected data writes and recovery behavior, provide automated tests, and specify the desktop and mobile journey used for manual acceptance.

## 7. Agent working protocol

For each milestone, the implementation agent should:

1. Read the full PRD during initial project orientation.
2. Read the current build plan and build ledger.
3. Confirm the exact current milestone and its dependencies.
4. Inspect the real existing code, schema, components, and tests.
5. Produce a milestone-specific implementation plan.
6. Implement only the authorized milestone.
7. Run the required automated checks.
8. Complete the defined manual journey.
9. Update the build ledger with direct evidence.
10. Record ambiguities and approved deviations.
11. Stop if the current authorization ends. Under the full local-build kickoff, continue to the next named milestone after its dependencies are verified.

## 8. Requirements traceability

Every mandatory PRD item should appear exactly once as an owned implementation requirement in the build ledger, even if multiple milestones depend on it.

The ledger should include at least:

| Field | Meaning |
|---|---|
| Requirement | `FR`, `CR`, `AIR`, `PR`, `NFR`, or release-checklist item |
| PRD source | Section and line or stable heading |
| Owning milestone | The phase responsible for implementation |
| Dependencies | Other completed requirements needed first |
| Status | Not started, in progress, implemented, verified, or blocked |
| Implementation evidence | Files, migrations, functions, components, or configuration |
| Automated evidence | Named passing tests and latest result |
| Manual evidence | Verified journey, device, state, and result |
| Deviation | Approved change from the PRD, if any |

Requirements shared by several phases still have one owner. Dependent phases may reference them rather than creating duplicate or conflicting definitions.

## 9. Decision and deviation handling

If implementation reveals that a PRD requirement is contradictory, impossible, unsafe, or materially more expensive than expected:

1. Stop the affected work.
2. Record the exact conflicting requirements and current evidence.
3. Describe the smallest viable options and their consequences.
4. Obtain an explicit product decision.
5. Update the PRD first if the product contract changes.
6. Update the build plan and ledger afterward.
7. Resume implementation against the revised authority.

The implementation must not quietly choose a more convenient product behavior.

## 10. Practical sequencing guidance

- Keep both exact provisional text-only question sets synchronized with PRD v1.7 while gameplay review continues.
- Establish and test the actual responsive placeholder slot and question-screen hierarchy before choosing or batch-producing final scenario art.
- Do not wire the three archived Golden Three images into canonical gameplay; they are visual reference only.
- Implement the complete local game with placeholders, then run the two mode pilots and final-art production as explicit release-evidence tracks.
- Stabilize the versioned content model before AI prompt and prediction work.
- Stabilize canonical answer identity and guest claiming before building invitation management.
- Stabilize invitation acceptance and privacy boundaries before building Pair results and Your Friends controls.
- Build deterministic result rules before polishing result prose.
- Run authorization tests continuously rather than leaving privacy verification to the final phase.
- Do not parallelize changes to shared schema or scoring contracts until those contracts are frozen.
- For a full local build, use real local Supabase/Auth/Storage/Mailpit, a configured live OpenAI or Gemini provider for playable predictions, synthetic base-rate fixtures, and the shared coded scenario placeholder. Provider stubs may cover isolated failure tests but do not count as end-to-end AI evidence. Keep pilots, final art, other cloud resources, legal review, and deployment as explicit external gates.

## 11. Definition of a successful handoff

The handoff is successful when an implementation agent can answer all of the following without inventing product behavior:

- What user-visible outcome am I building now?
- Which exact PRD requirements does it satisfy?
- What must already exist?
- What am I explicitly not building yet?
- What automated tests must pass?
- What manual journey must work?
- What evidence proves completion?
- Where do I record an ambiguity or approved deviation?
- When must I stop?

The PRD remains the authority. The build plan makes it executable. The build ledger makes completion auditable.
