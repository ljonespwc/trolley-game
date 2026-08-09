# Milestone handoff — M6A Circle depth and consent

- Status: Verified locally
- PRD version: 1.5
- Commit or build: M6A checkpoint commit containing this record
- Circle identity: one immutable owner/subject per exact question set; one user may independently join many Circles, but membership never propagates and Circles never merge
- Thresholds: two completions return an exact remaining count and no snapshot; three active completed predictors create the Circle model; five unlock factual question-level consensus observations; the subject never counts as a predictor
- Scoring: each membership signature creates an immutable `circle-score-v1` snapshot with a copied exact-set base-rate manifest, ten prediction-count components, majority/no-consensus states, raw counts, shared eligible sealed AI comparison, six-decimal surprise weights, and 0.05 tie band
- Result: owner and completed active members see the mode/version, prominent `n`, raw/weighted/difficult summaries, ten consensus splits, and only threshold-safe relationship-category aggregates; no public Circle route, chat, presence, leaderboard, or transitive roster exists
- Privacy: the owner alone receives the operational roster and Pair links; a joined member receives aggregate data, their own control, and only prediction names backed by active per-Circle opt-in—never another member's email or Pair result
- Consent: exact **Let members of this Circle see my name beside my predictions.** control is false by default, independent from acceptance, versioned, timestamped, append-only audited, per-Circle, and prospectively revocable without changing anonymous aggregate inclusion
- Lifecycle: member leave and owner remove end future application/named access and produce a new aggregate version without deleting the member's canonical self answers or prior immutable evidence
- Automated checks and results: `pnpm test:m6a` passed 35 pgTAP assertions and an owner/member five-person browser journey covering named display, revocation, leave, and n=5→4 refresh; cumulative `pnpm db:verify` and `pnpm check` passed August 8, 2026
- Manual evidence: no-members/two-member locked copy, n=3/n=5 output, two unrelated Circles sharing a member, default/opted-in/revoked names, joined-member privacy, leave, owner remove, and preserved Humanity self-answer boundaries were inspected
- Ledger rows updated: M6A, FR-080 through FR-090, FR-112, PR-011 through PR-014, PR-016, RG-15, RG-16
- Deviations approved: none
- Open blockers: none for M6A
- Next milestone authorized: M6B under the complete local-build kickoff
