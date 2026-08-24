# Trolley AI Report — Checkpoint 1

**Status:** Passed
**Completed:** August 23, 2026
**Scope:** Analysis framework, twenty-scenario atlas data, validation, and one
representative rendered proof

## What now exists

- `answer-ledger.md` with current, parked, and prohibited question groups;
- `findings/` with the finding-card rules and template;
- `dilemma-feature-codebook.md` frozen before broad feature analysis;
- `rationale-coding-plan.md` frozen before broad rationale coding;
- `generated/README.md` defining the generated-output contract;
- `scripts/build-report-foundation.ts`, exposed as
  `pnpm study:ai:report:foundation`;
- `generated/scenario-atlas-v1.json` with all twenty scenario packets;
- `generated/scenario-atlas-v1-validation.json` with source hashes and matrix
  checks; and
- `report/scenario-proof-the-doctor.html` as the representative scenario proof.

## Validation result

The generator passed all frozen-source and completeness checks:

| Check | Result |
| --- | ---: |
| Canonical scenarios reconciled | 20 / 20 |
| Approved image hashes matched | 20 / 20 |
| Original-panel model conditions | 12 |
| Original choice cells | 240 |
| Original forecast cells | 240 |
| Original rationale cells | 240 |
| Original option-order cells | 480 |
| Original choice responses | 48,000 terminal / 47,952 valid |
| Original forecast responses | 6,000 terminal / 5,994 valid |
| Original rationale responses | 720 terminal / 719 valid |
| Reasoning-treatment cells | 80 |
| Reasoning-treatment responses | 16,000 terminal / 15,999 valid |
| Reasoning cells with 200 responses | 80 / 80 |
| Reasoning cells with 100/100 option order | 80 / 80 |

The reasoning atlas is the non-overlapping union of the frozen v4 gate, the
fifteen-dilemma expansion, and the five-dilemma top-up. Compatibility smokes are
not included.

## Representative scenario proof

The Doctor was selected because it demonstrates:

- canonical image, scenario, and option presentation;
- a twelve-model table containing a clear panel outlier;
- separate model expectations of player choices without claiming accuracy;
- the separate GPT/Claude direct-versus-reasoning experiment; and
- the text-only model-presentation disclosure.

The proof was visually inspected at desktop and narrow mobile widths using the
installed system Chrome. The scenario content and image reflow at narrow widths;
dense evidence tables retain horizontal scrolling rather than shrinking text to
an unreadable size. This proof establishes the data and presentation structure,
not the final report's visual design.

## Determinism and safety

- A second final generator run produced byte-identical atlas, validation, and
  proof files.
- The generator uses the latest frozen source-completion timestamp and contains
  no wall-clock output.
- Every source database is opened read-only and passes `PRAGMA integrity_check`.
- No model calls, provider spend, production reads, production writes, human
  export, application behavior changes, push, or deployment occurred.

## Checkpoint boundary

Checkpoint 1 stops here. Broad numerical analysis, rationale coding, finding
cards, rubric scoring, report-story selection, full visual production, and
publication remain outside this checkpoint.
