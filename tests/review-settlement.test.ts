import assert from "node:assert/strict";
import test from "node:test";

import { resolveReviewDecision } from "@/lib/domain/review";
import { createSettlementDraft } from "@/lib/domain/settlement";

test("review approval path yields approved job and pending settlement", () => {
  const result = resolveReviewDecision("APPROVE");

  assert.deepEqual(result, {
    nextJobStatus: "APPROVED",
    reviewStatus: "APPROVED",
    settlementStatus: "PENDING",
  });
});

test("review rejection path yields refunded settlement state", () => {
  const result = resolveReviewDecision("REJECT");

  assert.deepEqual(result, {
    nextJobStatus: "REJECTED",
    reviewStatus: "REJECTED",
    settlementStatus: "REFUNDED",
  });
});

test("settlement draft is created behind the configured adapter", () => {
  const result = createSettlementDraft("WL_MANUAL", {
    jobId: "job_1",
    payerUserId: "buyer_1",
    payeeUserId: "provider_1",
    assetCode: "WL",
    amount: 80,
    reference: "manual transfer",
  });

  assert.equal(result.settlementMode, "WL_MANUAL");
  assert.equal(result.status, "SETTLED");
  assert.equal(result.amount, 80);
});
