# Milestone handoff — M2A Guest entry and shared warm-ups

- Status: Verified
- PRD version: 1.5
- Commit or build: M2A checkpoint commit containing this record
- Environment: local Next.js 16.3 application, local Supabase/Postgres, and Chrome at `/Users/lancejones/Desktop/Trolley Game`
- Superseded August 9, 2026: a new guest now starts directly from a title-screen mode card, receives one immutable four-question assignment from the independently versioned ten-question warm-up bank, autosaves every response, resumes the same prompt after refresh or duplicate-tab use, and reuses the completed product profile when entering the other mode
- Identity and session boundary: the browser holds a signed high-entropy credential in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie; the database stores only its SHA-256 hash and a rolling 30-day expiry; age remains a self-attestation rather than identity verification
- Assignment behavior: one anchor plus three population-balanced oblique questions are selected with least-used random tie-breaking, no duplicate dimension where possible, configured exclusion-pair avoidance, randomized AB/BA presentation, and stable assignment provenance
- Data guarantees: service-role-only fixed-search-path RPCs use advisory locks and idempotency keys; exact-set runs are canonical per guest and set; assignment and submitted response rows are immutable; a new bank version creates a new profile without rewriting old provenance
- Automated checks and results: `pnpm test:m2a` passed 24 pgTAP assertions, four assignment/credential unit tests, and the desktop plus 320px Playwright journey; `pnpm db:verify`, `pnpm test:m1c`, `pnpm check`, and `pnpm scan:deps` passed August 8, 2026
- Current manual journey: Chrome starts from the selected mode card without an interstitial, completes all four warm-ups with Saved acknowledgements, resumes the same canonical next prompt after reload or duplicate-tab use, reaches the first AI checkpoint, and starts the other mode at its visible AI-locking checkpoint with no repeated warm-ups
- React review: the interactive boundary is limited to `WarmupFlow`; eligibility, session resolution, assignment, persistence, and route-state selection remain server-side, and question IDs key the client component so local provisional state cannot bleed into the next assignment
- Scope boundary: M2A stops before any provisional dilemma selection, locked self answer, AI prediction, or result; the ready screen states that choices unlock in M2B rather than simulating gameplay in browser state
- Traceability correction: FR-023 moved from M2A to M2C because guest result access cannot exist before direct completion; FR-033 moved from M2A to M5A because invited Personal entry must prove current-bank profile and exact-set answer reuse
- Ledger rows updated: M2A, FR-001, FR-002, FR-003, FR-005, FR-006, FR-020, FR-021, FR-022, FR-030, FR-031, FR-032, FR-034, FR-035, FR-036, FR-038; FR-023 and FR-033 ownership corrected without changing product behavior
- Deviations approved: none
- Open blockers: none for M2A
- Next milestone authorized: M2B under the complete local-build kickoff
