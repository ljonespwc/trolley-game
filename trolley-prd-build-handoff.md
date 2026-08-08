# Trolley V1 PRD Build Handoff

**Status:** Review draft  
**Date:** August 7, 2026  
**Purpose:** Define how the complete Trolley V1 PRD should be converted into bounded, verifiable implementation work for an AI agent or small engineering team.

---

## 1. Core recommendation

Do not hand an agent the 2,318-line PRD with the instruction “build this.”

The full PRD should remain intact as the authoritative product contract. An execution layer should sit beneath it and translate the contract into dependency-ordered milestones, acceptance tests, and evidence. This prevents a large amount of plausible software from quietly omitting invitation races, privacy boundaries, scoring rules, failure states, or release requirements.

Do not split the PRD into independent summaries that gradually become competing sources of truth. Every implementation task should link back to the exact PRD sections and requirement IDs it satisfies.

## 2. Recommended artifact stack

### 2.1 Product contract

**`trolley-v1-prd.md`**

The authoritative definition of what V1 must do and what must be true at release. It should change only when an actual product decision changes.

### 2.2 Visual-production contract

**`trolley-v1-visual-production-bible.md`**

The authority for design language, prompt architecture, asset inventory, responsive crops, motion, product visualization, and visual QA.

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

The finalized warm-ups, dilemmas, labels, metadata, observation rules, and image references should eventually live in one versioned typed seed or configuration source used by the application. It should be generated or transcribed from the PRD only after the content version is frozen and validated.

## 3. Build principles

### 3.1 Build vertical slices

Each milestone should end with a coherent user journey that can be run and inspected. Avoid dividing the project into broad disconnected lanes such as “build the frontend,” “build the database,” and “build the API.”

### 3.2 One authoritative product contract

The PRD answers what the product must do. The build plan and ledger may organize or reference requirements, but they must not silently rewrite them.

### 3.3 One milestone at a time

An agent should read the full PRD during orientation, then implement only the currently authorized milestone. It should stop after proving that milestone rather than automatically expanding into the next phase.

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
- Pair and Circle privacy boundaries.
- Pilot and production base-rate manifests.
- Surprise-weighted scoring.
- Decision timing semantics.
- Data deletion and authorization.

## 4. Recommended build phases

### Phase 0 — Content and visual lock

**Outcome:** The question content and visual system are sufficiently stable to build against.

Includes:

- Run the 100-person text-only content pilot.
- Apply all Section 17 release gates.
- Freeze the launch content version and cold-start base rates.
- Define product design tokens and core components.
- Define the visual-production bible and prompt architecture.
- Produce and test the golden-three scenario images.
- Approve the responsive question-screen design.

**Exit:** The exact text-only set passes every content gate, the question screen works visually at target sizes, and the art direction can reliably produce the remaining scenario images.

### Phase 1 — Foundation and content renderer

**Outcome:** The real application can render the complete versioned launch content responsively.

Includes:

- Application and environment setup.
- Database migrations and Row Level Security foundation.
- Versioned launch-content seed.
- Global shell and design tokens.
- Warm-up component.
- Dilemma screen with setup image, scenario, timer location, and two-level choice cards.
- Responsive layouts and accessibility foundation.

**Exit:** All four warm-up slots and all ten exact dilemmas render from versioned content on desktop and mobile. No gameplay persistence, AI, authentication, or social behavior is yet implied unless explicitly included.

### Phase 2 — Direct guest game

**Outcome:** An anonymous visitor can complete the core game reliably with AI disabled.

Includes:

- Age confirmation.
- Signed guest session.
- Deterministic warm-up assignment.
- Self-answer submission and locking.
- Visible persisted decision timing.
- Five-second one-change window.
- Autosave and resume.
- Refresh and duplicate-tab recovery.
- Completion state and useful AI-unavailable Personal result.

**Exit:** A guest can answer four warm-ups and ten dilemmas, refresh during question six without losing progress or resetting the timer, complete without supplying email, and reach a useful result with AI disabled.

### Phase 3 — AI and Personal result

**Outcome:** The AI contest is honest, sealed, fault-tolerant, and understandable.

Includes:

- Two prediction checkpoints.
- Structured prediction schema.
- Immutable sealing and payload hashes.
- Prediction-before-render proof.
- Failure and unavailable states.
- Pilot base-rate manifest.
- Raw and surprise-weighted scoring.
- Personal result and decision trail.
- Humanity aggregates and minimum thresholds.
- Global launch forecast.

**Exit:** Predictions are demonstrably created before the relevant choice is displayed, failures do not block play, and every result statement is reproducible from stored evidence.

### Phase 4 — Identity and invitations

**Outcome:** A guest can save the result and invite a specific person safely.

Includes:

- Passwordless authentication.
- Atomic guest-run claiming.
- Collision behavior when an account already has the set.
- Personal Circle creation.
- Email invitations.
- Single-use claimable links.
- Expiry, revocation, first-claim race, and three-live-link limit.
- Safe invitation previews.
- Transactional email delivery and failure states.

**Exit:** A verified completer can send an address-bound email invitation or create a claimable link, and the intended acceptance and race behaviors pass integration tests.

### Phase 5 — Invited and Pair experience

**Outcome:** Someone who knows the subject can compete with AI through the complete two-column journey.

Includes:

- Invitation acceptance and disclosure.
- `YOU` and `[NAME]` choice columns.
- Reuse of existing canonical self answers.
- Independent self and prediction timers.
- Friend confidence input.
- Progressive subject and AI reveals.
- Raw and surprise-weighted Friend-versus-AI comparison.
- Mutual ten-answer Pair result.
- Deterministic relational observations.
- Pair-result-ready email.

**Exit:** Both participants see the same authorized Pair evidence and result, unrelated users cannot access it, and the invited player can immediately begin a separate Circle.

### Phase 6 — Circles, Humanity, and functional sharing

**Outcome:** Additional predictors deepen the result and the public AI-versus-Humanity contest functions safely.

Includes:

- Circle roster and state management.
- Three- and five-predictor unlocks.
- Circle aggregation and consent rules.
- Humanity Board and thresholds.
- Public non-directional published-set results.
- Full retired-set results.
- Functional invitation and Humanity share templates.
- Consolidated result and milestone notifications.

**Exit:** Circle and Humanity surfaces display only data authorized for their scopes, unlock at the correct thresholds, and preserve non-directional public results while the set is active.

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

> A guest can answer four assigned warm-ups and all ten exact dilemmas, see both levels of every choice card, refresh during question six without losing progress, preserve the active decision timer, make one change during the five-second window, complete with AI disabled, and reach a useful Personal result without supplying an email address.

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
11. Stop before beginning the next milestone.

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

- Finalize the text-only question set before producing all ten final images, as required by the PRD.
- Establish the actual responsive image slot and question-screen hierarchy before batch-generating scenario art.
- Stabilize the versioned content model before AI prompt and prediction work.
- Stabilize canonical answer identity and guest claiming before building Circle aggregation.
- Stabilize invitation acceptance and privacy boundaries before building rich Pair and Circle results.
- Build deterministic result rules before polishing result prose.
- Run authorization tests continuously rather than leaving privacy verification to the final phase.
- Do not parallelize changes to shared schema or scoring contracts until those contracts are frozen.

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

