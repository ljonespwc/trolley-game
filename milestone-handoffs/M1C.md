# Milestone handoff — M1C Responsive two-mode content renderer

- Status: Verified
- PRD version: 1.5
- Commit or build: M1C checkpoint commit containing this record
- Environment: local Next.js 16.3 static renderer routes in Chrome at `/Users/lancejones/Desktop/Trolley Game`
- User-visible outcome demonstrated: the landing surface gives High Stakes and Social Stakes equal weight; each mode renders four shared warm-up slots, all ten exact dilemmas, one neutral 16:9 placeholder system, intact two-level choice cards, factual progress, and mode-isolated result/navigation primitives
- Automated checks and results: 10 component/content tests and 9 Playwright checks passed through `pnpm test:m1c`; both desktop and 320px projects covered all twenty dilemmas, keyboard switching, semantic B/A randomization, serious/critical axe violations, console/overlay errors, horizontal overflow, placeholder ratio, reduced motion, and archived-image exclusion
- Manual journeys and results: Chrome screenshots and interactive review covered landing at 1440px, High Stakes at 1440px, and the full Social Stakes catalog at 320px; all placeholders reserved stable space, labels stayed visible, and the mobile decision layout stacked in the required order
- React review: the client boundary was narrowed to `ChoicePair`; scenario copy, placeholders, shells, and result primitives remain server-rendered, keeping unrelated result/Circle code out of initial interaction JavaScript
- Asset boundary: all twenty draft dilemmas use `trolley-scenario-placeholder-v1`; the discriminated approved-image branch accepts versioned dimensions, alt text, crops, and SHA-256 and uses `next/image`; archived Golden Three files are not loaded
- Traceability correction: FR-012 moved from M1C to M2C because it requires persistence explicitly excluded by M1C; CT-03 moved to M7C because it reconciles the complete final route/journey inventory
- Ledger rows updated: M1C, FR-004, FR-010, FR-011, FR-013, FR-014, FR-045A, FR-045B, FR-045C, RG-08; FR-012 and CT-03 ownership corrected without changing product behavior
- Deviations approved: none
- Open blockers: none for M1C; final art and pilot evidence remain M0B gates
- Next milestone authorized: M2A under the complete local-build kickoff
