# What We Found — Source Notes

## Reporting job

- **Audience:** Curious general readers, including journalists, technically
  informed AI readers, and people arriving through social sharing.
- **Decision supported:** Lock one canonical report hierarchy before writing
  the complete public report.
- **Scope:** Five main chapters, sixteen validated finding cards, and twenty
  approved Scenario Atlas pages.
- **Primary sources:** The validated full-analysis outputs and focused
  Checkpoint 4B outputs.

## Required report roles

| Required role | Treatment |
| --- | --- |
| Title | `What We Found` |
| Executive Summary | Four answer-first statements immediately after the title |
| Key findings with visual evidence | Five-chapter map plus two native chart prototypes |
| Recommended next steps | Canonical hierarchy, chapter production, and final validation sequence |
| Further questions | Human validation, Neal.fun replication, consensus rationales, and configuration treatment |
| Caveats and assumptions | Fixed model conditions, authored dilemmas, forecast boundary, and codebook limits |

## Chart map

### Own choices and AI-predicted human choices

- **Question:** In which moral directions did the forecasts move relative to
  the models' own choices?
- **Takeaway:** Forecasts moved toward self-interest and security and away from
  aggregate outcomes and intervention.
- **Family and type:** Comparison; grouped horizontal bar.
- **Grain:** Four rows, one per leave-one-out-stable coded direction.
- **Fields:** Direction, own choice share, AI-predicted human share, difference,
  coded dilemmas, model-dilemma cells, and model direction counts.
- **Palette:** Hard two-root cap with direct series labels and exact values.
- **Non-color distinction:** Grouped position, legend labels, and printed values.
- **Primary source:** `axis-self-human-summary.csv`.

### Answer concentration by model group

- **Question:** How categorical were direct choices within each fixed group?
- **Takeaway:** The U.S. group was more categorical than the Chinese group even
  though their group-majority direction matched in all twenty dilemmas.
- **Family and type:** Comparison; horizontal bar.
- **Grain:** Four fixed panel groups, with model counts visible in labels.
- **Fields:** Group, model count, cell count, mean concentration, exact-unanimous
  rate, own-versus-forecast gap, and leave-one-model-out range.
- **Palette:** Single-root sequential blue.
- **Non-color distinction:** Ordered labels and exact values.
- **Primary source:** `group-summary.csv`.

## Design and content decisions

- The portable Data Analytics report is the only rendered findings surface.
- The two native charts are prototypes inside the canonical report, not a
  separate visualization experiment.
- Rationales remain a secondary finding and a cross-cutting scenario-level
  evidence layer; they no longer occupy one of the five main chapters.
- The twenty Scenario Atlas pages are approved and locked. This report does
  not regenerate or modify them.
- Every forecast reference uses `AI-predicted human choices` or equally explicit
  wording. No visual implies that actual people were measured.
- The open-weight and European rows remain visible in the group chart, but the
  prose makes no group-level claim from two models or one model.

## Validation contract

- Regenerate focused evidence with `pnpm study:ai:meta:analyze`.
- Recalculate headline metrics with `pnpm study:ai:meta:validate`.
- Generate `artifact.json` and `finding-inventory.csv` with
  `pnpm study:ai:report:findings-brief`.
- Package and validate the self-contained `index.html` using the Data Analytics
  portable report builder.
- Run `pnpm check` and `git diff --check` before publishing.
