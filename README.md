# Trolley

Trolley is a browser-based social prediction game: choose High Stakes or Social
Stakes, make ten difficult choices, then discover whether someone who knows you
can predict those choices better than AI can.

The production user-testing release is live at <https://trolleygame.com>. The
PRD remains the product authority, and the release checklist still distinguishes
a testable production deployment from final public-launch approval.

## Source of truth

Start with [`AGENTS.md`](AGENTS.md), [`trolley-v1-prd.md`](trolley-v1-prd.md),
and [`trolley-pre-cloud-hardening-plan.md`](trolley-pre-cloud-hardening-plan.md).
The hardening plan contains the current hosted release record and remaining
manual acceptance gates.

## Local prerequisites

- Node.js 20.9 or newer
- pnpm
- Supabase CLI only when performing an explicitly authorized hosted migration

Docker Desktop, local Supabase, and Mailpit are not required.

## Application

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open <http://localhost:3000>.

`.env.local` is ignored. Configure it with the separate hosted staging Supabase
URL and API keys, a domain-restricted Resend key, the staging webhook secret, a
recipient allowlist, and fresh local-only application secrets. Keep
`APP_BASE_URL=http://localhost:3000` and `VERCEL_ENV=preview`. Never substitute
production database keys.

Vercel can populate non-sensitive staging values with
`pnpm dlx vercel env pull .env.local --environment=staging --yes`, but sensitive
variables are deliberately returned redacted. Replace those redacted values
through the approved secret source before starting the app.

Generate unique values for `APP_SESSION_SECRET`, `INVITE_TOKEN_PEPPER`,
`RECIPIENT_EMAIL_SECRET`, and `RATE_LIMIT_PEPPER`. These application secrets
must not reuse the Supabase service-role credential or secrets from another app.

## Hosted development services

Normal development runs the Next.js process on this machine and uses:

- the separate hosted staging Supabase project for database and Auth;
- Resend for application email, restricted to the approved sending domain and
  `EMAIL_RECIPIENT_ALLOWLIST`; and
- the staging Vercel webhook endpoint for signed delivery-state events.

Use the Supabase and Resend dashboards instead of local Studio or Mailpit. Real
emails may leave the machine, so keep the non-production recipient allowlist
narrow. The Supabase CLI is intentionally unlinked during ordinary development;
link staging only for a named migration task and unlink it afterward.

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

The reset-based database and Mailpit end-to-end scripts remain as an isolated
verification harness. They are not part of normal workstation development and
must never run against shared staging or production. Run them only in an
explicitly disposable CI or container runner:

```bash
pnpm db:smoke
```

The full database verification then runs every pgTAP schema, lifecycle, scoring,
and authorization suite:

```bash
pnpm db:verify
```

Database lint fails on every unexpected warning or error. Two exact
`plpgsql_check` false positives caused by transaction-scoped temporary tables
are documented and narrowly acknowledged by the wrapper:

```bash
pnpm db:lint
```

The historical synthetic-results command also belongs only in that disposable
runner because it resets its target database:

```bash
pnpm db:reset:review
```

`pnpm db:seed` is not part of the hosted bootstrap. The 25 respondents are a
reproducible review baseline derived from the explicitly non-pilot fixture
rates. They unlock the 20-answer comparison UI but
must not be described as pilot, production, or population evidence. Ordinary
milestone tests continue to use `pnpm db:reset:seeded`, which intentionally
starts without player responses; rerun `pnpm db:reset:review` afterward when a
test reset replaces the review database.
