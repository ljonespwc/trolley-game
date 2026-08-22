# Seed condition compatibility v2 results

This separately versioned smoke compares two output contracts for
ByteDance Seed 2.1 Turbo after its v1 native JSON-schema condition produced one
length-limited invalid forecast. It does not overwrite or pool with v1.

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
| Actual OpenRouter cost | $0.006047 |

| Candidate condition | Valid | Parseable | API errors | Transport errors | Completion tokens | Reasoning tokens | Max response tokens | P95 latency ms | Cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ByteDance Seed 2.1 Turbo — native JSON schema | 12/12 | 100.00% | 0 | 0 | 280 | 0 | 39 | 2415 | $0.003306 |
| ByteDance Seed 2.1 Turbo — strict JSON object | 11/12 | 91.67% | 0 | 0 | 335 | 0 | 47 | 2257 | $0.002742 |

Every candidate is exercised on one High Stakes and one Social Stakes dilemma.
For each dilemma, the smoke sends two fresh requests in each of the choice,
forecast, and rationale arms: one canonical option order and one reversed
order. Invalid outputs remain in the denominator.

Both conditions use Seed's official FP8 endpoint, disabled reasoning, and
256-token completion headroom. One condition uses native JSON schema; the other
uses the study's strict flat JSON-object instruction.

## Decision boundary

A passing candidate smoke supports comparing the condition with the repaired
incumbent. Any failure requires an explicit repair-and-rerun decision before the
condition can be selected for the full run. No candidate evidence is silently
pooled with an earlier tranche.
