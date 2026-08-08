# Milestone handoff — M3A Sealed AI predictions

- Status: Verified
- PRD version: 1.5
- Commit or build: M3A checkpoint commit containing this record
- Environment: local Next.js 16.3 application, local Supabase/Postgres, configured Gemini `gemini-3.1-flash-lite`, and disabled-provider Chrome verification at `/Users/lancejones/Desktop/Trolley Game`
- User-visible outcome demonstrated: gameplay remains the same deliberate ten-choice flow whether predictions seal successfully or the provider is disabled; failure creates an honest **AI prediction unavailable** result rather than blocking play or inventing accuracy
- Runtime call boundary: a fresh run makes one five-target checkpoint A request after its shared warm-up profile completes and one five-target checkpoint B request after answer five; there are no per-question, result-render, or repeat-mode calls
- Input boundary: both calls include only exact mode/set/prompt versions, four warm-up IDs/options, neutral target content, and dimension tags; checkpoint B additionally includes final answers 1–5 from the same run/mode; identity, relationship, Circle, geography, global percentages, and other-mode records are excluded
- Output boundary: OpenAI/Gemini adapters request strict JSON with one exact target item, A/B option, low/medium/high confidence, and zero-to-three allowlisted reason codes; wrong counts, duplicates, unknown targets, invalid shares/codes, and prose-shaped output fail closed
- Sealing guarantees: service-role-only fixed-search-path RPCs serialize each run/checkpoint, atomically persist immutable batch and prediction rows, reject target drift, reuse same-version retries, and reject a correction after any covered dilemma reaches canonical first render
- Failure/telemetry behavior: disabled, timeout, malformed, partial, and unavailable outcomes become five explicit ineligible prediction rows with a bounded failure code; batch records retain provider/model/prompt/request IDs, attempts, latency, input/output token totals, payload hash, and status without raw personal payload logging
- Global forecast boundary: High Stakes and Social Stakes build separate ten-target payloads containing no pilot/base-rate/production distribution fields; each mode's real forecast is sealed into immutable versioned rows before result handling
- Automated checks and results: `pnpm test:m3a` passed 25 pgTAP assertions, ten provider/input/forecast tests, and desktop plus 320px disabled-provider E2E; `pnpm db:verify`, `pnpm check`, and `pnpm scan:deps` passed August 8, 2026
- Live acceptance: one real High Stakes run sealed two five-prediction Gemini batches and ten eligible prediction rows in about 70 seconds total; two real independent mode forecast calls sealed twenty rows in about four seconds; only counts/latency/token metadata were reported
- Cost controls: exactly two logical runtime batches per fresh run, at most three attempts on a transient checkpoint failure, no cross-player caching, concise JSON only, and model/provider/prompt selection remains environment configured and server-side
- Ledger rows updated: M3A, FR-037, AIR-001 through AIR-004, NFR-011, RG-17, RG-18, RG-19, RG-22
- Deviations approved: Gemini is the verified local provider because the configured OpenAI account returned `credit_balance_exhausted`; provider selection remains explicit and OpenAI structured-output support is implemented but not accepted live
- Open blockers: none for M3A; AIR-005 remains correctly owned by M5A because it concerns friend comparison reuse
- Next milestone authorized: M3B under the complete local-build kickoff
