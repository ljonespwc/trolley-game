# Trolley V1 Build Ledger

**Status:** Live traceability tracker  
**Version:** 1.0  
**Date:** August 7, 2026  
**Product authority:** [Trolley V1 PRD, Version 1.3](trolley-v1-prd.md)  
**Execution authority:** [Trolley V1 Build Plan](trolley-v1-build-plan.md)

---

## 1. How to use this ledger

This ledger maps every labeled mandatory PRD requirement, every release-blocking gate, and the mandatory non-ID contracts that could otherwise fall between implementation tasks. The PRD remains authoritative; summaries below exist for traceability and never override its exact language.

The implementation agent updates only rows affected by the authorized milestone. Evidence must point to real files, migrations, tests, runtime checks, provider settings, or approval records. A milestone cannot be marked `Verified` while any owned mandatory row is merely `Implemented`.

### Status values

| Status | Meaning |
|---|---|
| `Not started` | No qualifying implementation evidence exists yet |
| `Pending visual production` | Engineering contract may be prepared, but the unresolved visual-bible or final-asset decision prevents completion |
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
| M0A | Content pilot and freeze | None | `Not started` | — |
| M0B | Visual production gate | M0A | `Pending visual production` | — |
| M1A | Project and environment foundation | M0A | `Not started` | — |
| M1B | Data, authorization, and content foundation | M1A | `Not started` | — |
| M1C | Responsive content renderer | M1B; M0B for final imagery | `Not started` | — |
| M2A | Guest entry and warm-ups | M1C | `Not started` | — |
| M2B | Direct dilemma play | M2A | `Not started` | — |
| M2C | Recovery and AI-disabled completion | M2B | `Not started` | — |
| M3A | Sealed AI predictions | M2C | `Not started` | — |
| M3B | Scoring and deterministic results | M3A; M0A | `Not started` | — |
| M3C | Personal and Humanity experience | M3B | `Not started` | — |
| M4A | Verified identity and guest claim | M3C | `Not started` | — |
| M4B | Invitations and token lifecycle | M4A | `Not started` | — |
| M5A | Invited two-column play | M4B | `Not started` | — |
| M5B | Mutual Pair result and recursive loop | M5A | `Not started` | — |
| M6A | Circle depth and consent | M5B | `Not started` | — |
| M6B | Notifications, sharing, measurement, and administration | M6A | `Not started` | — |
| M7A | Safety, security, and data rights | M6B | `Not started` | — |
| M7B | Reliability, accessibility, and operations | M7A | `Not started` | — |
| M7C | Release reconciliation | M7B | `Not started` | — |

## 3. Mandatory non-ID contract ledger

These rows do not duplicate the labeled requirements. They ensure that mandatory section-level contracts—formulas, schemas, interfaces, states, exact content, and tests—also receive an owner and evidence.

| ID | PRD source | Contract | Owner | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|---|
| CT-01 | Sections 4–6 | Audience, language, definitions, roles, and permission model remain consistent across the product. | M7C | `Not started` | — | — | — | — |
| CT-02 | Section 7 | All direct, invited, returning, owner, and multi-Circle journeys follow the specified order and boundaries. | M7C | `Not started` | — | — | — | — |
| CT-03 | Section 8 | Route inventory, global shell, screens, reveal order, result views, and Circle surface match the page contracts. | M1C | `Not started` | — | — | — | — |
| CT-04 | Section 10 | Raw, difficult-question, surprise-weighted, Circle, and Humanity calculations use the specified formulas and frozen base-rate rules. | M3B | `Not started` | — | — | — | — |
| CT-05 | Section 11 | Personal, Pair, Circle, and Humanity result contents include the required evidence and exclude personality/moral inference. | M3B | `Not started` | — | — | — | — |
| CT-06 | Section 12 | Invitation hierarchy, recommended meaning, result-ready email, viral loop, and sharing constraints remain intact. | M6B | `Not started` | — | — | — | — |
| CT-07 | Section 13 | Visibility matrix, consent, minimization, retention/deletion, and safety/reporting rules are enforced. | M7A | `Not started` | — | — | — | — |
| CT-08 | Section 14 | AI role, checkpoints, inputs, structured output, explanation, failure, global forecast, and cost controls match the contract. | M3A | `Not started` | — | — | — | — |
| CT-09 | Section 15 | Content objects, editorial gate, and launch-set invariants are represented in one validated versioned source. | M1B | `Not started` | — | — | — | — |
| CT-10 | Section 16 | The ten-candidate warm-up bank, assignment rules, and acceptance criteria are frozen from the pilot. | M0A | `Not started` | — | — | — | — |
| CT-11 | Section 17 | The exact ten dilemmas, two-level labels, pacing, shared art rules, ten setup-only assets, and pre-launch tests are approved. | M0B | `Pending visual production` | — | — | — | — |
| CT-12 | Section 18 | Required stack, application boundaries, environment separation, and deployment model are implemented without speculative infrastructure. | M1A | `Not started` | — | — | — | — |
| CT-13 | Section 19 | All required tables, fields, constraints, versioning, and indexes are implemented and migrated. | M1B | `Not started` | — | — | — | — |
| CT-14 | Sections 20–21 | Server interfaces, authorization intent, security-definer boundaries, RLS, and token safety are implemented and tested. | M1B | `Not started` | — | — | — | — |
| CT-15 | Section 22 | Passwordless authentication, required email types, and production deliverability controls meet the contract. | M4B | `Not started` | — | — | — | — |
| CT-16 | Section 23 | Result observations come only from enumerated deterministic rules with evidence and forbidden-inference protection. | M3B | `Not started` | — | — | — | — |
| CT-17 | Section 24 | Event taxonomy, dashboards, viral-coefficient measurement, and experiment guardrails are implemented without changing product rules. | M6B | `Not started` | — | — | — | — |
| CT-18 | Sections 26–27 | State machines, recovery cases, and protected content/operational administration behave as specified. | M6B | `Not started` | — | — | — | — |
| CT-19 | Section 28 | Unit, integration, authorization, E2E, visual/content, performance, and load test strategy is implemented. | M7B | `Not started` | — | — | — | — |
| CT-20 | Sections 31–32 | Deferred features remain out of V1 and final product decisions are not contradicted by implementation. | M7C | `Not started` | — | — | — | — |

