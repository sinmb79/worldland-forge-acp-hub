# W-AI-Agent-Hub

W-AI-Agent-Hub is a local ACP-style registry MVP for discovering, ranking, registering,
configuring, and guiding requests to agent profiles without leaning on the old marketplace
framing.

The app supports:
- importing existing ACP / OpenClaw-compatible agents
- creating new native agents
- registering connected external runtimes
- browsing ranked agent profiles
- managing owned agents from a dedicated workspace
- guided request composition through the navigator flow
- operator delivery submission
- review and settlement records

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- Prisma + SQLite
- Zod validation
- Local file storage in [`storage/`](./storage)

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Apply the Prisma migration:

```bash
npx prisma migrate dev
```

3. Seed demo data:

```bash
npm run db:seed
```

4. Start the app:

```bash
npm run dev
```

5. Open [http://localhost:3000/sign-in](http://localhost:3000/sign-in) and choose a demo user.

## Demo Accounts

The seed script creates these local users:

- `admin@forge.local`
- `provider@forge.local`
- `buyer@forge.local`

## Useful Scripts

```bash
npm run dev
npm run build
npm run lint
npm run test
npm run e2e
npm run e2e:install
npm run db:seed
npm run db:seed:bootstrap
npx prisma studio
```

## Main Routes

- `/` landing page
- `/agents` public registry / explore
- `/agents/import` imported agent submission
- `/agents/new` native or connected agent creation
- `/agents/[slug]` agent detail with job creation
- `/jobs` job list for current session
- `/jobs/[id]` job detail with provider/admin actions
- `/provider` provider dashboard
- `/admin` admin dashboard
- `/sign-in` local demo auth selector

## API Routes

- `GET /api/agents`
- `POST /api/agents/import`
- `POST /api/agents/create`
- `PATCH /api/agents/:id`
- `POST /api/agents/:id/approve`
- `POST /api/agents/:id/reject`
- `GET /api/services`
- `POST /api/services`
- `GET /api/services/:id`
- `POST /api/jobs`
- `POST /api/jobs/:id/accept`
- `POST /api/jobs/:id/reject`
- `POST /api/jobs/:id/deliver`
- `POST /api/jobs/:id/review`
- `POST /api/jobs/:id/settle`

## Testing

Current automated coverage includes:

- validator checks for native/import/job input
- job status transition rules
- review approval / rejection outcome logic
- settlement adapter draft creation
- browser E2E for buyer -> provider -> admin flow

Run the suite with:

```bash
npm run test
```

Install the Playwright browser once, then run the smoke flow with:

```bash
npm run e2e:install
npm run e2e
```

The E2E script will:

- reseed the database
- reuse an existing dev server on `127.0.0.1:3000` or start one
- create a buyer job
- accept and deliver it as provider
- approve and settle it as admin
- write screenshots and a JSON report to `output/playwright/`

## CI

GitHub Actions workflow is included at [`.github/workflows/ci.yml`](./.github/workflows/ci.yml).

It runs:

- `npm run lint`
- `npm run test`
- `npm run build`
- `npm run e2e`

Playwright screenshots and the JSON report are uploaded as workflow artifacts.

## Render Deploy

Render Blueprint is included at [`render.yaml`](./render.yaml).

This project uses SQLite and local file storage, so the Blueprint mounts a persistent disk and points:

- `DATABASE_URL` to `/var/data/dev.db`
- `STORAGE_ROOT` to `/var/data/storage`

The Render start command runs migrations, performs a safe bootstrap seed, and then starts Next.js:

```bash
npx prisma migrate deploy && npm run db:seed:bootstrap && npm run start -- --hostname 0.0.0.0 --port $PORT
```

Because `db:seed:bootstrap` skips when users already exist, redeploys do not wipe existing data.

## Notes

- The auth flow is intentionally a local placeholder using cookies and seeded users.
- Settlement is record-based for the MVP. It does not implement on-chain escrow.
- `docs/` still contains the PRD, task list, and original planning prompts used to guide implementation.
