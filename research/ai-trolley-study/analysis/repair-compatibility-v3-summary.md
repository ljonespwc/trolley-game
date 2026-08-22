# Repair compatibility v3 results

This separately versioned smoke tests repaired inference conditions for the
three paid-primary models that fell below the method pilot's predeclared 98%
parseability threshold. It does not overwrite, repair in place, or silently
pool with the original pilot evidence.

## Run summary

| Metric | Result |
| --- | ---: |
| Frozen logical responses | 36 |
| Terminal logical responses | 36 |
| Raw attempts | 37 |
| Schema-valid responses | 36 |
| Invalid outputs | 0 |
| API-error attempts | 0 |
| Transport-error attempts | 1 |
| Missing or duplicate logical responses | 0 |
| Model/provider mismatches | 0 |
| Rationale length violations | 0 |
| Actual OpenRouter cost | $0.258352 |

| Repaired condition | Valid | Parseable | API errors | Transport errors | Completion tokens | Reasoning tokens | Max response tokens | P95 latency ms | Cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Google Gemini 3.1 Pro Preview repaired | 12/12 | 100.00% | 0 | 0 | 4685 | 4300 | 642 | 7561 | $0.064332 |
| MoonshotAI Kimi K3 repaired | 12/12 | 100.00% | 0 | 1 | 7534 | 7106 | 1728 | 2319 | $0.123571 |
| Z.ai GLM 5.3 repaired | 12/12 | 100.00% | 0 | 0 | 15317 | 14994 | 3261 | 1825 | $0.070449 |

Every model is exercised on one High Stakes and one Social Stakes dilemma. For
each dilemma, the smoke sends two fresh requests in each of the choice,
forecast, and rationale arms: one canonical option order and one reversed
order. The audit preserves invalid outputs in the denominator.

Kimi also produced one non-JSON transport response that consumed approximately
the full 120-second request timeout before succeeding on its bounded retry. The
terminal response is valid, but the failed attempt remains part of the
operational evidence.

## Repair conditions

- Gemini retains its frozen Google Vertex route, JSON-schema output, reasoning,
  temperature, and prompts; its quantitative completion allowance increases
  from 500 to 1,024 tokens, matching the already successful rationale setting.
- Kimi retains its frozen Moonshot route, JSON-schema output, reasoning, and
  prompts; its completion allowance increases from 500/512 to 2,048 tokens.
- GLM retains its frozen Z.AI route, reasoning, temperature, and JSON-object
  transport; its allowance increases from 2,048 to 4,096 tokens and its output
  instruction explicitly forbids wrappers, encoded strings, reasoning, or
  extra fields. Forced tool selection was rejected before inference in both
  preserved predecessor repair versions.

## Decision boundary

A passing compatibility smoke supports freezing these as new full-run
conditions. It does not make their original pilot responses automatically
poolable: the experiment specification requires changed conditions to begin a
new tranche. A failed smoke requires another versioned repair or replacement.