## 4. Labeled requirement ledger

**Coverage:** 143 of 143 labeled mandatory requirements assigned to exactly one owning milestone.

### M1A — Project and environment foundation

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| NFR-033 | § 25.4 Security, line 1943 | Content Security Policy restricts scripts, connections, frames, and image sources to required origins. | `Not started` | — | — | — | — |
| NFR-034 | § 25.4 Security, line 1944 | No secret or service-role key appears in a browser bundle. | `Not started` | — | — | — | — |
| NFR-035 | § 25.4 Security, line 1945 | Dependency, static analysis, and secret scanning run in CI. | `Not started` | — | — | — | — |

### M1C — Responsive content renderer

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-010 | § 8.2 Global shell, line 318 | Header contains Trolley wordmark and, when signed in, a compact Circles/account control. | `Not started` | — | — | — | — |
| FR-011 | § 8.2 Global shell, line 319 | During active play, navigation is minimized to prevent accidental exit. | `Not started` | — | — | — | — |
| FR-012 | § 8.2 Global shell, line 320 | Browser Back or closing with an unsubmitted choice does not corrupt progress; submitted answers remain saved. | `Not started` | — | — | — | — |
| FR-013 | § 8.2 Global shell, line 321 | A progress indicator shows `Warm-up 2 of 4` or `Question 6 of 10`, not a faux moral score. | `Not started` | — | — | — | — |
| FR-014 | § 8.2 Global shell, line 322 | All core interactions work at 320 CSS pixels and on desktop widths. | `Not started` | — | — | — | — |
| FR-045A | § 9.3 Self answers, line 476 | Every initial actionable dilemma choice card renders its immutable action-first `shortLabel` and factual consequence-oriented `fullLabel`; the accessible name includes both. Compact post-choice surfaces may use the short label alone as defined in Section 8.5. | `Not started` | — | — | — | — |
| FR-045B | § 9.3 Self answers, line 477 | The two full labels for a dilemma must be comparable in length, specificity, grammatical structure, and emotional force. They state concrete outcomes without moral adjectives, arguments, inferred motives, euphemisms, or “good person” framing. | `Not started` | — | — | — | — |
| FR-045C | § 9.3 Self answers, line 478 | Direct play and both invited-play columns use the exact same versioned short/full label pairs. Option-order randomization moves each pair intact and preserves its semantic option code. | `Not started` | — | — | — | — |

### M2A — Guest entry and warm-ups

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-001 | § 4.2 Eligibility, line 148 | Before beginning, a visitor must confirm: **“I am 16 or older.”** | `Not started` | — | — | — | — |
| FR-002 | § 4.2 Eligibility, line 149 | A visitor who does not confirm may not play or accept an invitation. | `Not started` | — | — | — | — |
| FR-003 | § 4.2 Eligibility, line 150 | The age confirmation is a self-attestation, not identity verification. | `Not started` | — | — | — | — |
| FR-020 | § 9.1 Guest sessions and identity, line 450 | Starting direct play creates a cryptographically random guest ID stored in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie and a matching server record. | `Not started` | — | — | — | — |
| FR-021 | § 9.1 Guest sessions and identity, line 451 | Guest progress autosaves after every submitted answer. | `Not started` | — | — | — | — |
| FR-022 | § 9.1 Guest sessions and identity, line 452 | A guest can resume on the same browser for 30 days. | `Not started` | — | — | — | — |
| FR-023 | § 9.1 Guest sessions and identity, line 453 | A guest can see their current result without giving an email. | `Not started` | — | — | — | — |
| FR-030 | § 9.2 Warm-up assignment, line 462 | Every fresh self-play receives exactly four questions selected from the bank of ten. | `Not started` | — | — | — | — |
| FR-031 | § 9.2 Warm-up assignment, line 463 | Assignment balances coverage across the population while preventing duplicate dimensions in one run where possible. | `Not started` | — | — | — | — |
| FR-032 | § 9.2 Warm-up assignment, line 464 | The assignment, order, copy version, and response are immutable after submission. | `Not started` | — | — | — | — |
| FR-033 | § 9.2 Warm-up assignment, line 465 | Replaying through another Circle reuses the player’s completed warm-up and self answers for the same launch set. | `Not started` | — | — | — | — |
| FR-034 | § 9.2 Warm-up assignment, line 466 | A partially completed player resumes the same assigned warm-ups and question order. | `Not started` | — | — | — | — |

