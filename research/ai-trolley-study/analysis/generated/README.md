# Generated Report Evidence

Files in this directory are deterministic, reviewable derivatives of frozen
study evidence. Do not edit generated JSON or HTML by hand.

## Checkpoint 1 outputs

- `scenario-atlas-v1.json` — twenty complete scenario packets containing
  canonical content, approved image metadata, twelve-model original-panel
  results, model expectations of players, order effects, and the separate
  GPT/Claude reasoning comparison.
- `scenario-atlas-v1-validation.json` — source hashes, row counts, integrity
  checks, content reconciliation, and matrix-completeness evidence.

The representative rendered proof is written to
`../../report/scenario-proof-the-doctor.html` from the same generated atlas
entry.

## Checkpoints 2 and 3 outputs

`full-analysis-v1/` contains the deterministic quantitative and rationale-audit
derivatives:

- `analysis-summary.json` — headline scope, panel, self-crowd, reasoning,
  compute, robustness, and rationale-audit metrics;
- CSV evidence tables for panel cells, dilemmas, models, feature profiles,
  pairwise distances, reasoning effects, compute, fresh controls, and rationale
  audit/index data;
- `manifest.json` — SHA-256 and byte count for every generated analysis output;
  and
- `validation.json` — independent source, integrity, join, row-count, hash,
  SQL-reconciliation, and atlas-recalculation checks.

Regenerate and validate with:

```sh
pnpm study:ai:report:analyze
pnpm study:ai:report:validate
```

The rationale keyword index is an exploratory retrieval aid. It is not a
validated principle-coding result.

## Focused Checkpoint 4B outputs

`focused-meta-analysis-v1/` contains the deterministic model-group,
own-versus-AI-predicted-human, U.S. frontier, model-pair, and moral-consensus
tables used by the focused meta-analysis. Its manifest records the current
Scenario Atlas and frozen feature-codebook hashes.

Regenerate and independently validate the headline calculations with:

```sh
pnpm study:ai:meta:analyze
pnpm study:ai:meta:validate
```

## Generation contract

- Read frozen SQLite sources in read-only mode.
- Reconcile exact scenario IDs, versions, text, choices, and content hashes.
- Verify every approved image file against its catalog SHA-256.
- Preserve terminal and valid denominators.
- Keep original-panel and reasoning-treatment results structurally separate.
- Convert canonical choices only through the frozen A/B mappings.
- Use source completion timestamps rather than wall-clock generation time so
  unchanged inputs produce byte-identical outputs.
- Record hashes for every source database and generated artifact.
- Fail closed on missing cells, duplicate cells, unexpected models, incomplete
  option-order balance, or content mismatch.

## Current evidence sources

- `runs/ai-trolley-pooled-v1/study.sqlite`
- `runs/ai-trolley-reasoning-treatment-v4/study.sqlite`
- `runs/ai-trolley-reasoning-expansion-new-v1/study.sqlite`
- `runs/ai-trolley-reasoning-expansion-topup-v1/study.sqlite`
- `snapshots/scenarios.master-v2.json`
- `src/content/catalog.ts`
- `public/assets/scenarios/review/*.png`
