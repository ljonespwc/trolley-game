# Plumbing pilot v3 results

The hardened 48-response rerun completed on August 21, 2026. It proved
authenticated multi-model execution, frozen zero-retention routing,
model-specific structured-output contracts, cost capture, append-only logging,
deterministic sample identity, option-order balancing, and zero-call resume.
All 48 responses passed strict parsing.

## Run summary

| Metric | Result |
| --- | ---: |
| Frozen logical responses | 48 |
| Completed logical responses | 48 |
| Schema-valid responses | 48 |
| Invalid outputs | 0 |
| Duplicate logical responses | 0 |
| Actual OpenRouter cost | $0.058343 |
| Conservative projected maximum | $0.070378 |
| Median latency | 1116 ms |
| P95 latency | 2411 ms |

| Model condition | Responses | Valid | Invalid | Cost | Returned provider |
| --- | ---: | ---: | ---: | ---: | --- |
| anthropic-claude-sonnet-5-zdr-tool-call | 24 | 24 | 0 | $0.056680 | Amazon Bedrock (24) |
| openai-gpt-5-6-luna-zdr-json-schema | 24 | 24 | 0 | $0.001663 | Azure (24) |

## Outcome

GPT-5.6 Luna was 24/24 valid through Azure using native JSON-schema output.
Claude Sonnet 5 was 24/24 valid through Amazon Bedrock using a forced named tool
call. This fixes the v2 defect, where Claude was 0/24 valid when both models
were forced through the same JSON-schema response format. The v2 records remain
preserved; none were overwritten or repaired.

This pilot is operational evidence only. Its 48 valid responses across two
dilemmas are far too few for substantive moral-choice claims.