### M2B — Direct dilemma play

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-040 | § 9.3 Self answers, line 470 | A player may submit exactly one final self answer per dilemma version in the launch set. | `Not started` | — | — | — | — |
| FR-041 | § 9.3 Self answers, line 471 | The UI permits at most one change during a five-second change window; the database stores initial choice, final choice, whether changed, and timing. | `Not started` | — | — | — | — |
| FR-042 | § 9.3 Self answers, line 472 | After lock, a self answer cannot be edited. | `Not started` | — | — | — | — |
| FR-043 | § 9.3 Self answers, line 473 | The answer operation uses an idempotency key so retries cannot create duplicate votes. | `Not started` | — | — | — | — |
| FR-044 | § 9.3 Self answers, line 474 | A self answer counts once in global aggregates regardless of how many circles the user joins. | `Not started` | — | — | — | — |
| FR-045 | § 9.3 Self answers, line 475 | Guest answers count provisionally; suspicious or duplicate runs may be excluded by an explicit `aggregate_eligible` flag without deleting the user’s result. | `Not started` | — | — | — | — |
| FR-046 | § 9.3A Decision timing, line 482 | Every newly actionable dilemma choice group displays a count-up timer beginning at `0:00`. The direct-player label is **Thinking time**; invited labels are **Your time** and **Prediction time**. The timer updates at least once per second but is not a countdown and imposes no limit or penalty. | `Not started` | — | — | — | — |
| FR-047 | § 9.3A Decision timing, line 483 | Timing begins only after the scenario, both short/full label pairs, and enabled choice-card controls reach first stable visible render. AI checkpoint latency, image loading needed to prevent layout shift, authentication work, and transition animation time before the controls are usable are excluded. | `Not started` | — | — | — | — |
| FR-048 | § 9.3A Decision timing, line 484 | Each timer stops on the first valid selection for its choice group. `response_ms` records first stable render to initial selection. For a self answer, `finalized_ms` separately records first stable render to immutable final lock; the visible timer remains stopped during the five-second change window and never restarts after a change. | `Not started` | — | — | — | — |
| FR-049 | § 9.3A Decision timing, line 485 | Timer starts are idempotent and persisted. Refresh, navigation recovery, or a duplicate tab must not reset a running timer; the earliest valid start and first valid lock win. Elapsed wall-clock time continues while the tab is backgrounded. The client submits the displayed elapsed duration and the server validates it against the persisted presentation start and server lock time before storage. If timing cannot be recovered or validated, the answer remains valid and timing is stored as `null`, never fabricated as zero. Decision timing is not used in V1 scoring, prediction accuracy, moral language, personality labels, or friend/Circle comparisons; it may support the factual Personal timing note in Section 11.1. | `Not started` | — | — | — | — |

### M2C — Recovery and AI-disabled completion

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| NFR-010 | § 25.2 Reliability, line 1920 | Submitted locked answers survive refresh, duplicate requests, client retry, and ordinary serverless cold starts. | `Not started` | — | — | — | — |

### M3A — Sealed AI predictions

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| AIR-001 | § 14.5 Sealing and immutability, line 935 | Predictions are created server-side and never accepted from the client. | `Not started` | — | — | — | — |
| AIR-002 | § 14.5 Sealing and immutability, line 936 | Store player/run ID, dilemma version, predicted option, confidence, reason codes, model ID, prompt version, creation time, checkpoint, and a canonical payload hash. | `Not started` | — | — | — | — |
| AIR-003 | § 14.5 Sealing and immutability, line 937 | Once sealed, a prediction row cannot be updated. Corrections require a new prediction version that is not used for an already-started run. | `Not started` | — | — | — | — |
| AIR-004 | § 14.5 Sealing and immutability, line 938 | The app server must verify the prediction timestamp precedes the server timestamp recording first render of the relevant dilemma. | `Not started` | — | — | — | — |
| NFR-011 | § 25.2 Reliability, line 1921 | Gameplay remains completable when OpenAI or email delivery is unavailable. | `Not started` | — | — | — | — |

### M3B — Scoring and deterministic results

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| CR-001 | § 11.5 No personality quiz, line 740 | No result screen may name or imply a player “type.” | `Not started` | — | — | — | — |
| CR-002 | § 11.5 No personality quiz, line 741 | No overall moral score or compatibility percentage may be calculated. | `Not started` | — | — | — | — |
| CR-003 | § 11.5 No personality quiz, line 742 | All interpretive sentences must map to an enumerated, testable rule over stored answers. | `Not started` | — | — | — | — |
| CR-004 | § 11.5 No personality quiz, line 743 | The interface must offer **Why am I seeing this?** with the underlying questions/answers for every observation. | `Not started` | — | — | — | — |

