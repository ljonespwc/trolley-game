# Trolley local administration

This local-only interface keeps operational mutations behind the Supabase service boundary and an explicit operator allowlist. It does not expose an admin role, route, or credential to the browser.

## Bootstrap one verified operator

Set `TROLLEY_ADMIN_ACTOR_ID` in ignored `.env.local` to the UUID of a verified local account, then run:

```sh
pnpm admin bootstrap
```

Bootstrapping requires the local service environment. Do not place a service key, email, or invitation token in a command argument, log, or committed file.

## Review and control

Every mutating command requires a specific reason and creates an immutable audit event.

```sh
pnpm admin audit
pnpm admin health
pnpm admin control ai_calls off "Provider incident drill"
pnpm admin control invitations off "Abuse containment drill"
pnpm admin control new_play off "Maintenance window"
pnpm admin run-eligibility RUN_UUID off "Confirmed synthetic traffic"
pnpm admin content-status SET_UUID pilot "Begin controlled pilot"
pnpm admin refresh-aggregates "Reconcile after eligibility review"
```

Re-enable a feature with the same `control ... on` form and an audit reason. Content publication is rejected until its exact ten approved pilot base rates and ten active global AI forecasts exist. Retirement is rejected while incomplete play or invitations exist.

The `health` output contains only aggregate AI, Circle-depth, and trust/safety rows. Delivery, local share action, claim, start, and completion are separate evidence; no email-open tracking exists.

## Recovery boundary

For a local recovery drill, stop new play, invitations, and AI calls first; take a local database backup; restore into a separate local instance; run `pnpm db:verify`; then re-enable only after the evidence matches. Production hosting, backups, alerts, domains, and provider credentials remain outside the local authorization envelope.
