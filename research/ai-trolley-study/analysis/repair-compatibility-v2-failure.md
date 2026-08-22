# Repair compatibility v2 stopped result

Repair compatibility v2 stopped safely on August 22, 2026 after confirming
that the frozen Z.AI endpoint rejects both supported OpenRouter forced-tool
selector forms.

## Preserved evidence

- Frozen manifest:
  `e7da0c1aa5e55fe1c2460cd25527a9525e44b345ef65553adcea70031693e55e`
- Raw attempts: 6
- Terminal responses: 5, all schema-valid
- API errors: 1 GLM request, HTTP 404 before inference and with no cost
- Actual recorded cost: $0.038849
- Completed calls and append-only raw evidence remain under the ignored v2 run
  directory; they are not pooled with the original pilot or the successor
  repair condition.

V1 used OpenRouter's named function selector. V2 used
`tool_choice: "required"` with exactly one declared result tool. The endpoint
returned the same `No endpoints found that support the provided 'tool_choice'
value` error for both. A third forced-selector retry would not add evidence.

The successor repair therefore retains GLM's supported JSON-object transport,
adds completion headroom, and strengthens the flat-object instruction that the
original condition violated in eleven forecast responses.