### M3C — Personal and Humanity experience

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-110 | § 9.8 Result unlocks, line 546 | Personal results unlock after all ten self answers. | `Not started` | — | — | — | — |
| FR-113 | § 9.8 Result unlocks, line 549 | Whole-population Humanity percentages display at 20 aggregate-eligible self answers per dilemma. | `Not started` | — | — | — | — |
| FR-114 | § 9.8 Result unlocks, line 550 | Warm-up or relationship segment percentages display at 100 aggregate-eligible answers in the segment and 20 in each displayed option cell. | `Not started` | — | — | — | — |
| FR-115 | § 9.8 Result unlocks, line 551 | If a threshold is not met, use **“Not enough answers yet”** and do not infer or approximate. | `Not started` | — | — | — | — |
| FR-116 | § 9.8 Result unlocks, line 552 | Global and segment results remain hidden from a player until that player’s corresponding self answer is locked. The final Humanity tab shows only completed questions. | `Not started` | — | — | — | — |
| FR-120 | § 12.6 Sharing constraints, line 811 | Share actions may create result cards containing the player’s own chosen display name, aggregate score, and approved non-sensitive copy. | `Not started` | — | — | — | — |
| FR-121 | § 12.6 Sharing constraints, line 812 | A public share card must never contain another person’s name, email, exact answer, or Circle membership without that person’s explicit share action. | `Not started` | — | — | — | — |
| FR-124 | § 12.6 Sharing constraints, line 815 | Public Humanity Board and per-dilemma Open Graph cards may be shared freely because they contain no personal data or choice direction. Personal Pair/Circle result URLs remain authenticated and unguessable; they are not public bearer links. | `Not started` | — | — | — | — |

### M4A — Verified identity and guest claim

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-024 | § 9.1 Guest sessions and identity, line 454 | Creating a Circle, sending an invitation, cross-device access, and email notifications require verified email authentication. | `Not started` | — | — | — | — |
| FR-025 | § 9.1 Guest sessions and identity, line 455 | Claiming a guest run must be atomic and idempotent. A run can be claimed by only one verified account. | `Not started` | — | — | — | — |
| FR-026 | § 9.1 Guest sessions and identity, line 456 | If a verified account already has answers for the same question-set and dilemma versions, claim does not overwrite them. The user keeps the earlier locked answers and the duplicate guest run is marked non-counting for aggregates. | `Not started` | — | — | — | — |
| FR-027 | § 9.1 Guest sessions and identity, line 457 | V1 uses passwordless email authentication; no password creation is required. | `Not started` | — | — | — | — |
| FR-028 | § 9.1 Guest sessions and identity, line 458 | Email addresses are never displayed to other players. | `Not started` | — | — | — | — |

