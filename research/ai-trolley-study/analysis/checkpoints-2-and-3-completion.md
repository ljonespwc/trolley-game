# Trolley AI Study — Checkpoints 2 and 3 Completion

**Status:** Complete
**Completed:** August 23, 2026
**Stop boundary:** Before finding ranking, report writing, visual design, quote selection, or additional scenario rendering

## Completed work

- Ran the seven report-analysis modules against frozen, read-only sources.
- Generated eighteen deterministic machine-readable outputs plus an independent
  validation receipt in `generated/full-analysis-v1/`.
- Reconciled 48,000 original choice responses, 6,000 expected-player
  responses, 720 rationale responses, and 16,000 reasoning-treatment
  responses.
- Produced the quantitative synthesis in
  `checkpoint-2-quantitative-analysis.md`.
- Produced the bounded qualitative rationale synthesis in
  `checkpoint-3-rationale-analysis.md`.
- Updated `answer-ledger.md` with answered and inconclusive question groups.
- Created eight unranked candidate finding cards with evidence,
  counterexamples, and limitations.

## Validation evidence

- `pnpm study:ai:report:analyze` — passed.
- `pnpm study:ai:report:validate` — passed.
- Deterministic regeneration — byte-identical across two consecutive runs.
- Pooled SQLite integrity — passed.
- All three reasoning SQLite integrity checks — passed.
- Eighteen generated output hashes — verified.
- Seventeen generated CSV row-count contracts — verified.
- Source SQL reconciliation for counts, self-crowd metrics, order effects, and
  treatment cost — passed.
- `pnpm lint` — passed.
- `pnpm typecheck` — passed.
- `pnpm study:ai:test` — 34 tests passed.
- `pnpm check` — 127 tests passed, 4 skipped; production build and all scans
  passed.
- Untracked report-artifact secret scan — passed.
- `git diff --check` — passed.

Final generated artifact hashes:

| Artifact | SHA-256 |
| --- | --- |
| `analysis-summary.json` | `3766211a31e8646544d3b615eebac541f6416f662b4b615b5168b2fd8896353a` |
| `manifest.json` | `92f82f5103d92038856490180cc3a185165ecaeed80096aa9dcb980bb7c248f6` |
| `validation.json` | `1f473df90803d9993b0e1e9df850428abe46bb667b85d97dec695d895bee3049` |

## Tooling note

The bundled analysis Python environment includes pandas and NumPy but not the
Jupyter execution packages required for a new validated notebook. Rather than
installing dependencies or creating an unexecuted notebook, this checkpoint
uses deterministic TypeScript runners with Node's read-only SQLite API. The
generated CSV and JSON outputs remain directly inspectable and reproducible.

## Preserved boundaries

- The existing scenario proof is byte-identical to the reviewed Checkpoint 1
  version (`6b027e5f7f17b35151b4c56a4471716731af9f2337b21fc771c496fbae2fde11`).
- No model calls, paid spend, production reads or writes, browser automation,
  push, deployment, or public publication occurred.
- No quantitative rationale-principle claims were made because independent
  double coding is incomplete.
- No candidate finding has been scored or assigned a report tier.
