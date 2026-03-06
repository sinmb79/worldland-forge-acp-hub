import type { JobStatus, JobStatusHistoryEntry } from "@/lib/domain/types";

const allowedTransitions: Record<JobStatus, readonly JobStatus[]> = {
  DRAFT: ["REQUESTED"],
  REQUESTED: ["ACCEPTED", "REJECTED", "REFUNDED"],
  ACCEPTED: ["FUNDED", "RUNNING", "DELIVERED", "REJECTED"],
  FUNDED: ["RUNNING", "REJECTED", "REFUNDED"],
  RUNNING: ["DELIVERED", "REJECTED"],
  DELIVERED: ["UNDER_REVIEW", "APPROVED", "REJECTED"],
  UNDER_REVIEW: ["APPROVED", "REJECTED"],
  APPROVED: ["SETTLED"],
  REJECTED: ["REFUNDED"],
  SETTLED: [],
  REFUNDED: [],
};

export function getAllowedJobTransitions(status: JobStatus) {
  return allowedTransitions[status];
}

export function assertValidJobTransition(current: JobStatus, next: JobStatus) {
  if (!allowedTransitions[current].includes(next)) {
    throw new Error(`Invalid job transition: ${current} -> ${next}`);
  }
}

export function parseStatusHistory(historyJson: string | null | undefined) {
  if (!historyJson) {
    return [] as JobStatusHistoryEntry[];
  }

  try {
    const parsed = JSON.parse(historyJson) as JobStatusHistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendJobStatusHistory(
  historyJson: string | null | undefined,
  nextStatus: JobStatus,
  actor: string,
  note?: string,
) {
  const history = parseStatusHistory(historyJson);

  return JSON.stringify(
    [
      ...history,
      {
        status: nextStatus,
        changedAt: new Date().toISOString(),
        actor,
        ...(note ? { note } : {}),
      },
    ],
    null,
    2,
  );
}

export function applyJobTransition(
  current: JobStatus,
  next: JobStatus,
  historyJson: string | null | undefined,
  actor: string,
  note?: string,
) {
  assertValidJobTransition(current, next);

  return {
    status: next,
    statusHistoryJson: appendJobStatusHistory(historyJson, next, actor, note),
  };
}
