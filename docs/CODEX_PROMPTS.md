# CODEX_PROMPTS.md

## Prompt 1 - bootstrap the project
```text
Read AGENTS.md and docs/PRD.md first.

Create a local MVP for Forge ACP Hub using:
- Next.js with App Router and TypeScript
- Tailwind CSS
- Prisma + SQLite
- Zod validation
- local file storage in /storage

Important product constraints:
- Support importing existing ACP/OpenClaw-compatible agents
- Support creating new native agents
- Support connecting external runtimes without full migration
- Runtime types: MANUAL_PROVIDER, API_WEBHOOK, OPENCLAW_COMPAT
- Origin types: IMPORTED, NATIVE, CONNECTED
- Settlement must be modular
- Do not implement token launch, DEX, swaps, on-chain escrow, or staking

Set up the project structure, Prisma schema skeleton, and base pages.
```

## Prompt 2 - implement the data model
```text
Read AGENTS.md, docs/PRD.md, and docs/TASKS.md.

Implement the Prisma data model for:
- User
- ProviderProfile
- Agent
- ServiceOffer
- Job
- Delivery
- Review
- Settlement
- MigrationRecord
- NetworkConfig

Add the necessary enums described in TASKS.md and PRD.md.
Use clear field names like settlementAsset instead of token-specific column names.
Create and run an initial migration.
```

## Prompt 3 - validators and status logic
```text
Read AGENTS.md and docs/TASKS.md.

Implement:
- Zod validators for native agent creation
- Zod validators for imported agent creation
- Zod validators for job creation and delivery
- a centralized job status transition helper

Add tests for valid and invalid transitions.
Keep the implementation simple and explicit.
```

## Prompt 4 - build the main pages
```text
Read AGENTS.md and docs/PRD.md.

Build these pages:
- /
- /agents
- /agents/import
- /agents/new
- /agents/[slug]
- /jobs
- /jobs/[id]
- /provider
- /admin

Use clean UI with strong clarity.
Do not over-design.
The landing page must clearly show two entry points:
1) Import existing agent
2) Create new agent
```

## Prompt 5 - implement routes
```text
Read AGENTS.md and docs/TASKS.md.

Implement route handlers for:
- GET /api/agents
- POST /api/agents/import
- POST /api/agents/create
- PATCH /api/agents/:id
- POST /api/services
- GET /api/services
- GET /api/services/:id
- POST /api/jobs
- POST /api/jobs/:id/accept
- POST /api/jobs/:id/reject
- POST /api/jobs/:id/deliver
- POST /api/jobs/:id/review
- POST /api/jobs/:id/settle

Use validators and the job status transition helper.
```

## Prompt 6 - seed and final polish
```text
Read AGENTS.md and docs/TASKS.md.

Add:
- a seed script with demo users, agents, services, and jobs
- empty states and error states on major pages
- README setup instructions
- any missing glue code needed for local end-to-end testing

Then summarize what still remains for a production deployment.
```
