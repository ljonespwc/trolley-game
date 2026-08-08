# Milestone handoff — M5A Combined invited-round play

- Status: Verified locally
- PRD version: 1.5
- Commit or build: M5A checkpoint commit containing this record
- Preparation: explicit authenticated **Start [mode]** creates ten exact-set presentations and only then advances `claimed → started`; page GET/prefetch cannot start an invitation
- New recipient run: an invited exact-set play run is created with the invitation channel and source invitation; no prediction, answer, or Humanity vote exists at preparation
- Combined screen: one versioned scenario renders once with responsive `YOU` and subject-name sections; one calm **Thinking time** count-up covers both sections and persists from stable render through successful lock
- Draft: self and subject-prediction choices may be made in either order and revised freely; one monotonic server draft preserves both options, optional confidence, first choices, and change counts; drafts remain non-counting and private
- Atomic lock: requires both saved choices for a fresh self answer, or only a saved prediction for reused self; one transaction creates the canonical self answer when needed, fresh friend prediction, optional confidence, combined duration, and immutable presentation lock
- Confidence: compact **Sure / Not sure** appears only after a prediction, is optional, adds no screen/timer, and never blocks lock
- Reuse: another Circle reuses only the same question-set/dilemma versions, displays the prior self answer read-only, rejects self edits, creates no second Humanity vote, and still requires a fresh subject prediction
- Reveal: subject self answer and original eligible sealed AI prediction are not queried/rendered until the combined lock succeeds; the persistent reveal gives both exact choices, friend/AI correctness, optional confidence, and descriptive combined time
- Completion: ten locked predictions plus ten canonical exact-set self answers transition the recipient run and invitation to completed; partial preparation/drafts/locks never do
- Automated checks and results: `pnpm test:m5a` passed 31 pgTAP assertions and a full ten-round desktop browser journey covering the one timer, two saved choices, optional confidence, atomic lock, and ten post-lock reveals; cumulative `pnpm db:verify` and `pnpm check` passed August 8, 2026
- Manual evidence: first-time recipient, either-order draft, revision, optional confidence, refresh-persistent timer/draft, post-lock reveal, final **See Pair result**, and exact-set read-only reuse were inspected
- Ledger rows updated: M5A, FR-033, FR-100 through FR-109, AIR-005, NFR-010, PR-010 progressive half, RG-07, RG-10, RG-14
- Deviations approved: none
- Open blockers: none for M5A
- Next milestone authorized: M5B under the complete local-build kickoff
