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

Checkpoint 4 assigns each validated finding to one of four public dispositions:

- **Lead:** one of the five to seven conclusions in the report opening and main
  narrative.
- **Supporting:** eligible for the broader findings index and, when needed, a
  short anchored finding section.
- **Technical appendix:** useful audit or methodological evidence that would
  overburden the public reading path.
- **Do not report:** weak, redundant, misleading, or caveat-dominated.

The public findings index may contain up to ten to fifteen supporting findings
beyond the leads. This is a capacity target, not a quota. Scenario-specific
findings may be added when they expose a strong edge case or counterexample,
but they must satisfy the same evidence and robustness rules as cross-cutting
findings.

Index metadata has a separate job from the analytical card title:

| Field | Purpose |
| --- | --- |
| `reader_heading` | Compelling but accurate heading shown to readers |
| `index_summary` | One- or two-sentence takeaway |
| `index_key_stat` | Single useful number or evidence cue, if applicable |
| `index_theme` | Small thematic group used to organize the index |
| `index_eligible` | Unassigned, yes, or no after rubric review |
| `related_scenarios` | Canonical scenario IDs linked from the finding |

The report-production plan is the authority for the opening, linked findings
index, narrative chapters, rationale treatment, scenario atlas, and methods
architecture.

## Current candidates

- `FIND-001-stable-models-disagree.md`
- `FIND-002-models-imagine-a-moderate-crowd.md`
- `FIND-003-reasoning-selectively-changes-judgments.md`
- `FIND-004-reasoning-does-not-create-consensus.md`
- `FIND-005-compute-cost-and-change.md`
- `FIND-006-evaluation-configuration-matters.md`
- `FIND-007-rationales-make-conflicts-legible.md`
- `FIND-008-descriptive-feature-profiles.md`

All remain unranked. Rubric scoring and report-tier assignment belong to
Checkpoint 4.
