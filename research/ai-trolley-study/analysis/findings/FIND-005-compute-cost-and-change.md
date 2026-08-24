---
finding_id: FIND-005
questions: [A10, E04, E05, E06, E07, H01, H03, H04, H05, H10, H11, H13, H14, H15, H16, H19, H20]
scope: reasoning-treatment-operations
status: candidate-validated
report_tier: unassigned
evidence_outputs: [reasoning-compute.csv, reasoning-compute-by-dilemma.csv, reasoning-effects.csv]
visual_ids: []
---

# More reported reasoning was associated with change, but most cells did not move

## Short answer

Reasoning conditions cost more and reported many additional tokens, while 29 of 40 choice distributions remained exactly unchanged.

## Evidence and denominators

Claude reasoning cost $18.720125 versus $9.771 direct and reported 357,964 reasoning tokens. GPT reasoning cost $11.213030 versus $7.559 direct and reported 116,067. Aggregate reported tokens and absolute effect correlated at 0.465 across forty cells.

## Robustness and counterexamples

Changed cells used more tokens on average within each model, but unchanged cells sometimes consumed substantial tokens. Provider token reporting was incomplete and non-comparable: 1,891 Claude and 2,867 GPT reasoning responses reported positive counts.

## Interpretation and why it matters

The operational data make reasoning configuration part of the evaluation record. They do not show that more tokens caused better or different judgments.

## Limitations

Token accounting differs by provider. Dilemma difficulty can confound the token-change association, and no external standard defines a better answer.

## Report-inclusion rubric

Unscored until Checkpoint 4.
