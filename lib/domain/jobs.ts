import type { Prisma, ReviewStatus, SettlementStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { applyJobTransition } from "@/lib/domain/job-status";
import { resolveReviewDecision } from "@/lib/domain/review";
import { createSettlementDraft } from "@/lib/domain/settlement";
import { normalizeJsonText } from "@/lib/utils";

type DeliveryInput = {
  textOutput?: string;
  structuredOutputJson?: string;
  notes?: string;
  filePath?: string;
};

type ReviewInput = {
  decision: "APPROVE" | "REJECT";
  notes?: string;
};

type SettlementInput = {
  amount: number;
  assetCode: string;
  settlementMode: "WL_MANUAL" | "WL_OFFCHAIN_LEDGER";
  reference?: string;
};

export async function createJob(buyerUserId: string, input: Prisma.JobCreateInput) {
  return prisma.job.create({ data: input });
}

export async function createRequestedJob(params: {
  buyerUserId: string;
  agentId: string;
  serviceOfferId: string;
  inputPayloadJson: string;
  settlementAsset: string;
}) {
  const service = await prisma.serviceOffer.findUnique({
    where: { id: params.serviceOfferId },
    include: { agent: true },
  });

  if (!service || service.agentId !== params.agentId) {
    throw new Error("Service offer not found for the selected agent.");
  }

  if (service.agent.status !== "APPROVED") {
    throw new Error("Jobs can only be created for approved agents.");
  }

  const initialHistory = JSON.stringify(
    [
      {
        status: "REQUESTED",
        changedAt: new Date().toISOString(),
        actor: params.buyerUserId,
        note: "Job created by buyer.",
      },
    ],
    null,
    2,
  );

  return prisma.job.create({
    data: {
      buyerUserId: params.buyerUserId,
      agentId: params.agentId,
      serviceOfferId: params.serviceOfferId,
      status: "REQUESTED",
      inputPayloadJson: normalizeJsonText(params.inputPayloadJson) ?? params.inputPayloadJson,
      requestedPrice: service.priceAmount,
      settlementAsset: params.settlementAsset || service.agent.settlementAsset,
      reviewStatus: "PENDING",
      settlementStatus: "PENDING",
      statusHistoryJson: initialHistory,
    },
  });
}

async function requireProviderJob(jobId: string, userId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      agent: true,
      deliveries: { orderBy: { createdAt: "desc" } },
      settlements: true,
    },
  });

  if (!job) {
    throw new Error("Job not found.");
  }

  if (job.agent.ownerUserId !== userId) {
    throw new Error("Only the owning provider can change this job.");
  }

  return job;
}

async function requireAdminJob(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      agent: true,
      deliveries: { orderBy: { createdAt: "desc" } },
      settlements: true,
    },
  });

  if (!job) {
    throw new Error("Job not found.");
  }

  return job;
}

export async function acceptJob(jobId: string, providerUserId: string) {
  const job = await requireProviderJob(jobId, providerUserId);
  const transition = applyJobTransition(
    job.status,
    "ACCEPTED",
    job.statusHistoryJson,
    providerUserId,
    "Provider accepted the request.",
  );

  return prisma.job.update({
    where: { id: jobId },
    data: transition,
  });
}

export async function rejectJob(jobId: string, providerUserId: string) {
  const job = await requireProviderJob(jobId, providerUserId);
  const transition = applyJobTransition(
    job.status,
    "REJECTED",
    job.statusHistoryJson,
    providerUserId,
    "Provider rejected the request.",
  );

  return prisma.job.update({
    where: { id: jobId },
    data: {
      ...transition,
      reviewStatus: "NOT_REQUIRED",
      settlementStatus: "REFUNDED",
    },
  });
}

export async function deliverJob(
  jobId: string,
  providerUserId: string,
  input: DeliveryInput,
) {
  const job = await requireProviderJob(jobId, providerUserId);
  const toRunning = job.status === "ACCEPTED" ? applyJobTransition(
    job.status,
    "RUNNING",
    job.statusHistoryJson,
    providerUserId,
    "Provider started work.",
  ) : { status: job.status, statusHistoryJson: job.statusHistoryJson };

  const toDelivered = applyJobTransition(
    toRunning.status,
    "DELIVERED",
    toRunning.statusHistoryJson,
    providerUserId,
    "Provider submitted a delivery.",
  );

  return prisma.$transaction(async (tx) => {
    await tx.delivery.create({
      data: {
        jobId,
        submittedByUserId: providerUserId,
        textOutput: input.textOutput,
        structuredOutputJson: input.structuredOutputJson,
        filePath: input.filePath,
        notes: input.notes,
      },
    });

    return tx.job.update({
      where: { id: jobId },
      data: {
        ...toDelivered,
      },
    });
  });
}

export async function reviewJob(jobId: string, reviewerUserId: string, input: ReviewInput) {
  const job = await requireAdminJob(jobId);
  const reviewStart =
    job.status === "DELIVERED"
      ? applyJobTransition(
          job.status,
          "UNDER_REVIEW",
          job.statusHistoryJson,
          reviewerUserId,
          "Admin started review.",
        )
      : { status: job.status, statusHistoryJson: job.statusHistoryJson };
  const reviewOutcome = resolveReviewDecision(input.decision);
  const transition = applyJobTransition(
    reviewStart.status,
    reviewOutcome.nextJobStatus,
    reviewStart.statusHistoryJson,
    reviewerUserId,
    input.notes || "Admin completed review.",
  );
  const latestDelivery = job.deliveries[0];

  return prisma.$transaction(async (tx) => {
    await tx.review.create({
      data: {
        jobId,
        reviewerUserId,
        decision: input.decision,
        notes: input.notes,
      },
    });

    return tx.job.update({
      where: { id: jobId },
      data: {
        ...transition,
        reviewStatus: reviewOutcome.reviewStatus as ReviewStatus,
        settlementStatus: reviewOutcome.settlementStatus as SettlementStatus,
        outputPayloadJson:
          latestDelivery?.structuredOutputJson ??
          (latestDelivery?.textOutput
            ? JSON.stringify({ textOutput: latestDelivery.textOutput }, null, 2)
            : undefined),
      },
    });
  });
}

export async function settleJob(jobId: string, adminUserId: string, input: SettlementInput) {
  const job = await requireAdminJob(jobId);

  if (job.status !== "APPROVED") {
    throw new Error("Only approved jobs can be settled.");
  }

  const transition = applyJobTransition(
    job.status,
    "SETTLED",
    job.statusHistoryJson,
    adminUserId,
    input.reference || "Settlement recorded.",
  );

  const settlement = createSettlementDraft(input.settlementMode, {
    jobId,
    payerUserId: job.buyerUserId,
    payeeUserId: job.agent.ownerUserId,
    assetCode: input.assetCode,
    amount: input.amount,
    reference: input.reference,
  });

  return prisma.$transaction(async (tx) => {
    await tx.settlement.create({
      data: settlement,
    });

    return tx.job.update({
      where: { id: jobId },
      data: {
        ...transition,
        settlementStatus: "SETTLED",
      },
    });
  });
}
