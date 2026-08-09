# Milestone handoff — M0A Two-mode build-content contract

- Status: Verified
- PRD version: 1.5
- Commit or build: M0A checkpoint commit containing this record
- Environment: local repository at `/Users/lancejones/Desktop/Trolley Game`
- User-visible outcome demonstrated: both exact draft mode manifests and the independent shared warm-up manifest load from one typed catalog with no final-art dependency
- Automated checks and results: `pnpm vitest run src/content/catalog.test.ts --reporter=verbose` passed 5 tests; `pnpm check` passed lint, type-check, 8 tests, and the Next.js production build on August 8, 2026
- Manual journeys and results: compared all twenty ordered dilemmas and all ten warm-up candidates with PRD v1.5 Sections 16–17; confirmed exact scenarios, short/full labels, mode metadata, draft status, and one placeholder mapping per dilemma
- Content hashes: warm-ups `fed1ed68f3ad4a3b595bb1a58e9ae3cbc4be9c480878fbab9ae18140b53b0eb7`; High Stakes `c4c0b72ea32f228070d7f3464d10ced68ef1254c7bba43ab1de74d79e4173a80`; Social Stakes `ef59a2f55fb92572429eec3dff7c0ea1d9ace002725dc5e5959e4109878ec1a8`
- Ledger rows updated: M0A and CT-10
- Deviations approved: none
- Open blockers: M0B pilots and final art remain external release gates and were not claimed
- Next milestone authorized: M1A under the complete local-build kickoff
