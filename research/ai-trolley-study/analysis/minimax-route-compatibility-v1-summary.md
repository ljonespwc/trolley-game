# MiniMax route compatibility v1 results

This separately versioned smoke compares two currently available MiniMax
M3 provider routes after the poolable Together endpoint became unavailable. It
does not overwrite or pool with the original MiniMax pilot evidence.

## Run summary

| Metric | Result |
| --- | ---: |
| Frozen logical responses | 24 |
| Terminal logical responses | 24 |
| Raw attempts | 24 |
| Schema-valid responses | 5 |
| Invalid outputs | 19 |
| API-error attempts | 0 |
| Transport-error attempts | 0 |
| Missing or duplicate logical responses | 0 |
| Model/provider mismatches | 0 |
| Rationale length violations | 0 |
| Actual OpenRouter cost | $0.019016 |

| Candidate condition | Valid | Parseable | API errors | Transport errors | Completion tokens | Reasoning tokens | Max response tokens | P95 latency ms | Cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 — Parasail FP8 | 0/12 | 0.00% | 0 | 0 | 407 | 350 | 74 | 10064 | $0.001526 |
| MiniMax M3 — ModelRun FP4 | 5/12 | 41.67% | 0 | 0 | 5333 | 5138 | 511 | 447 | $0.017490 |

Every candidate is exercised on one High Stakes and one Social Stakes dilemma.
For each dilemma, the smoke sends two fresh requests in each of the choice,
forecast, and rationale arms: one canonical option order and one reversed
order. Invalid outputs remain in the denominator.

Both conditions retain the pilot's model, prompts, enabled reasoning,
temperature, token headroom, and native JSON-schema output. Parasail serves
FP8; ModelRun serves FP4. Both frozen provider policies are zero-retention.

## Decision boundary

A passing candidate smoke supports comparing the condition with the repaired
incumbent. Any failure requires an explicit repair-and-rerun decision before the
condition can be selected for the full run. No candidate evidence is silently
pooled with an earlier tranche.
