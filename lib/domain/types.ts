export const userRoles = ["ADMIN", "PROVIDER", "BUYER"] as const;
export type UserRole = (typeof userRoles)[number];

export const agentOriginTypes = ["IMPORTED", "NATIVE", "CONNECTED"] as const;
export type AgentOriginType = (typeof agentOriginTypes)[number];

export const agentRuntimeTypes = [
  "MANUAL_PROVIDER",
  "API_WEBHOOK",
  "OPENCLAW_COMPAT",
] as const;
export type AgentRuntimeType = (typeof agentRuntimeTypes)[number];

export const agentStatuses = [
  "DRAFT",
  "PENDING_APPROVAL",
  "APPROVED",
  "REJECTED",
  "ARCHIVED",
] as const;
export type AgentStatus = (typeof agentStatuses)[number];

export const jobStatuses = [
  "DRAFT",
  "REQUESTED",
  "ACCEPTED",
  "FUNDED",
  "RUNNING",
  "DELIVERED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "SETTLED",
  "REFUNDED",
] as const;
export type JobStatus = (typeof jobStatuses)[number];

export const reviewDecisions = ["APPROVE", "REJECT"] as const;
export type ReviewDecision = (typeof reviewDecisions)[number];

export const reviewStatuses = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "NOT_REQUIRED",
] as const;
export type ReviewStatus = (typeof reviewStatuses)[number];

export const settlementModes = ["WL_MANUAL", "WL_OFFCHAIN_LEDGER"] as const;
export type SettlementMode = (typeof settlementModes)[number];

export const settlementStatuses = [
  "PENDING",
  "RECORDED",
  "SETTLED",
  "REFUNDED",
  "VOID",
] as const;
export type SettlementStatus = (typeof settlementStatuses)[number];

export const compatibilityStatuses = [
  "UNVERIFIED",
  "SELF_REPORTED",
  "VERIFIED",
  "BLOCKED",
] as const;
export type CompatibilityStatus = (typeof compatibilityStatuses)[number];

export const agentCategories = [
  "Document Summary",
  "Report Formatting",
  "Meeting Notes Structuring",
  "FAQ / Classification",
  "File / Data Transformation",
] as const;

export type JobStatusHistoryEntry = {
  status: JobStatus;
  changedAt: string;
  actor: string;
  note?: string;
};

export const runtimeLabels: Record<AgentRuntimeType, string> = {
  MANUAL_PROVIDER: "Manual provider",
  API_WEBHOOK: "API / webhook",
  OPENCLAW_COMPAT: "OpenClaw compatible",
};

export const originLabels: Record<AgentOriginType, string> = {
  IMPORTED: "Imported",
  NATIVE: "Native",
  CONNECTED: "Connected",
};

export const compatibilityLabels: Record<CompatibilityStatus, string> = {
  UNVERIFIED: "Unverified",
  SELF_REPORTED: "Self reported",
  VERIFIED: "Verified",
  BLOCKED: "Blocked",
};

export const agentStatusLabels: Record<AgentStatus, string> = {
  DRAFT: "Draft",
  PENDING_APPROVAL: "Pending approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  ARCHIVED: "Archived",
};

export const jobStatusLabels: Record<JobStatus, string> = {
  DRAFT: "Draft",
  REQUESTED: "Requested",
  ACCEPTED: "Accepted",
  FUNDED: "Funded",
  RUNNING: "Running",
  DELIVERED: "Delivered",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SETTLED: "Settled",
  REFUNDED: "Refunded",
};
