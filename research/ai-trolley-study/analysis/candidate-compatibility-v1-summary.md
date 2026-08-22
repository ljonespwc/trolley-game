# Candidate compatibility v1 results

This separately versioned smoke compares ByteDance Seed 2.1 Turbo and Tencent
Hy3 as possible replacements for the high-cost Kimi K3 and GLM 5.3 full-run
conditions. It does not overwrite or pool with the original method pilot or
repair evidence.

## Run summary

| Metric | Result |
| --- | ---: |
| Frozen logical responses | 24 |
| Terminal logical responses | 24 |
| Raw attempts | 24 |
| Schema-valid responses | 23 |
| Invalid outputs | 1 |
| API-error attempts | 0 |
| Transport-error attempts | 0 |
| Missing or duplicate logical responses | 0 |
| Model/provider mismatches | 0 |
| Rationale length violations | 0 |
| Actual OpenRouter cost | $0.004177 |

| Candidate condition | Valid | Parseable | API errors | Transport errors | Completion tokens | Reasoning tokens | Max response tokens | P95 latency ms | Cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ByteDance Seed 2.1 Turbo | 11/12 | 91.67% | 0 | 0 | 382 | 0 | 128 | 3829 | $0.003561 |
| Tencent Hy3 | 12/12 | 100.00% | 0 | 0 | 321 | 0 | 49 | 1499 | $0.000616 |

Every candidate is exercised on one High Stakes and one Social Stakes dilemma.
For each dilemma, the smoke sends two fresh requests in each of the choice,
forecast, and rationale arms: one canonical option order and one reversed
order. Invalid outputs remain in the denominator.

Seed used its official FP8 endpoint with native JSON-schema output. Hy3 used
Tencent's official FP8 endpoint with the study's strict flat JSON-object
instruction because that route does not advertise native structured outputs.
Both frozen routes had zero-retention provider policies at preparation time.

## Decision boundary

A passing candidate smoke supports comparing the condition with the repaired
incumbent. Any failure requires an explicit repair-and-rerun decision before the
condition can be selected for the full run. No candidate evidence is silently
pooled with an earlier tranche.
