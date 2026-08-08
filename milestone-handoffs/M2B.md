# Milestone handoff — M2B Direct dilemma play

- Status: Verified
- PRD version: 1.5
- Commit or build: M2B checkpoint commit containing this record
- Environment: local Next.js 16.3 application, local Supabase/Postgres, desktop Chrome, and 320px mobile Chrome at `/Users/lancejones/Desktop/Trolley Game`
- User-visible outcome demonstrated: a guest plays one exact mode-bound dilemma at a time, sees the complete setup placeholder/scenario/two-level option cards, may revise a provisional choice freely, watches one calm count-up, and advances only after the visually distinct **Lock it in** action succeeds
- Draft/final boundary: server-persisted increasing draft sequences remain mutable, owner-only, resumable, non-counting, and reveal-free; one advisory-locked idempotent operation creates the canonical immutable self response and the presentation rejects later draft mutation
- Timing behavior: the client marks stable actionability after the complete decision tree receives two animation frames; the earliest server render timestamp wins across tabs; displayed elapsed wall time continues through selection changes, refresh, and backgrounding; lock validates client timing against canonical timestamps and stores null rather than blocking an answer when evidence is invalid
- Canonical answer evidence: first selected option, final option, semantic change count, valid first-selection time, valid final response time, source context, exact dilemma version, lock time, idempotency key, and aggregate eligibility are frozen together
- Automated checks and results: `pnpm test:m2b` passed 30 pgTAP assertions and two complete real-browser runs; High Stakes completed on desktop and Social Stakes completed at 320px; p95 successful-lock acknowledgement stayed at or below 500ms after cold-start exclusion; `pnpm db:verify`, `pnpm test:m2a`, `pnpm test:m1c`, `pnpm check`, and `pnpm scan:deps` passed August 8, 2026
- Concurrency/recovery evidence: pgTAP proves stale draft rejection, earliest render, idempotent retry, first-lock-wins behavior, canonical vote uniqueness, post-lock immutability, invalid-timing nullability, ten-position completion, and cross-mode isolation; Playwright proves refresh and duplicate-tab draft/timer recovery
- Manual journeys and results: desktop Chrome revised question one, reloaded it, opened the same run in a duplicate tab, continued elapsed time while backgrounded, and used keyboard-only selection/commitment; both desktop and 320px runs kept the placeholder stable and reached the ten-answer checkpoint
- Accessibility: the live region announces only draft save and successful lock state; the changing timer text is hidden from repeated assistive announcements and paired with one static no-limit/no-penalty description; 320px axe and overflow checks passed
- React review: one client boundary owns timer and provisional interaction; canonical identity, route state, content lookup, persistence, and lock decisions remain server-side; initial timer output is deterministic to avoid hydration drift
- Scope boundary: M2B creates no AI prediction, reveal, score, invitation, or final result claim; after answer ten it stops at a factual saved-decisions checkpoint for M2C
- Ledger rows updated: M2B, FR-039 through FR-049
- Deviations approved: none
- Open blockers: none for M2B
- Next milestone authorized: M2C under the complete local-build kickoff
