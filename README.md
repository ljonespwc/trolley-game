# Trolley

Trolley is a browser-based social prediction game: choose High Stakes or Social
Stakes, make ten difficult choices, then discover whether someone who knows you
can predict those choices better than AI can.

The repository is currently local-only. The PRD remains the product authority;
this scaffold does not indicate that content, visual, pilot, or release gates
have passed. The complete local build uses coded scenario placeholders until a
final illustration direction and twenty-image manifest are approved.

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

## Verification

```bash
pnpm check
```
