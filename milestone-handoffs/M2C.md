# Milestone handoff — M2C Recovery and AI-disabled completion

- Status: Verified
- PRD version: 1.5
- Commit or build: M2C checkpoint commit containing this record
- Environment: local Next.js 16.3 application, local Supabase/Postgres, desktop Chrome, and 320px mobile Chrome at `/Users/lancejones/Desktop/Trolley Game`
- User-visible outcome demonstrated: a guest can interrupt direct play, recover the same canonical question/draft/timer, finish all ten exact choices, and receive a mode-specific ten-row decision trail from the current browser without entering an email address
- AI-disabled behavior: completion creates no prediction row and renders **AI prediction unavailable** plus an explicit statement that no accuracy score exists; provider absence never blocks the answer trail or fabricates a denominator
- Completion boundary: service-role-only `complete_direct_run_without_ai` requires exactly ten canonical responses, serializes by run, preserves the first completion timestamp on retry, sets the run to completed, and refreshes the signed guest's 30-day result window
- Factual result: each row shows only exact mode content and the player's locked short label; valid timings are displayed descriptively, invalid timings say unavailable, and fastest/slowest timing appears only with at least eight valid durations and makes no confidence, personality, or moral inference
- Automated checks and results: `pnpm test:m2c` passed 11 pgTAP assertions plus desktop recovery and 320px result Playwright journeys; `pnpm db:verify`, `pnpm test:m2b`, `pnpm test:m2a`, `pnpm test:m1c`, `pnpm check`, and `pnpm scan:deps` passed August 8, 2026
- Recovery evidence: desktop Chrome restored question six after refresh, browser Back, and close/reopen; an offline lock showed an honest safe-retry message and succeeded with the retained idempotency key after reconnection; two tabs reconciled to the first canonical lock and both advanced
- Result evidence: desktop asserted ten decision rows, AI-unavailable copy, absence of email input, and reload persistence; 320px asserted no horizontal overflow and no serious/critical axe findings
- React review: network exceptions are caught at all three client mutation boundaries; provisional selection stays locally immediate, while server reconciliation remains authoritative and timer output is deterministic at hydration
- Verified-only boundary: the result states that cross-device saving, invitations, and notifications remain unavailable until verified sign-in exists; none is simulated or made a condition of result access
- Traceability correction: NFR-010 moved from M2C to M5A because its direct half is now proven but its same mandatory sentence also covers the not-yet-built invited atomic lock
- Ledger rows updated: M2C, FR-012, FR-023; NFR-010 ownership corrected without changing product behavior
- Deviations approved: none
- Open blockers: none for M2C
- Next milestone authorized: M3A under the complete local-build kickoff
