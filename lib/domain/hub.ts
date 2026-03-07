import { prisma } from "@/lib/db/prisma";
import { parseJson } from "@/lib/utils";

const completedStatuses = new Set(["APPROVED", "SETTLED"]);
const engagedStatuses = new Set(["ACCEPTED", "FUNDED", "RUNNING", "DELIVERED", "UNDER_REVIEW", "APPROVED", "SETTLED"]);
const settledStatuses = new Set(["RECORDED", "SETTLED"]);

function buildSignal(values: number[]) {
  const seed = values.length ? values : [1];
  const raw = Array.from({ length: 10 }, (_, index) => {
    const current = seed[index % seed.length] || 1;
    const next = seed[(index + 1) % seed.length] || current;
    return current + next / 2 + index;
  });
  const max = Math.max(...raw, 1);

  return raw.map((value) => 18 + Math.round((value / max) * 82));
}

async function listAgentRecords(filters: {
  q?: string;
  originType?: string;
  runtimeType?: string;
  status?: string;
  ownerUserId?: string;
  take?: number;
}) {
  return prisma.agent.findMany({
    where: buildWhere(filters),
    include: {
      ownerUser: true,
      services: {
        orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
      },
      jobs: {
        include: {
          buyerUser: true,
          serviceOffer: true,
          reviews: {
            include: { reviewerUser: true },
            orderBy: { createdAt: "desc" },
          },
          settlements: {
            include: { payerUser: true, payeeUser: true },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      migrationRecords: {
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: filters.take,
  });
}

async function getAgentRecord(slug: string) {
  return prisma.agent.findUnique({
    where: { slug },
    include: {
      ownerUser: true,
      services: {
        orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
      },
      jobs: {
        include: {
          buyerUser: true,
          serviceOffer: true,
          reviews: {
            include: { reviewerUser: true },
            orderBy: { createdAt: "desc" },
          },
          settlements: {
            include: { payerUser: true, payeeUser: true },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      migrationRecords: {
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

type AgentRecord = Awaited<ReturnType<typeof listAgentRecords>>[number];

function summariseAgent(agent: AgentRecord) {
  const tags = parseJson<string[]>(agent.tagsJson, []);
  const liveServices = agent.services.filter((service) => service.isActive);
  const totalJobs = agent.jobs.length;
  const completedJobs = agent.jobs.filter((job) => completedStatuses.has(job.status)).length;
  const engagementCount = agent.jobs.filter((job) => engagedStatuses.has(job.status)).length;
  const reviewEntries = agent.jobs.flatMap((job) =>
    job.reviews.map((review) => ({
      id: review.id,
      jobId: job.id,
      serviceTitle: job.serviceOffer.title,
      decision: review.decision,
      notes: review.notes,
      reviewerName: review.reviewerUser.name,
      createdAt: review.createdAt,
    })),
  ).sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());
  const transactionEntries = agent.jobs.flatMap((job) =>
    job.settlements.map((settlement) => ({
      id: settlement.id,
      jobId: job.id,
      amount: settlement.amount,
      assetCode: settlement.assetCode,
      status: settlement.status,
      settlementMode: settlement.settlementMode,
      reference: settlement.reference,
      fromName: settlement.payerUser.name,
      toName: settlement.payeeUser.name,
      createdAt: settlement.createdAt,
    })),
  ).sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());
  const settledVolume = transactionEntries
    .filter((entry) => settledStatuses.has(entry.status))
    .reduce((total, entry) => total + entry.amount, 0);
  const bookedVolume = agent.jobs.reduce((total, job) => total + job.requestedPrice, 0);
  const uniqueClients = new Set(agent.jobs.map((job) => job.buyerUserId)).size;
  const successRate = totalJobs ? Math.round((completedJobs / totalJobs) * 100) : 0;
  const approvalRate = reviewEntries.length
    ? Math.round(
        (reviewEntries.filter((entry) => entry.decision === "APPROVE").length /
          reviewEntries.length) *
          100,
      )
    : 0;
  const latestActivityAt =
    transactionEntries[0]?.createdAt ??
    reviewEntries[0]?.createdAt ??
    agent.jobs[0]?.updatedAt ??
    agent.updatedAt;
  const resources = [
    agent.endpoint
      ? {
          label: "Runtime endpoint",
          value: agent.endpoint,
        }
      : null,
    agent.sourceNetwork
      ? {
          label: "Registry source",
          value: `${agent.sourceNetwork}${agent.sourceAgentId ? ` / ${agent.sourceAgentId}` : ""}`,
        }
      : null,
    agent.sampleInput
      ? {
          label: "Sample request",
          value: agent.sampleInput,
        }
      : null,
  ].filter((entry): entry is { label: string; value: string } => Boolean(entry));

  return {
    ...agent,
    tags,
    ownerName: agent.ownerUser.name,
    liveServices,
    liveOfferCount: liveServices.length,
    totalJobs,
    completedJobs,
    engagementCount,
    reviewEntries,
    transactionEntries,
    settledVolume,
    bookedVolume,
    uniqueClients,
    successRate,
    approvalRate,
    resources,
    latestActivityAt,
    signal: buildSignal([
      liveServices.length || 1,
      totalJobs || 1,
      completedJobs || 1,
      uniqueClients || 1,
      Math.max(bookedVolume, 1),
      Math.max(settledVolume, 1),
    ]),
  };
}

function buildWhere(filters: {
  q?: string;
  originType?: string;
  runtimeType?: string;
  status?: string;
  ownerUserId?: string;
}) {
  return {
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q } },
            { shortDescription: { contains: filters.q } },
            { description: { contains: filters.q } },
          ],
        }
      : {}),
    ...(filters.originType ? { originType: filters.originType as never } : {}),
    ...(filters.runtimeType ? { runtimeType: filters.runtimeType as never } : {}),
    ...(filters.status ? { status: filters.status as never } : {}),
    ...(filters.ownerUserId ? { ownerUserId: filters.ownerUserId } : {}),
  };
}

export async function listAgentSnapshots(filters: {
  q?: string;
  originType?: string;
  runtimeType?: string;
  status?: string;
  ownerUserId?: string;
  take?: number;
} = {}) {
  const agents = await listAgentRecords(filters);

  return agents.map(summariseAgent);
}

export async function getAgentSnapshotBySlug(slug: string) {
  const agent = await getAgentRecord(slug);

  return agent ? summariseAgent(agent) : null;
}

export async function getHubOverview() {
  const [approvedAgents, pendingAgents, activeOfferings, totalJobs, settledVolume, owners, buyers] =
    await Promise.all([
      prisma.agent.count({ where: { status: "APPROVED" } }),
      prisma.agent.count({ where: { status: "PENDING_APPROVAL" } }),
      prisma.serviceOffer.count({ where: { isActive: true } }),
      prisma.job.count(),
      prisma.settlement.aggregate({
        _sum: { amount: true },
        where: { status: { in: ["RECORDED", "SETTLED"] } },
      }),
      prisma.agent.findMany({
        where: { status: "APPROVED" },
        select: { ownerUserId: true },
      }),
      prisma.job.findMany({
        select: { buyerUserId: true },
      }),
    ]);

  const participantCount = new Set([
    ...owners.map((entry) => entry.ownerUserId),
    ...buyers.map((entry) => entry.buyerUserId),
  ]).size;
  const settledTotal = settledVolume._sum.amount ?? 0;

  return {
    approvedAgents,
    pendingAgents,
    activeOfferings,
    totalJobs,
    participantCount,
    settledTotal,
    overviewSignal: buildSignal([
      approvedAgents || 1,
      activeOfferings || 1,
      totalJobs || 1,
      participantCount || 1,
      Math.max(settledTotal, 1),
      pendingAgents + 1,
    ]),
  };
}
