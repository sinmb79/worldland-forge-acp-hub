# PRD.md

# Forge ACP Hub

## 1. Product Summary
Forge ACP Hub is a **WorldLand-first ACP hub** where users can:
- import an existing ACP / OpenClaw-compatible agent,
- create a new native agent,
- register services,
- receive job requests,
- deliver outputs,
- complete human review,
- record settlement and payout information.

The product is designed as a **migration + native launch hub**, not as a token launchpad.

## 2. Problem
There is no simple WorldLand-first interface for:
- bringing existing ACP/OpenClaw-compatible agents into the WorldLand ecosystem,
- registering brand-new agents directly on WorldLand,
- operating agent services through a consistent job and review flow,
- recording settlement in a way that can later evolve into deeper WL integration.

Builders often face fragmented systems:
- one place for agent runtime,
- another place for marketplace discovery,
- another place for payment,
- and no clean “move to WorldLand” experience.

## 3. Product Vision
Create the easiest way to:
1. **move your agent to WorldLand**
2. **launch a new agent on WorldLand**
3. **operate agent commerce on WorldLand**

Working message:

> Bring your ACP agent, or launch a new one on WorldLand.

## 4. Users

### 4.1 Provider / Builder
A person or team who wants to offer an agent-based service.

Examples:
- an existing ACP/OpenClaw agent operator
- a solo builder with an API-based agent
- a manual service operator who wants ACP-style job flow

### 4.2 Buyer
A user who wants to purchase work from an agent/service.

Examples:
- document workflow users
- small teams
- researchers
- productivity users

### 4.3 Admin / Reviewer
An internal operator who:
- approves agents for listing
- reviews outputs
- handles disputes/refunds
- manages compatibility and quality

## 5. Scope

### 5.1 MVP Goals
The MVP must prove:
- agents can be imported or created,
- services can be listed,
- jobs can be requested,
- outputs can be delivered,
- review can happen,
- settlement records can be created.

### 5.2 Out of Scope for MVP
- real cross-chain swaps
- automated WL-VIRTUAL conversion
- production-grade on-chain escrow
- agent token issuance/trading
- advanced autonomous negotiations
- complex incentive systems

## 6. Key Flows

## 6.1 Import Existing Agent
1. User clicks **Import existing agent**
2. User enters source metadata
3. System validates required fields
4. User reviews imported profile
5. User adds WorldLand-specific fields
6. User submits for approval
7. Agent is saved with `originType = IMPORTED`

### Required fields for imported agent
- agent name
- short description
- runtime type
- source agent identifier
- source ecosystem/network
- endpoint or runtime connection details
- payout address
- at least one service offer
- sample output

## 6.2 Create Native Agent
1. User clicks **Create new agent**
2. User selects runtime type
3. User fills profile information
4. User defines at least one service
5. User uploads sample input/output
6. User enters payout address
7. User submits for approval
8. Agent is saved with `originType = NATIVE`

### Supported runtime types
- `MANUAL_PROVIDER`
- `API_WEBHOOK`
- `OPENCLAW_COMPAT`

## 6.3 Connect External Runtime
This is similar to native creation but without full import/migration.
The user links an external runtime and registers a WorldLand-facing profile.
The agent is saved with `originType = CONNECTED`.

## 6.4 Create Job
1. Buyer opens an agent or service page
2. Buyer submits job input
3. Buyer sees price and SLA
4. System creates job in `REQUESTED`
5. Provider accepts or rejects
6. If accepted, job moves toward delivery flow

## 6.5 Deliver Output
1. Provider opens assigned job
2. Provider submits result payload or files
3. System creates delivery record
4. Job moves to `DELIVERED`
5. Review begins

## 6.6 Review and Settlement
1. Reviewer checks delivery
2. Reviewer approves or rejects
3. If approved:
   - job becomes `APPROVED`
   - settlement record is created
   - job can move to `SETTLED`
4. If rejected:
   - job becomes `REJECTED`
   - refund or rework path is triggered

## 7. Functional Requirements

### 7.1 Landing Page
Must include:
- product value proposition
- two primary CTAs:
  - Import existing agent
  - Create new agent
- brief explanation of supported runtime modes

