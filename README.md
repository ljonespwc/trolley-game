# Trolley

Trolley is a browser-based social prediction game: choose High Stakes or Social
Stakes, make ten difficult choices, then discover whether someone who knows you
can predict those choices better than AI can.

The repository is currently local-only. The PRD remains the product authority;
this scaffold does not indicate that content, visual, pilot, or release gates
have passed. The complete local build uses coded scenario placeholders until a
final illustration direction and twenty-image manifest are approved.

## Fresh-agent full build

Open a new Codex task in this folder and paste the prompt from
[`trolley-full-build-kickoff.md`](trolley-full-build-kickoff.md). That prompt
authorizes the complete locally executable build as a sequence of verified,
committed milestones, including bounded live OpenAI or Gemini prediction calls.
Pilots, final art, cloud resources, unrelated provider spend, legal review, and
deployment remain outside its authority.

## Local prerequisites

- Node.js 20.9 or newer
- pnpm
- Supabase CLI
- A Docker-compatible runtime for the local Supabase stack

## Application

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open <http://localhost:3000>.

## Local Supabase

The local database does not require a Supabase account or cloud project.

```bash
pnpm db:start
pnpm db:status
pnpm db:stop
```

`pnpm db:start` prints the local API URL, anon key, service-role key, Studio
URL, and local email-inbox URL. Put only the required local values in
`.env.local`; never commit that file.

The Trolley local profile runs Postgres, Auth, REST, Storage, Studio, and the
development email inbox. Realtime, Supabase Edge Runtime, and Supabase's local
analytics/log stack are intentionally disabled because V1 assigns those jobs to
ordinary asynchronous application flows, Next.js server boundaries, and a
later analytics-provider decision.

## Verification

```bash
pnpm check
```
