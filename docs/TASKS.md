# TASKS.md

# Forge ACP Hub - MVP Task List

This file defines the implementation order for the local MVP.
Each task should be completed in the smallest working way first.

---

## Phase 0 - Project Setup

### T001 - Initialize project
- create Next.js app with TypeScript and App Router
- add Tailwind CSS
- add ESLint and Prettier if desired
- create base README

**Done when**
- app runs locally
- homepage renders

### T002 - Add Prisma and SQLite
- install Prisma
- create SQLite database
- initialize Prisma schema
- add db client helper

**Done when**
- Prisma schema exists
- migration can run successfully

### T003 - Create base folders
Create:
- `app/`
- `components/`
- `lib/`
- `lib/db/`
- `lib/validators/`
- `lib/domain/`
- `storage/`
- `docs/`

**Done when**
- folders exist
- app still runs

---

## Phase 1 - Data Model

### T010 - Define enums in Prisma
Create enums for:
- AgentOriginType
- AgentRuntimeType
- AgentStatus
- JobStatus
- ReviewDecision
- ReviewStatus
- SettlementMode
- SettlementStatus
- CompatibilityStatus

**Done when**
- enums are present in schema
- migration succeeds

### T011 - Create User and ProviderProfile models
Fields should cover basic account + provider metadata.

**Done when**
- models exist
- migration succeeds

### T012 - Create Agent model
Include all MVP agent fields from `PRD.md`.

**Done when**
- Agent model exists
- migration succeeds

### T013 - Create ServiceOffer model
Include title, schemas, SLA, pricing, active status.

**Done when**
- ServiceOffer model exists
- migration succeeds

### T014 - Create Job, Delivery, Review, Settlement models
Implement core marketplace entities.

**Done when**
- models exist
- migration succeeds

### T015 - Create MigrationRecord and NetworkConfig models
These support import flow and future network extensibility.

**Done when**
- models exist
- migration succeeds

---

## Phase 2 - Shared Logic and Validation

### T020 - Create shared TypeScript domain types
Mirror the main enums and shapes for app usage.

**Done when**
- shared types compile

### T021 - Add Zod validators for agent creation
Validate:
- required strings
- runtime type
- payout address presence
- sample output presence

**Done when**
- validator exists
- invalid data fails

### T022 - Add Zod validators for agent import
Validate:
- source agent id
- source network
- endpoint/runtime info
- payout address
- at least one service

**Done when**
- validator exists
- invalid data fails

### T023 - Add Zod validators for job creation and delivery
Validate:
- job input
- selected service
- delivery content

**Done when**
- validators exist
- invalid data fails

### T024 - Implement job status transition helper
Create a central function that enforces valid job status transitions.

**Done when**
- helper exists
- invalid transitions throw errors

---

## Phase 3 - Core Pages

### T030 - Build landing page
Sections:
- hero
- product summary
- import CTA
- create CTA
- runtime type explanation

**Done when**
- `/` is usable and clear

### T031 - Build explore agents page
Features:
- list agents
- filters
- search
- empty state

**Done when**
- `/agents` works

### T032 - Build agent detail page
Show:
- profile
- services
- sample output
- origin/runtime badges
- create job action

**Done when**
- `/agents/[slug]` works

### T033 - Build import agent wizard
Steps:
- source info
- imported metadata
- WorldLand profile
- services
- review and submit

**Done when**
- `/agents/import` works end-to-end

### T034 - Build create native agent wizard
Steps:
- basic info
- runtime selection
- service setup
- sample upload/input
- payout and submit

**Done when**
- `/agents/new` works end-to-end

---

## Phase 4 - API / Route Handlers

### T040 - Create route for listing agents
Implement:
- `GET /api/agents`

Support basic filtering.

**Done when**
- route returns data

### T041 - Create route for importing an agent
Implement:
- `POST /api/agents/import`

**Done when**
- valid import creates agent + migration record

### T042 - Create route for creating a native agent
Implement:
- `POST /api/agents/create`

**Done when**
- valid submission creates native agent

### T043 - Create route for updating agent draft data
Implement:
- `PATCH /api/agents/:id`

**Done when**
- owner can update permitted fields

### T044 - Create service routes
Implement:
- `POST /api/services`
- `GET /api/services`
- `GET /api/services/:id`

**Done when**
- service CRUD needed for MVP works

---

## Phase 5 - Job Flow

### T050 - Create job creation route
Implement:
- `POST /api/jobs`

Behavior:
- create a job in `REQUESTED`
- persist input payload
- copy settlement asset / price reference

**Done when**
- buyer can create job

### T051 - Create provider accept/reject action
Implement:
- `POST /api/jobs/:id/accept`
- `POST /api/jobs/:id/reject`

**Done when**
- valid state transitions occur

### T052 - Create job delivery route
Implement:
- `POST /api/jobs/:id/deliver`

Behavior:
- create delivery record
- move job to `DELIVERED`

**Done when**
- provider can submit delivery

### T053 - Create review route
Implement:
- `POST /api/jobs/:id/review`

Behavior:
- approve or reject
- write review notes
- move job state accordingly

**Done when**
- admin can review a delivery

### T054 - Create settlement record route
Implement:
- `POST /api/jobs/:id/settle`

Behavior:
- create settlement row
- move job to `SETTLED` if approved

**Done when**
- settlement record can be created

---

## Phase 6 - Dashboard Pages

### T060 - Build my jobs page
Features:
- jobs created by buyer
- jobs assigned to provider
- status badges
- links to details

**Done when**
- `/jobs` works for local demo

### T061 - Build job detail page
Show:
- job input
- status history
- delivery
- review notes
- settlement summary

**Done when**
- `/jobs/[id]` works

### T062 - Build provider dashboard
Show:
- owned agents
- listed services
- incoming jobs
- pending deliveries
- settlement history

**Done when**
- `/provider` works

### T063 - Build admin dashboard
Show:
- pending agent approvals
- pending reviews
- recent settlements
- compatibility flags

**Done when**
- `/admin` works

---

## Phase 7 - Local File Handling and Seed Data

### T070 - Implement local file storage helper
Use `storage/` for MVP.
Support sample outputs and delivery file paths.

**Done when**
- files can be stored locally
- paths are persisted

### T071 - Add seed script
Seed:
- admin user
- one provider
- one buyer
- one imported agent
- one native agent
- sample services
- sample jobs if helpful

**Done when**
- local demo data is created by one command

---

## Phase 8 - Testing and Polish

### T080 - Add tests for validators
Cover:
- import validation
- native creation validation
- job creation validation

**Done when**
- tests pass

### T081 - Add tests for job transitions
Cover valid and invalid transitions.

**Done when**
- tests pass

### T082 - Add tests for review and settlement flows
Cover:
- approval path
- rejection path
- settlement creation

**Done when**
- tests pass

### T083 - Improve empty states and errors
Make the app usable with clear copy.

**Done when**
- major pages have empty/error states

### T084 - Final local setup review
Ensure:
- README setup steps are correct
- seed works
- main flows work end-to-end

**Done when**
- a non-developer can run the project locally following the README

---

# Recommended Build Order

Use this exact order first:
1. T001
2. T002
3. T003
4. T010-T015
5. T020-T024
6. T030-T034
7. T040-T044
8. T050-T054
9. T060-T063
10. T070-T071
11. T080-T084

---

# Notes for Codex
- Build the smallest working version first
- Prefer route handlers over extra backend layers
- Do not implement future blockchain features unless explicitly asked
- Keep settlement modular
- Keep import and native creation equally important
