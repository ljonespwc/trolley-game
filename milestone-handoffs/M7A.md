# Milestone handoff — M7A Safety, security, privacy, and data rights

- Status: Verified locally; external legal/privacy approval remains blocked
- PRD version: 1.5
- Commit or build: M7A checkpoint commit containing this record
- Safety: every shell links to Support or report abuse; every valid invitation also offers a fixed-category report and sender/account block without asking for open text or repeating private answers
- Blocking: email reports bind the sender to the normalized recipient-email HMAC and add non-security suppression; verified reports bind the sender to the reporter account; database triggers reject later direct email creation or claim by that relationship without revealing account existence
- Review: reports are private to the reporter and service role; only an active allowlisted operator may review/action/dismiss with an enumerated resolution and reasoned immutable audit event
- Security: all server-action mutation modules have a same-origin boundary; NFKC/control-safe text normalization precedes canonical limits; strict schemas and React escaping avoid raw HTML; CSP/referrer/frame/nosniff policies, server-only secrets, HMAC identifiers, dependency/static/client/secret scans, and no arbitrary URL fetch remain in place
- Rate limits: HMAC-keyed rolling counters cover guest creation, auth request/confirm, invitation preview/acceptance, direct/combined answer writes, and AI checkpoints; existing invitation, one-reminder, email, provider-retry, and idempotency limits remain independent
- Export: authenticated no-store JSON includes the requester’s account, runs, answers, AI records, memberships, invitation metadata, friend predictions, consents, reports, and deletion jobs while excluding token hashes, encrypted recipient email, and unrelated private records
- Deletion: request immediately marks the profile closed, disables result email, globally revokes the current auth session, and queues one job; an allowlisted two-phase processor removes the subject’s own raw runs/Circle/private social graph or a predictor’s prediction access, preserves other users’ detached self runs, then soft-deletes auth before marking completion
- Retention: an allowlisted audited job deletes expired unclaimed guest data after 30 days, declined/revoked/expired invitation graphs after 90 days, and raw transactional email events after 90 days; exact counts are retained without raw personal payloads
- Authorization: cumulative database suites cover anonymous, own account, subject, accepted predictor, active member, unrelated account, another owner, allowlisted admin, and denied admin paths across both exact modes and all private result scopes
- Automated checks and results: `pnpm test:m7a` passed 31 pgTAP assertions, four security/text unit tests, and a normalized-name → report → expanded export → deletion/session-revocation browser journey; `pnpm scan:security`, `pnpm scan:client`, `pnpm scan:secrets`, and `pnpm scan:deps` passed; cumulative `pnpm db:verify` and `pnpm check` passed August 8, 2026
- Manual evidence: support/report copy, block scope, reporter-only history, export fields, immediate post-request denial, retention counts, deletion graph effects, Privacy/Terms review status, and protected operator commands were inspected
- Ledger rows updated: M7A, CT-07, NFR-030 through NFR-044 as applicable, RG-27, RG-28
- Deviations approved: none
- Open blockers: final operating jurisdictions, production subprocessors/regions, monitored support contact, and qualified legal/privacy approval are external and block public marketing; production penetration testing remains external
- Next milestone authorized: M7B under the complete local-build kickoff
