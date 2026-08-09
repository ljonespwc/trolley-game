# Trolley release operations

## Local synthetic monitor

With the local app and Supabase running:

```sh
pnpm monitor:local
```

The monitor checks the no-store health endpoint, landing page, static Humanity index, Mailpit, feature controls, and aggregate AI health. It returns only statuses, control state, and aggregate telemetry. It does not expose credentials, emails, answers, names, or invitation tokens.

## Local reference load

`pnpm test:m7b` runs 30 simultaneous direct-answer locks and 30 simultaneous landing, Humanity, valid-invitation-preview, and aggregate-view reads against the local production build. Ten concurrent operations is the local engineering reference peak, so this profile exercises 3× that reference. It is not a launch-traffic forecast; a hosted load shape and production traffic estimate remain pre-launch evidence.

## Incident sequence

1. Identify the failing boundary from `/api/health`, the synthetic monitor, aggregate views, and provider status.
2. Disable only the affected surface with `pnpm admin control new_play|ai_calls|invitations off "reason"`. AI and email failures must not invalidate completed play or existing Pair access.
3. Preserve the database and current commit. Do not rewrite locked answers, sealed predictions, or published content.
4. Reproduce against the exact migration/content/model versions and run the focused milestone suite plus `pnpm check`.
5. Re-enable only after the synthetic and complete journey pass. Record the reason in the admin audit trail.

## Backup and restore drill

```sh
pnpm backup:verify
```

The local drill creates a custom-format database dump in a temporary directory, encrypts it with an ephemeral AES-256 key, decrypts it, restores it into a separately named local database, verifies the two set/twenty dilemma manifest, then drops the isolated database and temporary files. It never overwrites the working database.

Production still requires provider-managed daily encrypted backups and tested point-in-time recovery. A local restore drill is evidence for recoverability, not evidence that a production backup schedule or PITR exists.

## Application rollback

- Stop new play/invitations first if the database contract may be incompatible.
- Roll application code back to the last verified milestone commit only after checking its required migration level.
- Prefer a forward corrective migration. Never delete or rewrite an applied migration or use `git reset --hard` against the working tree.
- Restore into an isolated database and verify before replacing any environment. Production replacement, DNS, provider, and deployment rollback require separate explicit authorization and evidence.

## External release controls

Before public launch, record the hosting project, production domain, synthetic-alert destination, on-call owner, availability measurement window, backup schedule, PITR retention, restore timestamp, sending domain, SPF/DKIM/DMARC results, and rollback deployment ID. None of those resources are created by the local build.
