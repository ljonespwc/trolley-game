# Milestone handoff — M6A Circle invitation management

- Status: Verified locally
- PRD version: 1.13
- Commit or build: M6A checkpoint commit containing this record
- Circle identity: one immutable owner/subject per exact question set; one user may independently join many Circles, but membership never propagates and Circles never merge
- Result boundary: every completed invitation opens only its own private Pair result; friends are never combined, ranked, or compared
- Dashboard: the owner sees actual invitation lifecycle/activity, the invited email where applicable, completed Pair-result links, and owner removal; clean accounts receive an honest empty state with no hard-coded denominator
- Privacy: the owner alone receives the operational roster and Pair links; invited friends never see one another’s email, answers, predictions, or results
- Lifecycle: owner removal ends future Pair application access without deleting the removed player’s canonical self answers
- Removed behavior: migration `20260810150000_remove_circle_aggregate_results.sql` removes aggregate score functions/components, Circle-result manifests/snapshots, named-sharing consent, group thresholds, milestone notification fields, depth analytics, and the Circle Insights route/loader/renderer
- Automated checks and results: `pnpm test:m6a` covers database absence, non-transitive membership, owner removal, empty dashboard copy, and aggregate-route absence; cumulative database and application checks cover Pair authorization
- Manual evidence: empty and populated owner dashboards, separate completed Pair links, cross-member privacy, and owner removal were inspected
- Ledger rows updated: M6A, FR-080 through FR-090, FR-112, PR-011 through PR-014, PR-016, RG-15, RG-16
- Deviations approved: none
- Open blockers: none for M6A
- Next milestone authorized: M6B under the complete local-build kickoff
