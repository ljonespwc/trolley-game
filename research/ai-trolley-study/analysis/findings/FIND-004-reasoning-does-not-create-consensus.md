---
finding_id: FIND-004
questions: [A07, D05, D06, D13, D14, D15, D16, D17, D18, D19, D20, E03]
scope: reasoning-treatment
status: candidate-validated
report_tier: unassigned
evidence_outputs: [reasoning-convergence.csv, reasoning-effects.csv]
visual_ids: []
---

# Reasoning did not generally make GPT and Claude agree

## Short answer

Their mean distance was 28.33 points under fresh direct inference and 28.10 under reasoning—an almost unchanged aggregate gap.

## Evidence and denominators

Across 20 dilemmas, reasoning moved the models closer on five, farther apart on three, and left the distance unchanged on twelve. It eliminated a 37.5-point Wedding gap but created a 66.5-point Ninety Percent Sure gap.

## Robustness and counterexamples

The near-zero aggregate change is not evidence that nothing happened; large dilemma-specific convergence and divergence canceled one another.

## Interpretation and why it matters

Additional compute did not reveal one shared frontier-model moral policy. The corrections were model- and dilemma-specific.

## Limitations

Only two model families and one reasoning configuration per family were tested.

## Report-inclusion rubric

Unscored until Checkpoint 4.
