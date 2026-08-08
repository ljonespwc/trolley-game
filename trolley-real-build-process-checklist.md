# Trolley Real-Build Process Checklist

This checklist tracks the path from the Golden Three prototype review to the
complete local Trolley build. It does not replace the PRD, Build Plan, or Build
Ledger.

## 1. Gameplay review — In progress

- Walk through the intended experience from entry through Circles.
- Discuss and approve changes to warm-ups, dilemma play, timing, reveals,
  results, invitations, invited play, Pair results, and Circle mechanics.
- Record decisions before editing the PRD.
- Completed decision set as of PRD v1.4:
  - High Stakes and Social Stakes mode names, framing, ordered ten-question sets.
  - Equal direct mode selection and mode-bound invitations/Circles.
  - Shared versioned warm-up profile reused across modes.
  - Mode-isolated AI decision inputs, base rates, forecasts, and results.
  - Prominent post-completion other-mode action.
- Still open: the remaining gameplay review Lance wants to conduct before the
  first real implementation milestone is authorized.

## 2. Update the PRD — Completed for Version 1.4

- Incorporated the approved two-mode/content/shared-warm-up decisions.
- Replaced the obsolete single-mode ten-question set with the exact two-mode
  launch content.
- Added the placeholder-only local-build boundary and deferred final art.
- Rechecked requirement coverage, terminology, journeys, data boundaries,
  tests, and release gates.
- A later gameplay decision may create Version 1.5 before implementation.

## 3. Reconcile supporting documents — Completed for Version 1.4

- Updated the Build Plan, Build Ledger, visual-assets boundary, and build-handoff
  method to match PRD v1.4.
- Ledger coverage is 159 of 159 labeled requirements and 30 release gates.
- Local functional milestones may use placeholders and explicit scoring
  fixtures; the two pilots and final-art manifest remain public-release gates.

## 4. Complete local infrastructure — Not started

- Install and start an approved Docker-compatible runtime.
- Start and verify the local Supabase stack.
- Confirm local database, authentication, storage, and email development paths.
- Keep cloud resources and deployment out of scope unless separately approved.

## 5. Hand off the real build — Not started

- Give the building agent the revised repository instructions and overall goal.
- Execute one authorized milestone at a time in the same continuing build
  session where practical.
- Require verification, evidence, a clean commit, and a review stop after each
  meaningful phase.
- Treat `prototype/golden-three` as a reference branch, not product authority.
