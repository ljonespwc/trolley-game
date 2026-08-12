# Trolley Release Playbook

**Purpose:** Give every agent in this repository one safe, repeatable procedure
for moving an approved local change through GitHub, hosted staging, and
production.

## 1. Authorization vocabulary

Lance's instruction determines the release boundary:

| Lance says | Authorized action |
| --- | --- |
| `Commit this` | Verify and create a local commit only. Do not push or deploy. |
| `Commit and push` | Verify, commit, and push the named branch. Do not deploy. |
| `Deploy to staging` | Deploy the approved commit to hosted staging and verify it. Do not change production. |
| `Commit and deploy to production` | Run the complete release procedure in this playbook, including commit, push, staging verification, production deployment, and post-deploy verification. |
| `Roll back production` | Resolve the exact known-good deployment, confirm the target, roll back, and verify production. |

Do not infer production authorization from approval of code, a request to
commit, a staging deployment, or a passing test suite. Stop for direction if
the requested environment is ambiguous.

## 2. Environment boundaries

- Local Next.js development uses the separate hosted staging Supabase project
  and staging Resend configuration.
- Production uses separate Supabase data and keys, application secrets, Resend
  webhook secret, Auth configuration, and Vercel environment variables.
- Never copy staging test data into production.
- Never run `supabase db reset`, local seed scripts, synthetic-result scripts,
  pgTAP reset suites, or other destructive test commands against staging or
  production.
- Keep application email allowlisted outside production. Do not broaden the
  allowlist or send to a new real recipient without explicit authorization.
- Keep the Supabase CLI unlinked during ordinary development. Link only the
  explicitly named project for a deliberate migration operation and unlink it
  afterward.
- Never print, log, commit, or expose secret values.

## 3. Pre-release check

Before committing or deploying:

1. Inspect `git status`, the current branch, the diff, and the intended release
   scope. Preserve unrelated user changes.
2. Confirm that tracked source contains no credentials and `.env.local` remains
   ignored.
3. Run focused tests for the changed behavior.
4. Run `pnpm check` before a production release. If it fails, fix only an
   in-scope cause or stop and report the blocker.
5. Record any manual verification that cannot be automated.

The release must identify an exact Git commit. Do not deploy a dirty worktree to
production.

## 4. Code-only release

For a change with no database migration or provider configuration:

1. Create a narrowly scoped commit with a descriptive message.
2. Push the approved branch to GitHub.
3. Deploy that exact commit to the Vercel staging environment.
4. Verify the staging deployment is Ready, `/api/health` reports application
   and database health, and the changed behavior passes a bounded smoke test.
5. If production deployment is authorized, deploy the same commit using the
   production environment configuration.
6. Verify `https://trolleygame.com/api/health`, the public domain, and the
   changed behavior. Inspect relevant runtime errors when the change affects a
   server boundary.
7. Report the commit, staging and production deployment IDs/URLs, tests, smoke
   coverage, and any remaining manual checks.

Staging success is evidence, not permission to deploy production unless Lance
already authorized the complete production release.

## 5. Database migration release

For any schema, RLS, function, trigger, or canonical hosted-content change:

1. Add a new forward-only migration. Never edit a migration already applied to
   a hosted database.
2. Review the SQL for destructive or irreversible effects, lock risk, data
   backfills, and application compatibility.
3. Run the non-destructive repository checks that do not target a shared hosted
   database.
4. Link the Supabase CLI explicitly to staging, compare migration history, and
   apply only the pending committed migrations.
5. Verify staging schema/content state and run the affected application smoke
   tests.
6. If production deployment is authorized, compare production migration
   history and apply the same pending migrations before deploying code that
   depends on them.
7. Deploy the exact application commit to production and verify health and the
   affected data path.
8. Unlink the Supabase CLI.

If a migration is unsafe to reverse, state that before production application
and name the roll-forward recovery approach. Never repair hosted drift silently
through dashboard edits.

## 6. Provider and environment changes

Changes to Vercel variables, Supabase Auth, Resend, DNS, certificates, AI
providers, quotas, or billing require direct verification in the actual target
environment.

- Start provider work through the installed connector/API or provider CLI.
  Use scoped SQL for Supabase schema and RLS inspection when appropriate. Do
  not default to Chrome for state that Supabase, Vercel, GitHub, or Resend can
  expose programmatically.
- Use a provider dashboard only for a UI-only operation, unavoidable
  interactive authorization or billing confirmation, or an explicit request
  from Lance for visual dashboard work. State the missing API/CLI capability
  before opening the browser.
- Keep staging and production values independently scoped.
- A Vercel environment-variable change applies only to a new deployment; deploy
  and verify the affected environment afterward unless the task is explicitly
  configuration-only preparation.
- Keep the production and staging Resend webhook endpoints and signing secrets
  separate.
- Stop for Lance if the action adds spend, changes a sending domain, broadens
  external recipients, deletes provider data, requires a product decision, or
  creates another material external commitment not already authorized.

## 7. Production verification

A production deployment is not complete until all applicable checks pass:

- Vercel reports the deployment Ready.
- `https://trolleygame.com/` returns successfully over HTTPS.
- `https://trolleygame.com/api/health` reports both application and database
  health.
- The changed user path receives a bounded smoke test.
- Database migration history matches the intended release when migrations were
  included.
- Email, Auth, AI, or webhook behavior is checked when the release touched that
  provider boundary.
- The working tree is clean and the pushed commit is identifiable.

Do not claim exhaustive gameplay, physical-device, deliverability, load, legal,
or final public-launch approval unless those checks were actually performed.

## 8. Rollback

For an application-only regression, prefer Vercel rollback to the exact last
known-good immutable production deployment, then verify the domain and health
endpoint.

Database migrations are forward-only. Do not revert hosted database history or
run destructive restore commands without explicit authorization and a reviewed
recovery plan. When code rollback is incompatible with a migrated schema,
prefer a compatible roll-forward fix.

After any rollback, report the failed deployment, restored deployment, health
evidence, data impact, and the next corrective action.

## 9. Release report

Every completed production release report should state:

- exact Git commit and branch;
- tests and focused checks run;
- staging deployment ID/URL and result;
- production deployment ID/URL and result;
- migration head or `no database change`;
- provider/configuration changes, without secret values;
- production health and changed-path smoke result;
- remaining manual checks or known limitations; and
- rollback target.
