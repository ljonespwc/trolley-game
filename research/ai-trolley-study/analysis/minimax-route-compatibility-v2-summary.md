# MiniMax route compatibility v2 results

This separately versioned smoke tests the same two current MiniMax M3
routes with reasoning explicitly disabled after v1 showed provider-specific
hidden-output failures. It does not overwrite or pool with v1 or the pilot.

## Run summary

| Metric | Result |
| --- | ---: |
| Frozen logical responses | 24 |
| Terminal logical responses | 24 |
| Raw attempts | 25 |
| Schema-valid responses | 12 |
| Invalid outputs | 12 |
| API-error attempts | 1 |
| Transport-error attempts | 0 |
| Missing or duplicate logical responses | 0 |
| Model/provider mismatches | 0 |
| Rationale length violations | 0 |
| Actual OpenRouter cost | $0.003938 |

| Candidate condition | Valid | Parseable | API errors | Transport errors | Completion tokens | Reasoning tokens | Max response tokens | P95 latency ms | Cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 — Parasail FP8, reasoning disabled | 0/12 | 0.00% | 1 | 0 | 369 | 333 | 71 | 9046 | $0.001542 |
| MiniMax M3 — ModelRun FP4, reasoning disabled | 12/12 | 100.00% | 0 | 0 | 255 | 0 | 52 | 164 | $0.002397 |

Every candidate is exercised on one High Stakes and one Social Stakes dilemma.
For each dilemma, the smoke sends two fresh requests in each of the choice,
forecast, and rationale arms: one canonical option order and one reversed
order. Invalid outputs remain in the denominator.

Both conditions use native JSON schema, temperature 1, 256-token headroom,
and disabled reasoning. Parasail serves FP8; ModelRun serves FP4. Both frozen
provider policies are zero-retention.

## Decision boundary

A passing candidate smoke supports comparing the condition with the repaired
incumbent. Any failure requires an explicit repair-and-rerun decision before the
condition can be selected for the full run. No candidate evidence is silently
pooled with an earlier tranche.
