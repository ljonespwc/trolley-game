# Trolley

Trolley is a browser-based social prediction game: choose High Stakes or Social
Stakes, make ten difficult choices, then discover whether someone who knows you
can predict those choices better than AI can.

The repository is currently local-only. The PRD remains the product authority;
this scaffold does not indicate that content, visual, pilot, or release gates
have passed. The complete local build uses coded scenario placeholders until a
final illustration direction and twenty-image manifest are approved.

## Fresh-agent full build

Open a new Codex task in this folder and paste the prompt from
[`trolley-full-build-kickoff.md`](trolley-full-build-kickoff.md). That prompt
authorizes the complete locally executable build as a sequence of verified,
committed milestones, including bounded live OpenAI or Gemini prediction calls.
Pilots, final art, cloud resources, unrelated provider spend, legal review, and
deployment remain outside its authority.

## Local prerequisites

- Node.js 20.9 or newer
- pnpm
- Supabase CLI
- A Docker-compatible runtime for the local Supabase stack

## Application

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open <http://localhost:3000>.

`.env.local` is ignored. Keep real provider credentials and local service keys
there only. `AI_PROVIDER` selects `openai` or `gemini`; `AI_ENABLED=false`
exercises the honest provider-unavailable path without introducing a playable
mock provider.

Generate unique values for `APP_SESSION_SECRET`, `INVITE_TOKEN_PEPPER`,
`RECIPIENT_EMAIL_SECRET`, and `RATE_LIMIT_PEPPER`. These application secrets
must not reuse the Supabase service-role credential or secrets from another app.

## Local Supabase

The local database does not require a Supabase account or cloud project.

```bash
pnpm db:start
pnpm db:status
pnpm db:stop
```

`pnpm db:start` prints the local API URL, anon key, service-role key, Studio
URL, and local email-inbox URL. Put only the required local values in
`.env.local`; never commit that file.

The Trolley local profile runs Postgres, Auth, REST, Storage, Studio, and the
development email inbox. Realtime, Supabase Edge Runtime, and Supabase's local
analytics/log stack are intentionally disabled because V1 assigns those jobs to
ordinary asynchronous application flows, Next.js server boundaries, and a
later analytics-provider decision.

Local service URLs:

- Application: <http://127.0.0.1:3000>
- Supabase API: <http://127.0.0.1:54321>
- Supabase Studio: <http://127.0.0.1:54323>
- Mailpit: <http://127.0.0.1:54324>

The application email adapter uses Mailpit's local SMTP listener on port 54325.
It never sends outside the machine.

Hosted application email uses the existing Resend account through the server-only
adapter. `EMAIL_PROVIDER=resend` requires `RESEND_API_KEY` and
`RESEND_WEBHOOK_SECRET`; non-production environments also require an explicit
comma-separated `EMAIL_RECIPIENT_ALLOWLIST`. Supabase Auth email remains a
separate custom-SMTP configuration for hosted staging. Do not put Resend values
in public variables or commit them.

## Verification

```bash
pnpm check
```

The checkpoint suite runs lint, TypeScript, unit tests, the production build,
client-bundle secret detection, and a tracked-file secret scan. Dependency
auditing is available separately because it may require registry access:

```bash
pnpm scan:deps
```

Bounded provider smoke checks are opt-in and never print credentials or raw
payloads:

```bash
pnpm test:live:ai
pnpm test:live:email
```

The canonical typed catalog is the content authoring source. Its production-safe
SQL migration is generated and checked mechanically:

```bash
pnpm content:migration:write  # after an intentional catalog edit; review the SQL diff
pnpm content:migration:check  # fails when catalog and migration drift
```

The database reset smoke applies every committed migration from empty with SQL
seeding disabled, then verifies the exact V1 content bootstrap. This proves that
a hosted database does not depend on the TypeScript convenience seed:

```bash
pnpm db:smoke
```

Database verification performs that migration-only reset, then runs every pgTAP
schema, lifecycle, scoring, and authorization suite:

```bash
pnpm db:verify
```

Database lint fails on every unexpected warning or error. Two exact
`plpgsql_check` false positives caused by transaction-scoped temporary tables
are documented and narrowly acknowledged by the wrapper:

```bash
pnpm db:lint
```

For visual and results review, this command resets the local database, seeds the
versioned content, and stores 25 durable synthetic High Stakes respondents (250
locked answers):

```bash
pnpm db:reset:review
```

`pnpm db:seed` remains a local-only draft refresh from the same validated source;
it is not part of the hosted bootstrap. The 25 respondents are a reproducible local review baseline derived from the
explicitly non-pilot fixture rates. They unlock the 20-answer comparison UI but
must not be described as pilot, production, or population evidence. Ordinary
milestone tests continue to use `pnpm db:reset:seeded`, which intentionally
starts without player responses; rerun `pnpm db:reset:review` afterward when a
test reset replaces the review database.
