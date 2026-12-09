# Relay

A sales workspace: companies, contacts, deals and a pipeline board, with an inbox
that keeps the next step in view. Built with Next.js 16 (App Router), Prisma 7 on
Postgres, Tailwind 4 and shadcn-style components, and NextAuth v5 credentials.

The site runs at **https://relay-crm-eta.vercel.app**.

## Try it

Sign in with the demo account:

| Account | Email | Password | Can do |
| --- | --- | --- | --- |
| Demo | `ibrahim@relay.dev` | `relay-demo` | Read everything. Every write is refused on the server. |
| Owner (local only) | `youssef@relay.dev` | `relay-owner` | Everything. Created by a local seed, never by a production one. |

The demo account has the admin role, so it sees the same screens, the same menus
and the same enabled controls as the owner. The difference is enforced in
`requireCan()` on the server: a click opens the dialog, fills it in, and the save
comes back with the read-only message. Resetting the demo data is the one write
the demo account may make, and it is limited to the demo workspace.

## Setup

Needs Node 22 and a Postgres database.

```bash
npm install                     # postinstall runs prisma generate
cp .env.example .env.local      # or write the two variables by hand (see below)
npx prisma migrate deploy       # builds the schema from the migrations
npm run db:seed                 # the demo workspace and both accounts
npm run dev                     # http://localhost:3000
```

## Environment

| Variable | Required | What it is |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string. Neon works; a pooled URL is expected. |
| `AUTH_SECRET` | yes | NextAuth signing secret. `openssl rand -base64 32`. |
| `NEXT_PUBLIC_SITE_URL` | no | Public origin for canonical links, Open Graph, `robots.txt` and the sitemap. Defaults to the Vercel URL above. Set it when a custom domain is live. |
| `SEED_TARGET` | no | `local` or `production`. Otherwise inferred: `VERCEL_ENV=production` or `NODE_ENV=production` means production. |
| `SEED_OWNER_PASSWORD` | no | Creates the owner account on a production seed with a password that is not in this repository. Without it a production seed creates no owner account. |
| `DEMO_WORKSPACE` | no | `false` turns off the reset-demo control on this deployment. |

`.env.local` is read first, then `.env`. Both are git-ignored.

## Database

The schema lives in `prisma/schema.prisma`; the migrations in `prisma/migrations`
are the source of truth, and `prisma migrate deploy` alone builds a fresh
database:

```bash
npx prisma migrate deploy
```

A database created before the `Workspace` migration with `prisma db push` already
has that table. Do not let `migrate deploy` try to create it again; record the
migration as applied instead:

```bash
npx prisma migrate resolve --applied 20261209120000_workspace
```

`prisma db push` still works for throwaway databases during development, but it
does not write migration files, so a change made with it needs a migration
before anyone else can build the schema.

### The seed

`npm run db:seed` runs `prisma/seed.ts`, which calls `seedDatabase()` in
`lib/seed.ts`. The same function backs **Settings → Data → Reset demo data**, so a
reset lands exactly the workspace a fresh install produces.

The seed is idempotent: it upserts the stages, companies and accounts, renames
contacts in place rather than recreating them, and leaves records that already
exist alone.

What it creates depends on where it runs:

* **Local** (`NODE_ENV` not production, or `SEED_TARGET=local`): the demo
  workspace, the demo account, and the owner account with the password above.
* **Production** (`VERCEL_ENV=production`, `NODE_ENV=production`, or
  `SEED_TARGET=production`): the demo workspace and the demo account only. The
  owner account is not created and an existing one is not touched, because its
  local password is in this repository. Set `SEED_OWNER_PASSWORD` to create it
  with a password of your own; everything the owner would have owned belongs to
  the demo account otherwise.

The reset control in Settings refuses to run unless the database really is the
demo (the demo account has to be there) and `DEMO_WORKSPACE` is not `false`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 3000. |
| `npm run build` / `npm start` | Production build and server. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm run lint` | Next lint. |
| `npm run db:push` | Push the schema without a migration (throwaway databases only). |
| `npm run db:seed` | Seed or top up the workspace. |

## Deploying

Vercel builds with `npm run build`; `postinstall` runs `prisma generate`, so no
extra build step is needed. Set `DATABASE_URL` and `AUTH_SECRET` in the project's
environment variables, and `NEXT_PUBLIC_SITE_URL` once a custom domain replaces
the Vercel URL. Migrations are not run automatically: run
`npx prisma migrate deploy` against the production database, then seed it once.

Nothing in the app depends on the host name or on localhost.

## Layout

```
app/(app)/        the signed-in workspace: dashboard, deals, companies, contacts, tasks, inbox, settings
app/login/        the sign-in screen
app/api/auth/     NextAuth route handlers
lib/actions/      server actions, each one starting with requireCan()
lib/auth/         the session, the permission matrix (can.ts) and the guard
lib/queries/      the reads behind each screen
lib/seed.ts       the demo workspace, shared by the seed script and the reset control
prisma/           schema and migrations
```

Metadata, icons and the social card live next to the root layout:
`app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`, `app/opengraph-image.png`,
`app/twitter-image.png`, plus `app/manifest.ts`, `app/robots.ts` and
`app/sitemap.ts`.
