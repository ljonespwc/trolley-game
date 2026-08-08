# Milestone handoff — M1B Data, authorization, and content foundation

- Status: Verified
- PRD version: 1.5
- Commit or build: M1B checkpoint commit containing this record
- Environment: local Supabase stack and Next.js repository at `/Users/lancejones/Desktop/Trolley Game`
- User-visible outcome demonstrated: no product journey was added; the protected data/content foundation now loads the exact two draft modes and shared warm-up bank, while unauthorized content, gameplay, social, and invitation records fail closed
- Automated checks and results: `pnpm db:verify` recreated the database, applied migrations `20260808000000` and `20260808010000`, seeded 2 sets/10 warm-ups/20 dilemmas, and passed 36 pgTAP assertions; six strict draft/atomic-lock contract tests and the complete `pnpm check` checkpoint passed August 8, 2026
- Schema checks: all 33 required public tables have RLS; canonical run/answer and live-invitation uniqueness, lifecycle checks, required lookup indexes, immutable published content, content hashes, and service-only token/email boundaries were exercised
- Manual journeys and results: representative anonymous, verified owner, active predictor, unrelated user, and service-role database paths were inspected; published content was the only anonymous content surface, members saw only their allowed Circle shell/membership, unrelated users saw neither, and application roles could not select raw invitations or guest credentials
- Content administration: `scripts/seed-content.ts` validates the typed M0A catalog, refuses to overwrite published or retired sets, writes only draft records, and appends an administrative audit event
- Ledger rows updated: M1B, CT-09, CT-13, CT-14, and PR-001
- Deviations approved: none
- Open blockers: none for M1B; final publication, independent pilots, and approved artwork remain M0B gates
- Next milestone authorized: M1C under the complete local-build kickoff
