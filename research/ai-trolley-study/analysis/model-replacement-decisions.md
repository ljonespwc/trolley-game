# Model replacement decisions

## Z.ai GLM 5.3

**Decision:** Replace GLM 5.3 with Tencent Hy3 for the next full-run manifest.

**Selected condition:** `tencent-hy3-official-fp8-strict-json`

The candidate v1 smoke produced 12/12 valid responses with no API errors,
transport errors, provider drift, model drift, or rationale-length violations.
It used Tencent's official zero-retention FP8 endpoint with reasoning disabled
and the strict flat JSON-object contract. The selection does not rewrite or
pool with the original GLM pilot or repair evidence.

## MoonshotAI Kimi K3

**Decision:** Replace Kimi K3 with ByteDance Seed 2.1 Turbo for the next
full-run manifest.

**Selected condition:**
`bytedance-seed-2-1-turbo-seed-fp8-json-schema-256`

The Seed v2 matrix applied the selection rule below. Native JSON schema
produced 12/12 valid responses with no API errors, transport errors, provider
drift, model drift, or rationale-length violations. The strict JSON-object
condition produced 11/12 valid responses; its invalid rationale contained a
malformed `reasoning` property and ended normally rather than at the token
limit. Native JSON schema is therefore the sole qualifying condition.

The selected condition uses Seed's official zero-retention FP8 endpoint,
disabled reasoning, 256-token completion headroom, and temperature 1. This
selection does not rewrite or pool with the original Kimi pilot or repair
evidence.

### Seed v2 selection rule

Each condition receives 12 fresh responses covering two dilemmas, choice,
forecast, rationale, and both option orders.

1. A selectable condition must produce 12/12 valid terminal responses with no
   model/provider mismatch or rationale-length violation.
2. If only one condition qualifies, select it.
3. If both qualify, prefer the condition with no nonterminal API or transport
   errors; if still tied, select native JSON schema because it provides the
   stronger provider-enforced output contract.
4. If neither qualifies, do not select Seed as the Kimi replacement.

**Outcome:** Rule 2 applied. Native JSON schema qualified at 12/12; strict JSON
object did not qualify at 11/12.