### M4B — Invitations and token lifecycle

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-050 | § 9.4 Invitations, line 489 | V1 supports two first-class invitation channels: `email` and `claimable_link`. The inviter chooses the channel deliberately. | `Not started` | — | — | — | — |
| FR-051 | § 9.4 Invitations, line 490 | Sending the first invitation creates the inviter’s Personal Circle for this question set if absent. | `Not started` | — | — | — | — |
| FR-052 | § 9.4 Invitations, line 491 | Each invitation has a random high-entropy token; only its hash is stored. | `Not started` | — | — | — | — |
| FR-053 | § 9.4 Invitations, line 492 | Every token is bound to circle, subject, question-set version, and channel. An email token is also bound to normalized recipient email; a claimable link is bound to the first verified account that successfully accepts it. | `Not started` | — | — | — | — |
| FR-054 | § 9.4 Invitations, line 493 | Invitation states are `pending`, `started`, `completed`, `declined`, `revoked`, or `expired`. | `Not started` | — | — | — | — |
| FR-055 | § 9.4 Invitations, line 494 | Email invitations expire after 30 days. Claimable links expire after 7 days. An expired invitation may be replaced by a new one. | `Not started` | — | — | — | — |
| FR-056 | § 9.4 Invitations, line 495 | A recipient who authenticates with a different email sees no subject answers and is asked to use the invited address or request a new invitation from the sender. | `Not started` | — | — | — | — |
| FR-057 | § 9.4 Invitations, line 496 | The owner may revoke a pending or started invitation. Revocation prevents new access but does not erase self answers the recipient already gave. | `Not started` | — | — | — | — |
| FR-058 | § 9.4 Invitations, line 497 | The owner may send at most one system email reminder for an email invitation, no sooner than 48 hours after the original invite, and never after completion, decline, revocation, or expiry. Trolley does not message a claimable-link recipient before they accept. | `Not started` | — | — | — | — |
| FR-059 | § 9.4 Invitations, line 498 | A verified user may create at most 20 new invitations across both channels per rolling 24 hours and 100 per rolling 30 days. Server-side abuse controls may impose stricter limits. | `Not started` | — | — | — | — |
| FR-060 | § 9.4 Invitations, line 499 | Duplicate pending invitations to the same normalized email and Circle are blocked; the UI offers the eligible reminder instead. | `Not started` | — | — | — | — |
| FR-061 | § 9.4 Invitations, line 500 | The invitation email must identify the inviter by their chosen display name, explain why the recipient was chosen, state the time commitment, and link to privacy information. | `Not started` | — | — | — | — |
| FR-062 | § 9.4 Invitations, line 501 | The inviter never sees whether an email was opened or how often the page was viewed. | `Not started` | — | — | — | — |
| FR-063 | § 9.4 Invitations, line 502 | An email invitation requires recipient email, a 1–40 character owner-facing label, and one relationship label: `Partner`, `Family`, `Close friend`, `Friend`, `Work`, `School`, or `Other`. | `Not started` | — | — | — | — |
| FR-064 | § 9.4 Invitations, line 503 | A claimable link requires no recipient email. Its owner-facing label and relationship label are optional; after claim, the owner may complete them without changing locked pair data. The claimant’s verified display name remains the identity shown in the Pair result. | `Not started` | — | — | — | — |
| FR-065 | § 9.4 Invitations, line 504 | A subject may have at most three unclaimed, live claimable links at once. Each link is single-use, individually revocable, and visibly shows its expiry. | `Not started` | — | — | — | — |
| FR-066 | § 9.4 Invitations, line 505 | First successful verified acceptance wins a claimable-link race atomically. Later attempts see **“This challenge has already been claimed.”** and no subject data. | `Not started` | — | — | — | — |
| FR-067 | § 9.4 Invitations, line 506 | The claimable-link creation screen states: **“Anyone with this link can claim it. Send it directly to the person you intend. It expires in 7 days and can be revoked until claimed.”** | `Not started` | — | — | — | — |
| FR-068 | § 9.4 Invitations, line 507 | Claimable-link acceptance does not require owner approval. Once claimed, the owner sees the verified user’s display name and can remove them under the ordinary Circle rules. | `Not started` | — | — | — | — |
| FR-069 | § 9.4 Invitations, line 508 | On supported devices, the primary post-result action for a claimable link opens the native share sheet; fallback actions are **Copy private link** and **Send by email**. | `Not started` | — | — | — | — |
| FR-070 | § 9.5 Invitation acceptance and passwordless authentication, line 512 | Email links must land on an interstitial confirmation page rather than directly consuming a single-use sign-in token. | `Not started` | — | — | — | — |
| FR-071 | § 9.5 Invitation acceptance and passwordless authentication, line 513 | The user explicitly taps **Accept and continue** to exchange the server-held token/OTP and establish a session. This avoids automated email-security scanners consuming the link. | `Not started` | — | — | — | — |
| FR-072 | § 9.5 Invitation acceptance and passwordless authentication, line 514 | Accepting creates or signs into the account, records circle membership, and redirects to the correct play state. | `Not started` | — | — | — | — |
| FR-073 | § 9.5 Invitation acceptance and passwordless authentication, line 515 | Acceptance is idempotent; reopening the link while signed in goes to the active or completed pairing. | `Not started` | — | — | — | — |
| FR-074 | § 9.5 Invitation acceptance and passwordless authentication, line 516 | If a link is expired or used on another account, show a safe recovery path without exposing the invited email in full. | `Not started` | — | — | — | — |
| FR-075 | § 9.5 Invitation acceptance and passwordless authentication, line 517 | A bound email recipient or verified claimant can decline without creating a public status; the inviter sees only `Declined`. An anonymous visitor to an unclaimed link cannot put it into a terminal state—the owner must revoke it. | `Not started` | — | — | — | — |
| FR-076 | § 9.5 Invitation acceptance and passwordless authentication, line 518 | Before acceptance, both channels state: **“When you both finish, you and [name] will be able to see each other’s ten answers, your prediction of [name], the AI’s prediction of [name], and your agreement count.”** | `Not started` | — | — | — | — |
| FR-077 | § 9.5 Invitation acceptance and passwordless authentication, line 519 | Email acceptance verifies that the authenticated email matches the invitation. Claimable-link acceptance permits any eligible verified account and binds the invitation to that account in the same transaction. | `Not started` | — | — | — | — |
| FR-078 | § 9.5 Invitation acceptance and passwordless authentication, line 520 | A verified user cannot claim their own link or create a second membership in the same Circle. | `Not started` | — | — | — | — |
| FR-079 | § 9.5 Invitation acceptance and passwordless authentication, line 521 | A claimable link must not reveal more safe preview data than an email invitation before acceptance; neither channel exposes subject answers before the two required round choices lock. | `Not started` | — | — | — | — |
| FR-123 | § 12.6 Sharing constraints, line 814 | The product does not request address-book access. | `Not started` | — | — | — | — |
| PR-015 | § 13.2 Named circle-sharing consent, line 842 | The inviter sees the same mutual-pair visibility disclosure immediately before creating either invitation type; creation records the subject’s acceptance. The recipient accepts it separately under `FR-076`. Pair visibility is therefore symmetric and disclosed to both participants, not inferred from general Circle consent. | `Not started` | — | — | — | — |
| NFR-012 | § 25.2 Reliability, line 1922 | A failed email does not create a second membership or duplicate invitation when retried. | `Not started` | — | — | — | — |

### M5A — Invited two-column play

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-100 | § 9.7 Reuse across circles, line 539 | If an invited player already completed the exact question-set version, the system reuses their self answers rather than asking them to vote again. | `Not started` | — | — | — | — |
| FR-101 | § 9.7 Reuse across circles, line 540 | Before reuse, show the player that their prior choices will remain locked and will be used in this comparison. | `Not started` | — | — | — | — |
| FR-102 | § 9.7 Reuse across circles, line 541 | The player must still make fresh friend predictions about the new subject. | `Not started` | — | — | — | — |
| FR-103 | § 9.7 Reuse across circles, line 542 | If a dilemma’s semantic or visual version changed materially, it is a new version and requires a new self answer in a future set; V1 does not mix versions. | `Pending visual production` | — | — | — | — |
| AIR-005 | § 14.5 Sealing and immutability, line 939 | A friend comparison always uses the subject’s original eligible sealed prediction. | `Not started` | — | — | — | — |

