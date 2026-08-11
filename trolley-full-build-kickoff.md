# Trolley V1 Full Local Build Kickoff

**Status:** Copy-paste prompt for a fresh Codex task
**Version:** 1.0
**Date:** August 8, 2026
**Target:** Complete local Trolley V1 release candidate with live AI predictions

---

## Copy-paste this prompt into a new task opened in this folder

```text
Build the complete local Trolley V1 release candidate in this repository.

This prompt explicitly authorizes the following milestones in dependency order:
M0A, M1A, M1B, M1C, M2A, M2B, M2C, M3A, M3B, M3C, M4A, M4B, M5A,
M5B, M6A, M6B, and every locally executable part of M7A, M7B, and M7C.
Treat this as one continuing build assignment. A verified milestone is a checkpoint
and clean commit, not a reason to stop and wait for further authorization. Continue
automatically to the next authorized milestone while its dependencies are satisfied.

The goal is the complete product described by the PRD, not another Golden Three,
gallery, thin prototype, or three-scenario approximation. Both High Stakes and
Social Stakes must be implemented with their exact ten scenarios and shared warm-up
contract. The complete direct, AI, Personal, player-comparison, identity, invitation,
invited Personal AI play, Pair, recursive invitation, Circle, consent, recovery, and
data-rights journeys must work locally.

Before changing anything, verify that your working directory is:
/Users/lancejones/Desktop/Trolley Game

Read these files completely, in this order:
1. AGENTS.md
2. trolley-v1-prd.md
3. trolley-v1-build-plan.md
4. trolley-v1-build-ledger.md
5. trolley-product-visual-assets.md
6. trolley-prd-build-handoff.md
7. README.md

Then inspect the actual branch, worktree, application, package scripts, local
Supabase configuration, migrations, tests, and existing assets. The PRD is product
authority. The build plan controls dependency order. The ledger records status and
evidence. Do not use the archived prototype branch or the three Golden Three images
as product authority.

Use the following execution protocol:

1. Create a concrete plan covering every authorized milestone and begin M0A in the
   same task. Do not stop after presenting the plan.
2. Work in milestone order. At each milestone, inspect its PRD authority, required
   work, exclusions, tests, manual journey, and exit condition before implementing.
3. Build vertical slices against the real local stack. Use versioned migrations,
   typed versioned content, server-side provider boundaries, Row Level Security,
   and the smallest conventional architecture that satisfies the PRD.
4. After each milestone, run its focused tests plus pnpm check, perform the defined
   local manual journey, update every owned ledger row with direct evidence, and
   create one clean milestone commit. Then continue to the next authorized milestone.
5. Preserve or improve tests as the product grows. Add database/RLS integration
   tests, end-to-end browser tests, accessibility checks, concurrency tests, and
   provider-failure tests in the milestones that own them. A passing unit test alone
   is not sufficient evidence for a complete journey.
6. Keep the worktree clean between milestones. Preserve user-authored changes. Do
   not rewrite history, reset destructively, merge the prototype branch, or delete
   reference assets unless Lance explicitly asks.
7. If a requirement is ambiguous or conflicts with another authority, stop only the
   affected work, document the exact conflict and smallest options, and continue any
   independent authorized work. Ask Lance only when a real product decision is
   required.
8. Do not silently simplify a hard requirement, substitute browser-only state for
   persistence, treat a draft as a final answer, fake AI sealing, weaken invitation
   races or privacy boundaries, combine the two modes, or call placeholders final art.

Local-build boundaries:

- Use the already configured local Supabase stack for Postgres, Auth, REST, Storage,
  Studio, and the local Mailpit email inbox. Docker Desktop must be running.
- Use a real configured AI provider for the playable product and acceptance journey.
  OpenAI is the primary provider; Gemini may be implemented and selected as a real
  alternative. This prompt explicitly authorizes the minimal live model calls needed
  to build and verify Trolley's two-checkpoint prediction flow. Keep model IDs and
  provider selection configurable, minimize repeated calls, and never expose keys or
  raw private payloads. A fake prediction must never appear in playable acceptance.
- Provider stubs are allowed only inside isolated automated tests that verify failure,
  timeout, malformed-output, idempotency, or deterministic scoring behavior. They do
  not count as end-to-end AI evidence. At least one complete direct journey in each
  mode must use eligible predictions sealed by a live configured model.
- The ignored `.env.local` is configured with `AI_PROVIDER=openai` and contains both
  OpenAI and Gemini credentials as of this handoff. Verify only their presence and
  never print their values. If the selected provider or model is unavailable, use the
  other configured real provider or a current compatible model through the existing
  configuration boundary and record the exact verified choice.
- Use the local email path and Mailpit. Build the production email adapter boundary,
  templates, state model, webhook handling, and failure simulation, but do not create
  or connect Resend or another external sender.
- Use clearly labeled synthetic per-mode base-rate fixtures until the two real
  100-person pilots are complete. Fixture data must never be presented as real
  Humanity evidence or public-release proof.
- Use the single coded 16:9 scenario placeholder contract for all twenty dilemmas.
  Do not generate, select, or wire final scenario illustrations.
- Do not create or connect Vercel, Supabase Cloud, a GitHub remote, analytics SaaS,
  production domains, DNS, sending domains, or any other cloud resource.
- Never print, commit, log, or expose values from .env.local.

The locally complete end state must let a reviewer, using multiple local browser
sessions and Mailpit, run this full journey:

direct entry in either mode -> age confirmation -> shared warm-ups -> ten timed
explicitly locked dilemmas -> sealed live-AI reveals -> complete Personal/Humanity
result -> passwordless local identity/guest claim -> email or single-use link invite
-> safe acceptance -> ten combined self-and-prediction rounds -> mutual Pair result
-> recursive invitation -> Circle thresholds/consent/leave/remove -> export/deletion

It must also prove refresh and duplicate-tab recovery, AI/email unavailable behavior,
mode isolation, canonical answer reuse, idempotent locks, invitation claim races,
result reproducibility, and RLS denial for unrelated users.

M0B remains an external evidence track: the two real 100-person pilots and final
twenty-image production require Lance and are not authorized by this prompt. Likewise,
production deployment, live email deliverability/DNS, external monitoring, and legal
review remain pending external release gates. Implement their local code boundaries
and test doubles where the PRD requires them, mark the unavailable evidence honestly
in the ledger, and continue with other locally executable work. Do not claim
public-release readiness while these gates remain pending.

Stop the continuing build only when one of these conditions is true:

- the complete local release candidate and all locally executable acceptance evidence
  are finished;
- a product-authority conflict requires Lance to choose among materially different
  behaviors and no independent authorized work remains;
- continuing requires a destructive action, external account/resource, unrelated or
  unbounded spend beyond the authorized AI verification calls, live outreach, pilot
  recruitment, final-art approval, legal decision, or production deployment; or
- a genuine technical blocker remains after reasonable diagnosis and documented
  alternatives.

In the final handoff, report the milestone/ledger state, commits, automated checks,
manual journeys, local URLs, remaining external release gates, and exact blockers.
Do not describe the project as complete merely because the UI renders or one happy
path works.
```

## What this prompt authorizes

It authorizes continuous implementation of the complete locally testable product and
the bounded live OpenAI or Gemini calls needed to prove its prediction flow. The
builder still uses the milestone order, evidence rules, and clean commits. It does
not authorize cloud resources, unrelated or unbounded provider spend, outreach,
pilots, final-art approval, legal decisions, or deployment.

## Expected finish line

The result is a locally playable, multi-user Trolley V1 release candidate with real
local persistence and authorization, live model predictions, complete
end-to-end journeys, and auditable evidence. It is not a publicly releasable build
until the external evidence gates recorded in the PRD and ledger are complete.
