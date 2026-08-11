# Milestone handoff — M5A Invited Personal AI play

- Status: Verified locally
- PRD version: 1.15 current-state reconciliation
- Commit or build: M5A checkpoint commit containing this record
- Preparation: verified acceptance prepares ten invitation-bound exact-set tracking rows and advances `claimed → started`; page GET/prefetch cannot accept an invitation
- New recipient run: the normal Personal run is created with the invitation channel and source invitation; a missing current-bank profile receives four warm-ups and a completed profile is reused
- AI and choice screens: the shared checkpoints seal predictions about the invitee, and the normal scenario, **Thinking time**, draft, **Lock it in**, and own-AI reveal components are reused
- Privacy: neither the inviter’s answer, the inviter’s AI evidence, nor any Pair comparison evidence is queried or rendered during the invitee's Personal game
- Reuse: another Circle reuses only exact question-set/dilemma versions, skips matching locked answers, creates no duplicate player vote, and opens Pair immediately when all ten exist
- Completion: the invitee sees their complete Personal result after ten canonical answers; invitation completion then unlocks the Pair action. Partial preparation or play never unlocks Pair
- Automated checks and results: `pnpm db:test:m5a` passes 22 assertions covering removed friend-prediction APIs, invitation tracking, Personal-profile linkage, sealed invitee AI predictions, exact-set reuse, immediate completion, and Personal-result creation; the browser journey covers warm-ups, AI reveals, Personal result, and Pair
- Manual evidence: first-time recipient, current-bank warm-up reuse, revision, refresh-persistent timer/draft, own-AI reveals, privacy until completion, Personal result, Pair result, and exact-set immediate reuse are the current review paths
- Ledger rows updated: M5A, FR-033, FR-100 through FR-109, AIR-005, NFR-010, PR-010, RG-07, RG-10, RG-14
- Deviations approved: none
- Open blockers: none for M5A
- Next milestone authorized: M5B under the complete local-build kickoff