### M5B — Mutual Pair result and recursive loop

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-085 | § 9.6 Circle rules, line 530 | One completed member unlocks that member’s named Pair result with the subject. | `Not started` | — | — | — | — |
| FR-111 | § 9.8 Result unlocks, line 547 | Pair results unlock only after all ten friend predictions for that pair. | `Not started` | — | — | — | — |
| PR-010 | § 13.2 Named circle-sharing consent, line 837 | Pair participants can see the progressive subject reveal after each two-column round locks. After Pair completion, both can see each other’s ten named self answers, the friend and AI subject-prediction records, and the agreement count. This symmetric visibility must be disclosed before acceptance. | `Not started` | — | — | — | — |
| PR-016 | § 13.2 Named circle-sharing consent, line 843 | Either person may stop before Pair completion. After mutual answers have been revealed they cannot be made unseen; leaving/removal ends future application access and aggregate use according to the deletion rules but the disclosure must not promise retroactive secrecy. | `Not started` | — | — | — | — |

### M6A — Circle depth and consent

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-080 | § 9.6 Circle rules, line 525 | Each verified user has at most one Personal Circle per question set and is its immutable subject. | `Not started` | — | — | — | — |
| FR-081 | § 9.6 Circle rules, line 526 | Only the owner can send invitations into their Personal Circle in V1. | `Not started` | — | — | — | — |
| FR-082 | § 9.6 Circle rules, line 527 | A user may be a member of any number of other circles. | `Not started` | — | — | — | — |
| FR-083 | § 9.6 Circle rules, line 528 | Circle membership is never transitive and circles never merge automatically. | `Not started` | — | — | — | — |
| FR-084 | § 9.6 Circle rules, line 529 | Joining Lance’s Circle does not reveal the identities, emails, named answers, or pair results of other members by default. | `Not started` | — | — | — | — |
| FR-086 | § 9.6 Circle rules, line 531 | Three completed predictors unlock circle-level aggregates. The subject is not counted as a predictor. | `Not started` | — | — | — | — |
| FR-087 | § 9.6 Circle rules, line 532 | Five completed predictors unlock question-level human consensus observations; only statistically/factually true observations may render. | `Not started` | — | — | — | — |
| FR-088 | § 9.6 Circle rules, line 533 | A member can leave. Their friend predictions stop appearing in future Circle aggregates, but their own self answers remain in de-identified Humanity totals unless they delete their account. | `Not started` | — | — | — | — |
| FR-089 | § 9.6 Circle rules, line 534 | An owner can remove a member with the same result as leaving. | `Not started` | — | — | — | — |
| FR-090 | § 9.6 Circle rules, line 535 | There is no hard visible Circle-size limit. Rate limits and anti-abuse controls apply to invitations. | `Not started` | — | — | — | — |
| FR-112 | § 9.8 Result unlocks, line 548 | Circle aggregates unlock at three completed predictors and display `n` prominently. | `Not started` | — | — | — | — |
| PR-011 | § 13.2 Named circle-sharing consent, line 838 | Circle-wide named answers are off by default. | `Not started` | — | — | — | — |
| PR-012 | § 13.2 Named circle-sharing consent, line 839 | A member may explicitly opt in to **“Let members of this Circle see my name beside my predictions.”** Consent is per Circle, revocable, and not bundled with acceptance. | `Not started` | — | — | — | — |
| PR-013 | § 13.2 Named circle-sharing consent, line 840 | Revocation removes named display prospectively; aggregate inclusion remains unless the member leaves or deletes data. | `Not started` | — | — | — | — |
| PR-014 | § 13.2 Named circle-sharing consent, line 841 | Consent records include version, timestamp, and scope. | `Not started` | — | — | — | — |

### M6B — Notifications, sharing, measurement, and administration

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| FR-122 | § 12.6 Sharing constraints, line 813 | Email and single-use claimable links are both first-class V1 invitation paths. Prefer native Web Share immediately after the Pair result; fall back to copying the claimable link or creating an email invitation. | `Not started` | — | — | — | — |

### M7A — Safety, security, and data rights

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| NFR-030 | § 25.4 Security, line 1940 | Follow OWASP guidance for authentication, authorization, injection, CSRF, XSS, SSRF, secrets, and rate limiting. | `Not started` | — | — | — | — |
| NFR-031 | § 25.4 Security, line 1941 | Mutations use CSRF-resistant same-site sessions and origin checks where applicable. | `Not started` | — | — | — | — |
| NFR-032 | § 25.4 Security, line 1942 | All user-visible text fields are length-limited, normalized, escaped, and never rendered as HTML. | `Not started` | — | — | — | — |
| NFR-036 | § 25.4 Security, line 1946 | Rate limits cover guest creation, auth requests, invite preview/acceptance, email sends, answer submission, and AI checkpoint creation. | `Not started` | — | — | — | — |
| NFR-037 | § 25.4 Security, line 1947 | Production admin/service operations require protected server routes and are never exposed through client-supplied roles. | `Not started` | — | — | — | — |
| NFR-038 | § 25.4 Security, line 1948 | Claimable-link tokens are excluded from analytics payloads, outbound referrers, error messages, and Open Graph image URLs. Link preview crawlers may read only the safe preview metadata in Section 12.4; previews never consume, claim, or authenticate the invitation and never echo the token into metadata or asset URLs. | `Not started` | — | — | — | — |
| NFR-040 | § 25.5 Privacy and compliance readiness, line 1952 | Publish plain-language Terms and Privacy pages before collecting production emails. | `Not started` | — | — | — | — |
| NFR-041 | § 25.5 Privacy and compliance readiness, line 1953 | Provide data export and deletion request paths. | `Not started` | — | — | — | — |
| NFR-042 | § 25.5 Privacy and compliance readiness, line 1954 | Document subprocessors and data regions before launch. | `Not started` | — | — | — | — |
| NFR-043 | § 25.5 Privacy and compliance readiness, line 1955 | Do not market the product to under-16 users or knowingly retain their data. | `Not started` | — | — | — | — |
| NFR-044 | § 25.5 Privacy and compliance readiness, line 1956 | Complete a jurisdiction-appropriate privacy/legal review before public marketing; this PRD is product design, not legal advice. | `Not started` | — | — | — | — |

