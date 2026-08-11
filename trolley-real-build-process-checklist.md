# Trolley Real-Build Process Checklist

This checklist tracks the path from the Golden Three prototype review to the
complete local Trolley build. It does not replace the PRD, Build Plan, or Build
Ledger.

## 1. Gameplay review — Complete for PRD Version 1.5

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
- Completed gameplay decision set incorporated in PRD v1.5:
  - Freely revisable provisional selections and one explicit same-screen lock.
  - One Thinking time counter that continues until commitment; no second timer or five-second change window.
  - Superseded by PRD v1.15: invited play keeps only the friend’s own choices, but uses the complete Personal warm-up, AI checkpoint, reveal, and result experience before Pair.
  - Exact-version prior answers are reused automatically; ten matching answers open the Pair comparison immediately.
  - Complete single-player AI/Personal/Humanity payoff without sharing.
  - The actual AI score creates the friend challenge, with a score-free availability fallback.
  - Honest invitation progress separates email delivery and link-share actions from claimed, started, and completed lifecycle states.
  - The relational payoff unlocks only when the invited player completes.
- No gameplay decision currently blocks the complete local build. Any later
  product change must update the PRD first and then be reconciled into the plan
  and ledger.

## 2. Update the PRD — Completed for Version 1.5

- Incorporated the approved two-mode/content/shared-warm-up decisions.
- Replaced the obsolete single-mode ten-question set with the exact two-mode
  launch content.
- Added the placeholder-only local-build boundary and deferred final art.
- Replaced the prototype's first-selection/five-second mechanic across UI,
  timing, persistence, schema, recovery, and tests.
- Added the invited Personal AI contract, complete solo payoff,
  score-powered invitation, and evidence-honest invitation lifecycle.
- Rechecked requirement coverage, terminology, journeys, data boundaries,
  tests, and release gates.

## 3. Reconcile supporting documents — Completed for Version 1.5

- Updated the Build Plan, Build Ledger, visual-assets boundary, and build-handoff
  method to match PRD v1.5.
- Ledger coverage and release-gate counts are regenerated from PRD v1.5 and
  recorded in the ledger.
- Local functional milestones may use placeholders and explicit scoring
  fixtures; the two pilots and final-art manifest remain public-release gates.

## 4. Complete local infrastructure — Completed August 8, 2026

- Installed and started Docker Desktop.
- Started and verified the lean local Supabase stack.
- Confirmed local Postgres, authentication, REST, storage, Studio, and Mailpit paths.
- Synchronized the ignored `.env.local` with the running local Supabase instance.
- Disabled unused local Realtime, Edge Runtime, and analytics/log services.
- Keep cloud resources and deployment out of scope unless separately approved.

## 5. Hand off the real build — Ready August 8, 2026

- Use the copy-paste prompt in `trolley-full-build-kickoff.md` from a fresh task
  opened in this repository.
- The prompt explicitly authorizes the complete locally executable milestone
  sequence while retaining one-milestone-at-a-time implementation.
- Require verification, ledger evidence, and a clean commit at each checkpoint;
  the agent continues automatically unless a kickoff stop condition is reached.
- Treat `prototype/golden-three` as a reference branch, not product authority.
