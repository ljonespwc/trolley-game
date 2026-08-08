# Milestone handoff — M1A Project and environment foundation

- Status: Verified
- PRD version: 1.5
- Commit or build: M1A checkpoint commit containing this record
- Environment: local Next.js 16.3 application and eight-service Supabase stack at `/Users/lancejones/Desktop/Trolley Game`
- User-visible outcome demonstrated: the local foundation starts reproducibly, serves the application with security headers, resets its versioned database path, sends only to local Mailpit, and exposes explicit live or disabled AI/email provider states
- Automated checks and results: frozen `pnpm install`; `pnpm check` for lint, type-check, unit tests, production build, client-bundle secret scan, and tracked-file secret scan; `pnpm scan:deps` with no known vulnerabilities; `pnpm db:smoke` applied migration `20260808000000`; all passed August 8, 2026
- Provider checks: configured OpenAI reached the provider but returned `429 credit_balance_exhausted`; the authorized alternative `gemini-3.1-flash-lite` passed the bounded live sentinel test and is selected in ignored `.env.local`; explicit AI-disabled and email-disabled smokes also passed
- Manual journeys and results: local app returned HTTP 200 at `http://127.0.0.1:3000`; Supabase API, Studio, Mailpit, and SMTP were available at ports 54321, 54323, 54324, and 54325; Mailpit contained the non-sensitive message `Trolley local email smoke` for `reviewer@trolley.local`; response headers contained the expected CSP and security policies
- Ledger rows updated: M1A, CT-12, NFR-033, NFR-034, and NFR-035
- Deviations approved: none
- Open blockers: OpenAI account credits are exhausted, but the configured real Gemini provider satisfies the local live-provider boundary; pilots, final art, cloud resources, legal review, and deployment remain external gates
- Next milestone authorized: M1B under the complete local-build kickoff