### M7B — Reliability, accessibility, and operations

| Requirement | PRD source | Mandatory behavior | Status | Implementation evidence | Automated evidence | Manual evidence | Deviation |
|---|---|---|---|---|---|---|---|
| NFR-001 | § 25.1 Performance, line 1910 | Landing page Largest Contentful Paint target: ≤2.5 seconds at the 75th percentile on representative mobile traffic. | `Not started` | — | — | — | — |
| NFR-002 | § 25.1 Performance, line 1911 | Interaction to Next Paint target: ≤200 ms at the 75th percentile for local UI transitions. | `Not started` | — | — | — | — |
| NFR-003 | § 25.1 Performance, line 1912 | Answer submission acknowledgement: p95 ≤500 ms excluding network outages and first AI checkpoint preparation. | `Not started` | — | — | — | — |
| NFR-004 | § 25.1 Performance, line 1913 | Approved images are responsive, compressed, lazy-loaded after the next required image, and do not cause layout shift. | `Pending visual production` | — | — | — | — |
| NFR-005 | § 25.1 Performance, line 1914 | Initial JavaScript should exclude result visualizations, Circle management, and other code not needed for landing/first interaction. | `Not started` | — | — | — | — |
| NFR-006 | § 25.1 Performance, line 1915 | Aggregate queries use summary tables/views and do not scan raw response rows per page view. | `Not started` | — | — | — | — |
| NFR-007 | § 25.1 Performance, line 1916 | `/humanity` is statically rendered or safely cached from the public summary view; aggregate refresh regenerates cards asynchronously and never blocks answer writes. | `Not started` | — | — | — | — |
| NFR-013 | § 25.2 Reliability, line 1923 | Provider webhooks and all public mutations are idempotent. | `Not started` | — | — | — | — |
| NFR-014 | § 25.2 Reliability, line 1924 | Target production availability is 99.9% excluding planned maintenance and third-party outages. | `Not started` | — | — | — | — |
| NFR-015 | § 25.2 Reliability, line 1925 | Daily encrypted database backups and tested point-in-time recovery are enabled before public launch. | `Not started` | — | — | — | — |
| NFR-020 | § 25.3 Accessibility, line 1929 | Meet WCAG 2.2 AA for all core play, authentication, invitation, and result flows. | `Not started` | — | — | — | — |
| NFR-021 | § 25.3 Accessibility, line 1930 | Full keyboard operation with logical focus order and visible focus states. | `Not started` | — | — | — | — |
| NFR-022 | § 25.3 Accessibility, line 1931 | Choice and prediction states are never communicated by color alone. | `Not started` | — | — | — | — |
| NFR-023 | § 25.3 Accessibility, line 1932 | Images have authored alt text from Section 17; decorative background treatment is hidden from assistive technology. | `Pending visual production` | — | — | — | — |
| NFR-024 | § 25.3 Accessibility, line 1933 | A screen reader announces question progress, lock state, and reveal result without re-reading the whole page. | `Not started` | — | — | — | — |
| NFR-025 | § 25.3 Accessibility, line 1934 | Respect `prefers-reduced-motion`; reveal suspense uses sequencing, not required motion. | `Not started` | — | — | — | — |
| NFR-026 | § 25.3 Accessibility, line 1935 | Minimum 44 × 44 CSS pixel targets, readable type at 200% zoom, and no horizontal scrolling at 320 CSS pixels. | `Not started` | — | — | — | — |
| NFR-027 | § 25.3 Accessibility, line 1936 | There is no forced countdown. The visible count-up has a static accessible label, is not announced every second by assistive technology, uses no urgency color/sound, and never blocks or penalizes someone who needs more time. | `Not started` | — | — | — | — |

## 5. Release-blocking gate ledger

These are the 27 checks in PRD Section 28.7. A gate is `Verified` only when its underlying requirement rows are verified and the complete release-shaped behavior has direct evidence.

