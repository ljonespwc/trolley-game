# Trolley V1 Working Agreement

## Start here

Read these files completely before changing product behavior:

1. `trolley-v1-prd.md` — product authority
2. `trolley-v1-build-plan.md` — milestone sequencing and execution authority
3. `trolley-v1-build-ledger.md` — requirement status and evidence
4. `trolley-product-visual-assets.md` — visual-production direction
5. `trolley-prd-build-handoff.md` — implementation and evidence protocol

When Lance starts a complete local build using `trolley-full-build-kickoff.md`,
read that file as the explicit authorization envelope for the named milestones.

If these sources conflict, the PRD wins. Surface the conflict before changing
state. Work only on explicitly authorized milestones. A normal assignment stops
at its milestone exit. The full-build kickoff explicitly authorizes its listed
milestones as one continuing sequence: checkpoint, verify, update the ledger,
commit, and continue until the kickoff's stop condition is reached.

## Local-first build boundary

- The application is developed and tested locally until Lance explicitly
  authorizes a hosted environment.
- Do not create or link a Vercel project, Supabase Cloud project, GitHub remote,
  transactional-email sender, analytics project, or other cloud resource
  without explicit authorization.
- Local Supabase is the intended database, authentication, storage, and email
  environment. It runs through the Supabase CLI and a local Docker-compatible
  runtime.
- The complete-build authorization uses a real OpenAI or Gemini provider for
  playable AI predictions. Provider selection remains explicit and server-side,
  keys remain local, and live calls are kept to the PRD's bounded checkpoints.
- Test stubs may exercise failures and deterministic contracts, but mocked
  predictions are not acceptable end-to-end gameplay evidence.
- Never print, commit, log, or expose secret values.

## Engineering rules

- Keep the solution simple, lovable, and complete for the authorized milestone.
- Use Next.js App Router, TypeScript, server-side provider boundaries, versioned
  migrations, and versioned content.
- Read the relevant local Next.js guidance in `node_modules/next/dist/docs/`
  before using framework APIs that may have changed.
- Run focused milestone tests and `pnpm check` before every milestone checkpoint.
- Update only the ledger rows owned by the authorized milestone, with direct
  evidence.


<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
