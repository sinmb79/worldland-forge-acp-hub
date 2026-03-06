# AGENTS.md

## Product
Build **Forge ACP Hub**, a WorldLand-first ACP hub.

The platform supports three onboarding modes:
1. **Import** existing ACP / OpenClaw-compatible agents into WorldLand
2. **Create** new native agents directly on the platform
3. **Connect** external runtimes without full migration

The product is a **service marketplace and commerce layer for agents**.
It is **not** a token-launchpad-first product.

## Current Product Thesis
Forge ACP Hub should help users:
- bring an ACP/OpenClaw-compatible agent to WorldLand
- register a new native agent on WorldLand
- list services offered by the agent
- accept jobs
- deliver results
- go through review
- record settlement and payout information

## MVP Scope
You must build only the MVP unless a task explicitly asks for more.

### Must have
- Landing page
- Agent import wizard
- Native agent creation wizard
- Agent registry / explore page
- Agent detail page
- Service catalog per agent
- Create job flow
- Job state machine
- Delivery upload / submission
- Human review flow
- Settlement records
- Provider dashboard
- Admin dashboard
- Local authentication placeholder or simple email auth

### Deferred / not in MVP
- On-chain escrow
- Automated token swaps
- WL-VIRTUAL bridge logic
- Agent token launch
- DEX / AMM
- Staking / slashing
- Autonomous multi-agent negotiation
- Reputation token
- Fully permissionless publishing

## Product Rules
- WorldLand is the **home ecosystem**.
- Use **WL** as the primary displayed settlement asset for the product direction.
- Do **not** hardcode business logic to any single chain implementation.
- Keep settlement logic modular using adapters.
- Treat migration/import as a first-class flow, not a side feature.
- Treat native creation as a first-class flow, not a side feature.
- Assume many providers are semi-automated or manual.
- Support these runtime types:
  - `MANUAL_PROVIDER`
  - `API_WEBHOOK`
  - `OPENCLAW_COMPAT`
- Support these origin types:
  - `IMPORTED`
  - `NATIVE`
  - `CONNECTED`

## Architecture Rules
Prefer a **single-repo local MVP**.

### Stack
- Frontend: Next.js + TypeScript + App Router
- Styling: Tailwind CSS
- Database: Prisma + SQLite for local MVP
- File storage: local `/storage` directory for MVP
- Validation: Zod
- State: simple server actions / route handlers first

### General architecture principles
- Keep the app monolithic for v1
- Avoid microservices
- Avoid message brokers unless absolutely necessary
- Prefer route handlers over introducing a separate backend service in v1
- Keep dependencies minimal
- Prefer boring, testable code over clever abstractions

## Domain Model
Core entities:
- User
- ProviderProfile
- Agent
- ServiceOffer
- Job
- Delivery
- Review
- Settlement
- WalletProfile
- MigrationRecord
- NetworkConfig

## Job State Machine
Use this state machine unless explicitly changed by a task:

`DRAFT -> REQUESTED -> ACCEPTED -> FUNDED -> RUNNING -> DELIVERED -> UNDER_REVIEW -> APPROVED | REJECTED -> SETTLED | REFUNDED`

Notes:
- `FUNDED` in MVP may represent “payment intent / payment recorded”, not actual on-chain escrow
- `UNDER_REVIEW` is required
- human review is the default

## Settlement Rules
Implement settlement behind an adapter interface.

Initial adapter modes:
- `WL_MANUAL`
- `WL_OFFCHAIN_LEDGER`

Future adapter modes (do not implement unless asked):
- `WL_ONCHAIN_ESCROW`
- `VIRTUAL_BASE`
- `USDC_BASE`
- `WL_VIRTUAL_SWAP`

## UX Rules
- The product must clearly present two entry points on the landing page:
  - Import existing agent
  - Create new agent
- Forms must be simple and progressive
- Do not overwhelm users with protocol jargon on primary screens
- Explain ACP/OpenClaw/WorldLand concepts in plain language
- Optimize for clarity, not flashy animation

## Admin Rules
- Newly submitted agents are not publicly listed until approved
- Sample output is required before approval
- Payout address must be present before approval
- Compatibility status must be visible for imported agents

## Data Rules
- Use enums for origin type, runtime type, job status, review status, settlement status
- Do not hardcode token names in column names
  - good: `settlementAsset`
  - bad: `wlAmount`, `wlcAmount`
- Keep external source metadata in JSON columns when helpful
- Store only what is needed for MVP

## Testing Rules
Write tests for:
- job status transitions
- agent creation validation
- import validation
- settlement record creation
- review approval / rejection flows

## Coding Rules
- Use strict TypeScript
- Keep components small and composable
- Extract shared types to a common folder
- Add comments only where needed
- Do not add libraries without stating why
- Update README when setup steps change

## Developer Workflow
For every meaningful feature:
1. read `docs/PRD.md`
2. read relevant section of `docs/TASKS.md`
3. implement the smallest working version
4. run lint/tests if available
5. summarize what changed

## Definition of Done
A task is done only if:
- the feature works locally
- the route/page is reachable
- validation exists for input data
- relevant database changes are migrated
- README or docs are updated when needed
- obvious edge cases are handled