| Gate | PRD line | Release condition | Owner | Status | Evidence | Deviation |
|---|---:|---|---|---|---|---|
| RG-01 | 2142 | A new visitor can finish without email and see a useful Personal result. | M3C | `Not started` | — | — |
| RG-02 | 2143 | A verified completer can send a named email invitation or generate one of at most three live, single-use, seven-day claimable links. | M4B | `Not started` | — | — |
| RG-03 | 2144 | The recipient can authenticate safely and sees no answers before locking predictions. | M4B | `Not started` | — | — |
| RG-04 | 2145 | Email acceptance is address-bound; claimable-link acceptance atomically binds the first eligible verified account without owner approval. | M4B | `Not started` | — | — |
| RG-05 | 2146 | The recipient completes a two-column flow using the same exact question versions, receives progressive reveals, and is offered skippable Sure/Not sure confidence. | M5A | `Not started` | — | — |
| RG-06 | 2147 | Every initial direct and invited choice card shows its action-first short label plus its balanced factual consequence line; compact post-choice surfaces use the short label only and retain access to the complete evidence. | M1C | `Not started` | — | — |
| RG-07 | 2148 | Every dilemma uses one approved setup-only header image that remains unchanged under option-order randomization and does not preview, split, map, or advocate for either choice. | M0B | `Pending visual production` | — | — |
| RG-08 | 2149 | Every newly actionable dilemma choice displays a non-pressuring count-up timer; direct and invited timers stop on first selection, persist through refresh/duplicate tabs, store self/prediction duration, and never affect scoring or block completion. | M5A | `Not started` | — | — |
| RG-09 | 2150 | Pair participants explicitly consent to and receive identical mutual self-answer, prediction, agreement, and relational results; unrelated users cannot access them. | M5B | `Not started` | — | — |
| RG-10 | 2151 | Raw counts remain visible, but all Friend/Circle-versus-AI winner language comes from the frozen surprise-weighted score using pilot rates before 100 production answers. | M3B | `Not started` | — | — |
| RG-11 | 2152 | AI confidence and factual played-the-odds/against-the-crowd states render correctly without implying the AI “read” a person. | M3B | `Not started` | — | — |
| RG-12 | 2153 | Reused self answers do not create duplicate Humanity votes. | M5A | `Not started` | — | — |
| RG-13 | 2154 | Three completed predictors unlock only aggregated Circle data. | M6A | `Not started` | — | — |
| RG-14 | 2155 | Named circle-wide answers remain off until explicit per-Circle consent. | M6A | `Not started` | — | — |
| RG-15 | 2156 | AI predictions for every eligible round are proven sealed before render. | M3A | `Not started` | — | — |
| RG-16 | 2157 | Global AI launch forecasts are independently sealed without pilot-distribution input before production outcome review. | M3A | `Not started` | — | — |
| RG-17 | 2158 | Model failure does not block the game or falsify the score. | M3A | `Not started` | — | — |
| RG-18 | 2159 | Phase 0 has 100+ respondents, at least six 40/60–60/40 dilemmas, no dilemma beyond 75/25, a passing always-majority simulation, reviewed pairwise correlations/redundancy debrief, and versioned pilot base rates. | M0A | `Not started` | — | — |
| RG-19 | 2160 | The finalized launch set—The Lever, Someone You Love, The Scholarship Bet, The Old Secret, Your Animal or a Stranger, Only One Dream, The Masterpiece, The Privacy Switch, Keep the Lesson, and Let AI Decide—and all ten approved setup-only images pass Section 17 testing/review. | M0B | `Pending visual production` | — | — |
| RG-20 | 2161 | Result text comes only from approved deterministic rules. | M3B | `Not started` | — | — |
| RG-21 | 2162 | Global and segment results respect minimum sample sizes. | M3C | `Not started` | — | — |
| RG-22 | 2163 | `/humanity` and its static share cards expose only non-directional outcomes while the set is published and full results only after retirement. | M3C | `Not started` | — | — |
| RG-23 | 2164 | One-reminder and invitation rate limits work under concurrency. | M4B | `Not started` | — | — |
| RG-24 | 2165 | Age confirmation, privacy, terms, data export, deletion, and abuse paths exist. | M7A | `Not started` | — | — |
| RG-25 | 2166 | RLS/authorization test matrix passes with no cross-circle leaks. | M7A | `Not started` | — | — |
| RG-26 | 2167 | Core E2E, accessibility, browser, load, backup, and recovery checks pass. | M7B | `Not started` | — | — |
| RG-27 | 2168 | Production domain, sending domain, SPF, DKIM, DMARC, monitoring, alerts, and rollback controls are verified. | M7B | `Not started` | — | — |

## 6. Coverage and reconciliation checks

- Labeled mandatory requirements discovered in PRD Version 1.3: **143**.
- Labeled requirements assigned to an owning milestone: **143**.
- Mandatory non-ID contract rows: **20**.
- Release-blocking gates: **27**.
- Duplicate labeled requirement owners: **0 by construction**.
- Unowned labeled requirements: **0**.
- Visual items remain explicitly pending until the separate visual-production contract and assets are approved.

Before every milestone handoff, run a ledger check that fails if any current PRD requirement ID or Section 28.7 gate is missing, duplicated, or assigned no owner. Re-run the extraction whenever the PRD version changes.

## 7. Approved deviations and decisions

| Decision ID | Date | PRD version | Affected rows | Approved by | Decision and rationale |
|---|---|---|---|---|---|
| — | — | — | — | — | No deviations recorded |

## 8. Release sign-off

| Sign-off | Owner | Status | Evidence/date |
|---|---|---|---|
| Product contract reconciled | Product owner | `Not started` | — |
| Content pilot and launch set approved | Product/content owner | `Not started` | — |
| Visual production approved | Product/design owner | `Pending visual production` | — |
| Security and privacy review complete | Assigned reviewer | `Not started` | — |
| Reliability/accessibility/operations complete | Engineering owner | `Not started` | — |
| Production release authorized | Product owner | `Not started` | — |

A release decision is valid only when every mandatory requirement, contract row, and release gate is `Verified` or has an explicit PRD-backed `N/A — approved` disposition.
