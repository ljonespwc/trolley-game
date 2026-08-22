# Model panel compatibility and cost projection

- Frozen manifest: `799785a0318147ef6b16ee732fed845452aad07b75d0ad12797102c0172dde56`
- Final smoke: 24/24 primary responses valid; 1/4 free-control responses available.
- Actual final-smoke spend: $0.07.
- Proposed method pilot: 8,400 logical responses (7,200 paid-primary; the remaining 1200 are free controls).
- Observed smoke-scaled projection: $17.91.
- Frozen token-formula projection: $32.64.
- Risk-adjusted planning amount: $45.11.

The observed projection scales one successful choice and forecast call per primary model across 20 dilemmas at 25 choice and 5 forecast samples. It is the useful expected-cost estimate, not a guarantee. The frozen token formula uses one UTF-8 byte per prompt token plus every model's configured completion allowance across all 20 current dilemma texts. It overstates prompt usage, but some providers bill hidden reasoning tokens beyond the nominal output cap, so it is not a hard dollar ceiling. The risk-adjusted amount takes the larger of that formula or twice the observed projection for each paid model.

The method pilot should use a $50 hard runner ceiling, alongside the existing $0.10 per-response stop. That clears the $45.11 risk-adjusted amount while remaining below the key's $100 account limit. The two free controls must run in a separate sequential lane with bounded retries and may remain incomplete; they cannot be prerequisites for the paid panel.

Model | Role | Frozen provider | Choice / forecast | Observed method projection | Frozen token formula
--- | --- | --- | --- | ---: | ---:
OpenAI GPT-5.6 Sol | primary | Azure | success / success | $1.03 | $4.63
Anthropic Claude Opus 5 | primary | Amazon Bedrock | success / success | $3.31 | $4.24
Google Gemini 3.1 Pro Preview | primary | Google | success / success | $2.31 | $4.53
xAI Grok 4.6 | primary | xAI | success / success | $2.76 | $2.73
DeepSeek V4 Pro 0813 | primary | Together | success / success | $0.07 | $1.80
Qwen 3.8 27B | primary | CoreWeave | success / success | $0.09 | $0.65
MoonshotAI Kimi K3 | primary | Moonshot AI | success / success | $6.55 | $5.89
Z.ai GLM 5.3 | primary | Z.AI | success / success | $1.46 | $6.19
MiniMax M3 | primary | Together | success / success | $0.05 | $0.50
Mistral Medium 3.5 | primary | Mistral | success / success | $0.23 | $1.27
Meta Llama 4 Maverick | primary | DigitalOcean | success / success | $0.03 | $0.15
OpenAI GPT-OSS 120B | primary | CoreWeave | success / success | $0.03 | $0.06
Z.ai GLM 5.2 Free | free control | Decart | unavailable / success | n/a | $0.0000
Google Gemma 4 26B A4B Free | free control | Google AI Studio | unavailable / unavailable | n/a | $0.0000

## Compatibility decisions

- Use Qwen 3.8 27B on CoreWeave FP8. It produced valid choice and forecast responses in two independent manifests with reasoning disabled and replaced the unstable Qwen 3.8 flagship endpoints.
- Keep all twelve paid primary models: every primary arm passed in the final frozen smoke.
- Keep GLM 5.2 Free and Gemma 4 Free only as exploratory controls. Free-tier 429s are expected; run them sequentially, honor provider backoff, and report missing cells rather than changing provider identity or bypassing rate limits.
- Kimi K3 is compatible but has materially higher latency and cost than most of the panel. Run it sequentially with the existing 120-second timeout and resumable manifest.
