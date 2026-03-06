import { AgentStatus, type Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { slugify } from "@/lib/slug";
import type {
  ImportedAgentInput,
  NativeAgentInput,
  ServiceOfferInput,
} from "@/lib/validators/agent";

async function ensureProviderProfile(userId: string, fallbackName: string) {
  return prisma.providerProfile.upsert({
    where: { userId },
    update: {},
    create: {
      userId,
      displayName: `${fallbackName} Studio`,
    },
  });
}

async function buildUniqueSlug(name: string) {
  const baseSlug = slugify(name);
  const existing = await prisma.agent.findMany({
    where: { slug: { startsWith: baseSlug } },
    select: { slug: true },
  });

  if (!existing.some((item) => item.slug === baseSlug)) {
    return baseSlug;
  }

  let counter = 2;
  let candidate = `${baseSlug}-${counter}`;

  while (existing.some((item) => item.slug === candidate)) {
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }

  return candidate;
}

function serviceData(services: ServiceOfferInput[]): Prisma.ServiceOfferCreateWithoutAgentInput[] {
  return services.map((service) => ({
    title: service.title,
    description: service.description,
    inputSchemaJson: service.inputSchemaJson,
    outputSchemaJson: service.outputSchemaJson,
    slaMinutes: service.slaMinutes,
    priceAmount: service.priceAmount,
    isActive: service.isActive,
  }));
}

export async function listAgents(filters: {
  q?: string;
  category?: string;
  originType?: string;
  runtimeType?: string;
  status?: string;
}) {
  return prisma.agent.findMany({
    where: {
      ...(filters.q
        ? {
            OR: [
              { name: { contains: filters.q } },
              { shortDescription: { contains: filters.q } },
            ],
          }
        : {}),
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.originType ? { originType: filters.originType as never } : {}),
      ...(filters.runtimeType ? { runtimeType: filters.runtimeType as never } : {}),
      ...(filters.status ? { status: filters.status as never } : {}),
    },
    include: {
      services: {
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      },
      ownerUser: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createNativeOrConnectedAgent(
  ownerUserId: string,
  input: NativeAgentInput,
) {
  const owner = await prisma.user.findUnique({ where: { id: ownerUserId } });

  if (!owner) {
    throw new Error("Owner user not found.");
  }

  const providerProfile = await ensureProviderProfile(owner.id, owner.name);
  const slug = await buildUniqueSlug(input.name);

  return prisma.agent.create({
    data: {
      ownerUserId,
      providerProfileId: providerProfile.id,
      originType: input.originType,
      runtimeType: input.runtimeType,
      name: input.name,
      slug,
      shortDescription: input.shortDescription,
      description: input.description,
      category: input.category,
      tagsJson: JSON.stringify(input.tags),
      status: AgentStatus.PENDING_APPROVAL,
      pricingType: "FIXED",
      settlementAsset: input.settlementAsset,
      payoutAddress: input.payoutAddress,
      metadataJson: JSON.stringify({
        endpoint: input.endpoint,
        originType: input.originType,
      }),
      sampleInput: input.sampleInput,
      sampleOutput: input.sampleOutput,
      endpoint: input.endpoint,
      compatibilityStatus: input.compatibilityStatus,
      services: {
        create: serviceData(input.serviceOffers),
      },
    },
    include: {
      services: true,
    },
  });
}

export async function createImportedAgent(
  ownerUserId: string,
  input: ImportedAgentInput,
) {
  const owner = await prisma.user.findUnique({ where: { id: ownerUserId } });

  if (!owner) {
    throw new Error("Owner user not found.");
  }

  const providerProfile = await ensureProviderProfile(owner.id, owner.name);
  const slug = await buildUniqueSlug(input.name);

  return prisma.agent.create({
    data: {
      ownerUserId,
      providerProfileId: providerProfile.id,
      originType: "IMPORTED",
      runtimeType: input.runtimeType,
      name: input.name,
      slug,
      shortDescription: input.shortDescription,
      description: input.description,
      category: input.category,
      tagsJson: JSON.stringify(input.tags),
      status: AgentStatus.PENDING_APPROVAL,
      pricingType: "FIXED",
      settlementAsset: input.settlementAsset,
      payoutAddress: input.payoutAddress,
      metadataJson: JSON.stringify({
        endpoint: input.endpoint,
        imported: true,
      }),
      sampleInput: input.sampleInput,
      sampleOutput: input.sampleOutput,
      sourceAgentId: input.sourceAgentId,
      sourceNetwork: input.sourceNetwork,
      endpoint: input.endpoint,
      compatibilityStatus: input.compatibilityStatus,
      services: {
        create: serviceData(input.serviceOffers),
      },
      migrationRecords: {
        create: {
          sourceType: input.sourceNetwork,
          sourceIdentifier: input.sourceAgentId,
          importPayloadJson: JSON.stringify(input),
          status: "IMPORTED",
          migrationNotes: "Imported through local MVP workflow.",
        },
      },
    },
    include: {
      services: true,
      migrationRecords: true,
    },
  });
}

export async function updateAgentDraft(
  agentId: string,
  ownerUserId: string,
  data: Prisma.AgentUpdateInput,
) {
  const agent = await prisma.agent.findUnique({ where: { id: agentId } });

  if (!agent) {
    throw new Error("Agent not found.");
  }

  if (agent.ownerUserId !== ownerUserId) {
    throw new Error("You can only update your own agents.");
  }

  if (
    agent.status !== AgentStatus.DRAFT &&
    agent.status !== AgentStatus.PENDING_APPROVAL &&
    agent.status !== AgentStatus.REJECTED
  ) {
    throw new Error("Only draft or pending agents can be updated.");
  }

  return prisma.agent.update({
    where: { id: agentId },
    data,
  });
}

export async function approveAgent(agentId: string) {
  const agent = await prisma.agent.findUnique({ where: { id: agentId } });

  if (!agent) {
    throw new Error("Agent not found.");
  }

  if (!agent.sampleOutput || !agent.payoutAddress) {
    throw new Error("Sample output and payout address are required before approval.");
  }

  return prisma.agent.update({
    where: { id: agentId },
    data: {
      status: AgentStatus.APPROVED,
      compatibilityStatus:
        agent.originType === "IMPORTED" && agent.compatibilityStatus === "UNVERIFIED"
          ? "SELF_REPORTED"
          : agent.compatibilityStatus,
    },
  });
}

export async function rejectAgent(agentId: string) {
  return prisma.agent.update({
    where: { id: agentId },
    data: { status: AgentStatus.REJECTED },
  });
}
