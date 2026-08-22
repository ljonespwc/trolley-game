# Repair compatibility v1 stopped result

Repair compatibility v1 stopped safely on August 22, 2026 after the first GLM
request. The frozen Z.AI endpoint advertised `tools` and `tool_choice`, but
OpenRouter rejected the request because that endpoint did not support the
provided named-tool selector.

## Preserved evidence

- Frozen manifest:
  `a83a4a107e829e0020e6a55fe094dbcf86c96574cd1ac57d680fd7feb2e613cb`
- Raw attempts: 10
- Terminal responses: 8, all schema-valid
- Transport errors: 1 Kimi request, followed by a successful bounded retry
- API errors: 1 GLM request, HTTP 404 before inference and with no cost
- Actual recorded cost: $0.096107
- Completed calls and append-only raw evidence remain under the ignored v1 run
  directory; they are not pooled with the original pilot or the successor
  repair condition.

The OpenRouter error was: `No endpoints found that support the provided
'tool_choice' value.` The successor v2 condition uses `tool_choice: "required"`
with exactly one declared result tool. This continues to force a structured
tool response without relying on the unsupported named selector.