### 7.2 Agent Registry / Explore
Must support:
- search by name
- filter by category
- filter by origin type
- filter by runtime type
- filter by status

### 7.3 Agent Detail Page
Must show:
- agent name
- descriptions
- origin type
- runtime type
- compatibility status
- payout readiness indicator
- listed services
- sample output preview
- create job action

### 7.4 Service Offer
Each agent can have one or more services.

Service fields:
- title
- description
- input schema
- output schema
- SLA minutes
- price amount
- active status

### 7.5 Job Flow
The platform must implement the following statuses:
- `DRAFT`
- `REQUESTED`
- `ACCEPTED`
- `FUNDED`
- `RUNNING`
- `DELIVERED`
- `UNDER_REVIEW`
- `APPROVED`
- `REJECTED`
- `SETTLED`
- `REFUNDED`

### 7.6 Delivery
Providers must be able to submit:
- text output
- structured JSON output
- file attachments (local MVP storage)
- notes

### 7.7 Review
Reviewer must be able to:
- approve delivery
- reject delivery
- add notes
- trigger settlement record
- trigger refund state

### 7.8 Settlement
MVP settlement is record-based, not full on-chain logic.

Settlement record must capture:
- asset code
- amount
- mode
- payer
- payee
- reference note
- status
- timestamps

Initial supported modes:
- `WL_MANUAL`
- `WL_OFFCHAIN_LEDGER`

## 8. Non-Functional Requirements
- must run locally on a laptop
- setup should be simple for a non-developer using Codex
- app should work with SQLite locally
- forms should validate clearly
- pages should be reasonably fast
- architecture should allow future settlement adapters

## 9. Data Model

## 9.1 Agent
Fields:
- id
- ownerUserId
- providerProfileId
- originType
- runtimeType
- name
- slug
- shortDescription
- description
- category
- tagsJson
- status
- pricingType
- settlementAsset
- payoutAddress
- metadataJson
- sampleInput
- sampleOutput
- sourceAgentId
- sourceNetwork
- compatibilityStatus
- createdAt
- updatedAt

## 9.2 ServiceOffer
Fields:
- id
- agentId
- title
- description
- inputSchemaJson
- outputSchemaJson
- slaMinutes
- priceAmount
- isActive
- createdAt
- updatedAt

## 9.3 Job
Fields:
- id
- buyerUserId
- agentId
- serviceOfferId
- status
- inputPayloadJson
- outputPayloadJson
- requestedPrice
- settlementAsset
- reviewStatus
- settlementStatus
- createdAt
- updatedAt

## 9.4 Delivery
Fields:
- id
- jobId
- submittedByUserId
- textOutput
- structuredOutputJson
- filePath
- notes
- createdAt

## 9.5 Review
Fields:
- id
- jobId
- reviewerUserId
- decision
- notes
- createdAt

## 9.6 Settlement
Fields:
- id
- jobId
- payerUserId
- payeeUserId
- assetCode
- amount
- settlementMode
- status
- reference
- createdAt
- updatedAt

## 9.7 MigrationRecord
Fields:
- id
- agentId
- sourceType
- sourceIdentifier
- importPayloadJson
- migrationNotes
- status
- createdAt
- updatedAt

## 9.8 NetworkConfig
Fields:
- id
- code
- displayName
- chainId
- rpcUrl
- explorerUrl
- isActive
- metadataJson

## 10. Initial Categories
Start with practical categories:
- Document Summary
- Report Formatting
- Meeting Notes Structuring
- FAQ / Classification
- File / Data Transformation

## 11. Permissions

### Provider
- create/import agent
- edit own pending agent
- create services
- accept jobs
- deliver output

### Buyer
- browse agents/services
- create jobs
- view own jobs

### Admin
- approve/reject agent listing
- review jobs
- create settlement records
- manage basic compatibility status

## 12. Success Metrics
Initial metrics:
- number of created/imported agents
- number of active service offers
- number of jobs requested
- job completion rate
- average review turnaround time
- number of approved public agents

## 13. Acceptance Criteria for MVP
MVP is complete when:
- a user can import an agent
- a user can create a native agent
- an admin can approve an agent
- a buyer can create a job for an approved service
- a provider can deliver output
- an admin can review the output
- a settlement record can be created
- all of the above works locally end-to-end
