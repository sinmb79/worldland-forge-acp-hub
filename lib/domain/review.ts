import type { ReviewDecision, ReviewStatus, SettlementStatus } from "@/lib/domain/types";

export function resolveReviewDecision(decision: ReviewDecision): {
  nextJobStatus: "APPROVED" | "REJECTED";
  reviewStatus: ReviewStatus;
  settlementStatus: SettlementStatus;
} {
  if (decision === "APPROVE") {
    return {
      nextJobStatus: "APPROVED",
      reviewStatus: "APPROVED",
      settlementStatus: "PENDING",
    };
  }

  return {
    nextJobStatus: "REJECTED",
    reviewStatus: "REJECTED",
    settlementStatus: "REFUNDED",
  };
}
