# AI Trolley Study Runner

This directory isolates the AI-choice study from the production game. The full
method and authorization boundaries are in `experiment-spec.md`.

## Plumbing pilot

The frozen v3 plumbing pilot contains 48 fresh requests:

- two current model IDs routed through a frozen allowlist of compatible
  zero-retention providers, using native JSON-schema output for GPT and a
  forced named tool call for Claude;
- one High Stakes and one Social Stakes dilemma;
- ten endorsed-choice samples and two player-forecast samples per model and
  dilemma; and
- exact 50/50 option-order counterbalancing in both arms.

The pilot does not access Supabase, Vercel, Resend, production player data, or
the production application.

## Commands

Prepare or refresh the public catalog snapshots and exact manifest:

```sh
pnpm study:ai:prepare
```

Run focused tests and inspect the manifest without credentials or model calls:

```sh
pnpm study:ai:test
pnpm study:ai:dry-run
```

Run the authenticated, no-cost key and provider preflight:

```sh
pnpm study:ai:preflight
```

The actual pilot has four independent gates: `--execute`, the exact frozen
confirmation phrase, an exact 48-call ceiling, and an exact $5 runner ceiling.
It will not start with missing or different values:

```sh
pnpm study:ai:pilot -- \
  --confirm=run-48-response-plumbing-pilot-v3 \
  --max-calls=48 \
  --max-spend-usd=5
```

The command deliberately requires that exact v3 phrase before any paid request
is sent.

`OPENROUTER_API_KEY` lives in the repository's ignored, mode-600 `.env.local`.
The study scripts load that file through Node's `--env-file` flag; they never
print the key. Raw response logs are written under `runs/`, which is ignored.
The runner is append-only and resumes by deterministic logical sample key.

## Safety behavior

- Dry-run is the default non-spending path.
- General provider fallback is disabled; each model is restricted to its frozen
  allowlist of compatible zero-retention providers and frozen maximum prices.
- Structured JSON is required and parsed strictly.
- Refusals and invalid outputs are preserved as outcomes, not retried.
- Only rate limits, eligible server errors, timeouts, and network failures are
  retried, with a maximum of three attempts.
- Every successful response must include `usage.cost` and the expected provider.
- The run stops on the call ceiling, total spend ceiling, per-response cost
  ceiling, provider mismatch, missing cost, or manifest-integrity failure.
- The key is never written to the run log.

## Pilot history

- v1 stopped before producing a model response because its direct-Anthropic
  provider pin conflicted with the requested zero-data-retention policy.
- v2 completed, but Claude was 0/24 schema-valid through Amazon Bedrock when it
  was forced through the same JSON-schema response format as GPT. GPT was 24/24
  valid through Azure.
- v3 froze a model-specific output strategy. GPT remained on JSON schema;
  Claude used a forced named tool call. The rerun was 48/48 valid. Aggregate
  operational results are in `analysis/plumbing-pilot-v3-summary.md`.

One `OPENROUTER_API_KEY` funds and authenticates every configured model. Adding
the later 10–12-model panel is a frozen configuration and compatibility task,
not a new credential integration.
