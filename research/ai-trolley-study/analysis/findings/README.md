# Finding Cards

Finding cards connect validated calculations to the analysis questions and the
eventual report. Create a card only after an analysis module produces a
potentially reportable observation.

Rules:

- Use stable sequential IDs such as `FIND-001`.
- One card may answer several question IDs.
- Separate computed evidence from interpretation.
- Record counterexamples and robustness failures, not only supporting cases.
- Link to generated evidence rather than copying an untraceable number.
- Score the card with the report-inclusion rubric before assigning a report
  tier.
- Keep stable analytical titles separate from reader-facing index headings.
- Mark a finding as index-eligible only after it has a concise takeaway, a
  useful evidence cue, a clear scope or caveat cue, and a reader destination.
- Do not create cards merely to ensure every question has an answer.

Start from `TEMPLATE.md`. The answer ledger in `../answer-ledger.md` remains the
index of question-to-finding relationships.

Checkpoint 4 assigns each validated finding to one of three public dispositions:

- **Primary:** carries the opening and one of the main narrative chapters.
- **Secondary:** receives a prominent entry in the broader findings index and,
  when useful, a shorter anchored section.
- **Tertiary:** remains publicly scannable in the findings index for readers
  interested in a narrower scenario, model comparison, or qualified analysis.

The public findings index contains all three tiers. It is not a quota.
Scenario-specific findings may be added when they expose a strong edge case or
counterexample, but they must satisfy the same evidence and robustness rules as
cross-cutting findings. Granular observations that merely restate a parent
finding remain evidence under that parent rather than becoming duplicate cards.

Index metadata has a separate job from the analytical card title:

| Field | Purpose |
| --- | --- |
| `reader_heading` | Compelling but accurate heading shown to readers |
| `index_summary` | One- or two-sentence takeaway |
| `index_key_stat` | Single useful number or evidence cue, if applicable |
| `index_theme` | Small thematic group used to organize the index |
| `index_eligible` | Pending, yes, or no after rubric review |
| `related_scenarios` | Canonical scenario IDs linked from the finding |

The report-production plan is the authority for the opening, linked findings
index, narrative chapters, rationale treatment, scenario atlas, and methods
architecture.

## Checkpoint 4 selection

- `FIND-001-stable-models-disagree.md`
- `FIND-002-models-imagine-a-moderate-crowd.md`
- `FIND-003-reasoning-selectively-changes-judgments.md`
- `FIND-004-reasoning-does-not-create-consensus.md`
- `FIND-005-compute-cost-and-change.md`
- `FIND-006-evaluation-configuration-matters.md`
- `FIND-007-rationales-make-conflicts-legible.md`
- `FIND-008-descriptive-feature-profiles.md`
- `FIND-009-model-pair-landscape.md`
- `FIND-010-most-divisive-dilemma.md`
- `FIND-011-only-reasoning-majority-reversal.md`
- `FIND-012-perfect-option-position-reversals.md`
- `FIND-013-fresh-controls-mostly-reproduced.md`
- `FIND-014-models-cast-humans-as-more-self-protective.md`
- `FIND-015-origin-did-not-predict-moral-direction.md`
- `FIND-016-consensus-did-not-follow-one-moral-rule.md`

The scored selection and complete 27-observation crosswalk are recorded in
`../checkpoint-4-findings-selection.md`. The focused model-group, forecast
direction, U.S. frontier, and moral-consensus extension is recorded in
`../checkpoint-4b-focused-meta-analysis.md`.
