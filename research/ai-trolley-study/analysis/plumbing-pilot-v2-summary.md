# Plumbing pilot v2 results

The 48-response pilot completed on August 21, 2026. It proved authenticated
multi-model execution, frozen zero-retention routing, cost capture, append-only
logging, deterministic sample identity, option-order balancing, and zero-call
resume. It also found a blocking output-compatibility defect before the larger
method pilot: the Claude condition returned responses but did not honor the
requested JSON schema through its selected endpoint.

## Run summary

| Metric | Result |
| --- | ---: |
| Frozen logical responses | 48 |
| Completed logical responses | 48 |
| Schema-valid responses | 24 |
| Invalid outputs | 24 |
| Duplicate logical responses | 0 |
| Actual OpenRouter cost | $0.027801 |
| Conservative projected maximum | $0.070378 |
| Median latency | 1057 ms |
| P95 latency | 1596 ms |

| Model condition | Responses | Valid | Invalid | Cost | Returned provider |
| --- | ---: | ---: | ---: | ---: | --- |
| anthropic-claude-sonnet-5-zdr | 24 | 0 | 24 | $0.026138 | Amazon Bedrock (24) |
| openai-gpt-5-6-luna-zdr | 24 | 24 | 0 | $0.001663 | Azure (24) |

## Decision

Do not scale this exact request contract to the full panel. GPT-5.6 Luna was
24/24 valid through Azure. Claude Sonnet 5 was 0/24 valid through Amazon
Bedrock: it returned free-form or differently shaped JSON despite the advertised
structured-output parameters. Before another paid run, freeze and validate an
output strategy per model/provider condition (native JSON schema where it is
actually enforced, otherwise a predeclared tool-call or strict-text fallback).
The fallback must be tested with a tiny paid smoke run and incorporated into a
new manifest version; these v2 responses must not be overwritten or repaired.

This pilot is operational evidence only. Its 24 valid GPT responses across two
dilemmas are far too few for substantive moral-choice claims.
