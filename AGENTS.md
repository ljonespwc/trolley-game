# Trolley V1 Working Agreement

## Start here

Read these files completely before changing product behavior:

1. `trolley-v1-prd.md` — product authority
2. `trolley-v1-build-plan.md` — milestone sequencing and execution authority
3. `trolley-v1-build-ledger.md` — requirement status and evidence
4. `trolley-product-visual-assets.md` — visual-production direction
5. `trolley-prd-build-handoff.md` — implementation and evidence protocol
6. `trolley-release-playbook.md` — commit, staging, production, and rollback procedure

When Lance starts a complete build using `trolley-full-build-kickoff.md`,
read that file as the explicit authorization envelope for the named milestones.

If these sources conflict, the PRD wins. Surface the conflict before changing
state. Work only on explicitly authorized milestones. A normal assignment stops
at its milestone exit. The full-build kickoff explicitly authorizes its listed
milestones as one continuing sequence: checkpoint, verify, update the ledger,
commit, and continue until the kickoff's stop condition is reached.

## Hosted-development boundary

- Do not create or link a Vercel project, Supabase Cloud project, GitHub remote,
  transactional-email sender, analytics project, or other cloud resource
  without explicit authorization.
- Normal development runs the Next.js application locally against the separate
  hosted staging Supabase project and the staging Resend configuration. Do not
  use production data, production database keys, or unrestricted production
  email delivery for development.
- Docker Desktop, local Supabase, and Mailpit are not workstation prerequisites.
  The committed local-stack and pgTAP harness remains available only for an
  explicitly chosen disposable verification runner; never point reset-based
  tests at staging or production.
- `.env.local` is ignored and contains hosted-staging service values, fresh
  local-only application secrets, a recipient allowlist, and no production
  database credentials. Vercel cannot pull sensitive values back in plaintext;
  replace redacted values through the approved secret source.
- Keep the Supabase CLI unlinked by default. Link an explicitly named
  non-production project only for an authorized migration operation, then
  unlink it again.
- The complete-build authorization uses a real OpenAI or Gemini provider for
  playable AI predictions. Provider selection remains explicit and server-side,
  keys remain local, and live calls are kept to the PRD's bounded checkpoints.
- Test stubs may exercise failures and deterministic contracts, but mocked
  predictions are not acceptable end-to-end gameplay evidence.
- Never print, commit, log, or expose secret values.

## Provider tooling priority

- Use the fastest supported programmatic surface first for cloud work: an
  installed provider connector/API, then the provider CLI, then direct SQL or
  HTTP where the repository already has an approved pattern.
- For Supabase schema, migration, RLS-policy, function, table, Auth, and data
  diagnostics, use the Supabase connector/API, Supabase CLI, or a scoped SQL
  query. Do not browse the Supabase dashboard merely to inspect state that can
  be read programmatically.
- Use the Vercel CLI/API for deployments, environment metadata, logs, domains,
  and project state; GitHub CLI/API for repository state; and the Resend API for
  domains, email events, and webhooks whenever those surfaces support the task.
- Chrome or another interactive browser is a last resort. Use it only when the
  provider exposes no adequate programmatic operation, an interactive
  authorization or billing confirmation is unavoidable, or Lance explicitly
  requests visual dashboard work.
- Before opening a provider dashboard, state the specific API/CLI capability
  gap that requires browser use. Do not default to Chrome because a provider
  tab is already authenticated or open.

## Engineering rules

- Keep the solution simple, lovable, and complete for the authorized milestone.
- Use Next.js App Router, TypeScript, server-side provider boundaries, versioned
  migrations, and versioned content.
- Read the relevant local Next.js guidance in `node_modules/next/dist/docs/`
  before using framework APIs that may have changed.
- Run focused milestone tests and `pnpm check` before every milestone checkpoint.
- Update only the ledger rows owned by the authorized milestone, with direct
  evidence.
- Follow `trolley-release-playbook.md` whenever Lance asks to commit, push,
  stage, deploy, promote, release, or roll back a change. Its approval phrases
  are authoritative; a commit request alone does not authorize a push or
  deployment.


<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
