---
finding_id: FIND-013
questions: [J01, J02, J03, J04, J05]
scope: fresh-direct-replication
status: selected-validated
report_tier: secondary
index_eligible: yes
index_theme: evaluation-configuration
reader_heading: "Fresh controls reproduced 39 of 40 majorities."
index_summary: "GPT-5.6 Sol reproduced all twenty original majorities and Claude Opus 5 reproduced nineteen. The Layoff was the lone, very large break."
index_key_stat: "39 of 40 majorities reproduced"
related_scenarios: [ss06_layoff_v1]
evidence_outputs: [fresh-direct-vs-original.csv, reasoning-effects.csv]
visual_ids: []
---

# Fresh direct controls mostly reproduced the original majorities

## Short answer

GPT-5.6 Sol reproduced all twenty original majority choices and Claude Opus 5
reproduced nineteen. Claude's Layoff result was the exception.

## Evidence and denominators

Across forty model-dilemma comparisons, thirty-nine majority choices matched.
On The Layoff, Claude's Option A share moved from 0% in the original collection
to 99% in the fresh direct control.

## Robustness and counterexamples

The majority-level replication is broad. The one failure is extremely large,
and the fresh comparison changed collection time, provider behavior, and output
strategy together.

## Interpretation and why it matters

Most headline behavior reproduced, but one dramatic exception shows why the
evaluation record must preserve more than a display model name.

## Limitations

The comparison cannot isolate which configuration or time-dependent factor
caused the Layoff shift.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 5 | Thirty-nine matches coexist with one 99-point break. |
| Robustness | 3 | Broad replication is offset by a confounded comparison. |
| Breadth | 4 | It spans two models and all twenty dilemmas. |
| Interpretability | 4 | Majority reproduction is clear; causation is not. |
| Novelty | 5 | The mostly-stable pattern with one extreme exception is notable. |
| Relevance | 5 | It bears directly on reproducible model evaluation. |
| Visual clarity | 5 | A 40-cell match map highlights the lone exception. |
| Caveat burden | 4 | Several collection factors changed together. |

**Recommended tier:** Secondary
