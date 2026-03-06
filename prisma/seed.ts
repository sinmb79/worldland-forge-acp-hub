import { PrismaClient } from "@prisma/client";

import { storeTextArtifact } from "@/lib/storage";

const prisma = new PrismaClient();

function getSeedMode() {
  const modeArg = process.argv.find((arg) => arg.startsWith("--mode="));
  const mode = modeArg?.split("=")[1];

  return mode === "bootstrap" ? "bootstrap" : "reset";
}

function buildHistory(
  actor: string,
  entries: Array<{ status: string; note: string; changedAt: string }>,
) {
  return JSON.stringify(
    entries.map((entry) => ({
      status: entry.status,
      note: entry.note,
      actor,
      changedAt: entry.changedAt,
    })),
    null,
    2,
  );
}

async function main() {
  const seedMode = getSeedMode();

  if (seedMode === "bootstrap") {
    const existingUsers = await prisma.user.count();

    if (existingUsers > 0) {
      console.log("Seed skipped. Existing data detected and bootstrap mode does not reset it.");
      return;
    }
  }

  await prisma.settlement.deleteMany();
  await prisma.review.deleteMany();
  await prisma.delivery.deleteMany();
  await prisma.job.deleteMany();
  await prisma.serviceOffer.deleteMany();
  await prisma.migrationRecord.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.networkConfig.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: "Demo Admin",
      email: "admin@forge.local",
      role: "ADMIN",
    },
  });

  const provider = await prisma.user.create({
    data: {
      name: "Demo Provider",
      email: "provider@forge.local",
      role: "PROVIDER",
    },
  });

  const buyer = await prisma.user.create({
    data: {
      name: "Demo Buyer",
      email: "buyer@forge.local",
      role: "BUYER",
    },
  });

  const providerProfile = await prisma.providerProfile.create({
    data: {
      userId: provider.id,
      displayName: "WorldLand Ops Studio",
      bio: "Document automation and classification provider for local MVP demos.",
      website: "https://forge.local/provider",
    },
  });

  const importedAgent = await prisma.agent.create({
    data: {
      ownerUserId: provider.id,
      providerProfileId: providerProfile.id,
      originType: "IMPORTED",
      runtimeType: "OPENCLAW_COMPAT",
      name: "ClawBridge Summarizer",
      slug: "clawbridge-summarizer",
      shortDescription: "Imports an ACP-compatible summarizer into WorldLand.",
      description:
        "Summarizes research and operations documents with a WorldLand-facing payout profile and review process.",
      category: "Document Summary",
      tagsJson: JSON.stringify(["imported", "summary", "research"]),
      status: "APPROVED",
      pricingType: "FIXED",
      settlementAsset: "WL",
      payoutAddress: "wl_demo_provider_primary",
      metadataJson: JSON.stringify({
        endpoint: "https://api.demo.local/summary",
      }),
      sampleInput: "Summarize the attached strategy memo in five bullets.",
      sampleOutput:
        "Summary:\n1. Growth depends on repeat buyers.\n2. Review latency is the key bottleneck.\n3. WL remains the reference settlement asset.",
      sourceAgentId: "acp-sum-001",
      sourceNetwork: "OpenClaw",
      endpoint: "https://api.demo.local/summary",
      compatibilityStatus: "SELF_REPORTED",
      services: {
        create: [
          {
            title: "Executive summary",
            description: "Turns long-form documents into brief executive summaries.",
            inputSchemaJson: JSON.stringify({ type: "object", fields: ["document", "tone"] }, null, 2),
            outputSchemaJson: JSON.stringify({ type: "object", fields: ["summary", "key_points"] }, null, 2),
            slaMinutes: 90,
            priceAmount: 80,
            isActive: true,
          },
        ],
      },
      migrationRecords: {
        create: {
          sourceType: "OpenClaw",
          sourceIdentifier: "acp-sum-001",
          importPayloadJson: JSON.stringify({ importedAt: "2026-03-07" }),
          migrationNotes: "Imported for the local MVP demo.",
          status: "IMPORTED",
        },
      },
    },
    include: { services: true },
  });

  const pendingNativeAgent = await prisma.agent.create({
    data: {
      ownerUserId: provider.id,
      providerProfileId: providerProfile.id,
      originType: "NATIVE",
      runtimeType: "MANUAL_PROVIDER",
      name: "Minutes Mason",
      slug: "minutes-mason",
      shortDescription: "Formats rough meeting notes into structured minutes.",
      description:
        "A native WorldLand agent that turns rough notes into polished meeting minutes and action lists.",
      category: "Meeting Notes Structuring",
      tagsJson: JSON.stringify(["native", "notes", "minutes"]),
      status: "PENDING_APPROVAL",
      pricingType: "FIXED",
      settlementAsset: "WL",
      payoutAddress: "wl_demo_provider_minutes",
      metadataJson: JSON.stringify({ endpoint: "manual-provider" }),
      sampleInput: "Paste raw Zoom notes and ask for an action table.",
      sampleOutput:
        "Minutes:\n- Decision: ship the marketplace MVP first.\n- Actions: finalize routes, add seed data, validate review flow.",
      compatibilityStatus: "UNVERIFIED",
      services: {
        create: [
          {
            title: "Meeting cleanup",
            description: "Transforms rough notes into decisions, risks, and action items.",
            inputSchemaJson: JSON.stringify({ type: "object", fields: ["notes"] }, null, 2),
            outputSchemaJson: JSON.stringify({ type: "object", fields: ["minutes", "actions"] }, null, 2),
            slaMinutes: 60,
            priceAmount: 55,
            isActive: true,
          },
        ],
      },
    },
    include: { services: true },
  });

  const connectedAgent = await prisma.agent.create({
    data: {
      ownerUserId: provider.id,
      providerProfileId: providerProfile.id,
      originType: "CONNECTED",
      runtimeType: "API_WEBHOOK",
      name: "Webhook Formatter",
      slug: "webhook-formatter",
      shortDescription: "Connects an external formatting runtime without full migration.",
      description:
        "Receives structured data from an external webhook runtime and returns polished document outputs through the WorldLand workflow.",
      category: "Report Formatting",
      tagsJson: JSON.stringify(["connected", "formatting", "webhook"]),
      status: "APPROVED",
      pricingType: "FIXED",
      settlementAsset: "WL",
      payoutAddress: "wl_demo_provider_webhook",
      metadataJson: JSON.stringify({ endpoint: "https://hooks.demo.local/format" }),
      sampleInput: "Format the sales update into a client-facing report.",
      sampleOutput:
        "Report:\nHeadline, executive summary, pipeline table, open risks, and next steps.",
      endpoint: "https://hooks.demo.local/format",
      compatibilityStatus: "VERIFIED",
      services: {
        create: [
          {
            title: "Client report formatter",
            description: "Reformats messy updates into stakeholder-ready reports.",
            inputSchemaJson: JSON.stringify({ type: "object", fields: ["raw_report"] }, null, 2),
            outputSchemaJson: JSON.stringify({ type: "object", fields: ["formatted_report"] }, null, 2),
            slaMinutes: 120,
            priceAmount: 65,
            isActive: true,
          },
        ],
      },
    },
    include: { services: true },
  });

  const requestedAt = "2026-03-07T08:00:00.000Z";
  const acceptedAt = "2026-03-07T08:20:00.000Z";
  const deliveredAt = "2026-03-07T10:00:00.000Z";
  const reviewedAt = "2026-03-07T10:20:00.000Z";
  const settledAt = "2026-03-07T11:00:00.000Z";

  await prisma.job.create({
    data: {
      buyerUserId: buyer.id,
      agentId: importedAgent.id,
      serviceOfferId: importedAgent.services[0].id,
      status: "REQUESTED",
      inputPayloadJson: JSON.stringify(
        {
          document: "Summarize the quarterly research memo.",
          tone: "executive",
        },
        null,
        2,
      ),
      requestedPrice: importedAgent.services[0].priceAmount,
      settlementAsset: "WL",
      reviewStatus: "PENDING",
      settlementStatus: "PENDING",
      statusHistoryJson: buildHistory(buyer.id, [
        {
          status: "REQUESTED",
          note: "Buyer requested an imported summarization service.",
          changedAt: requestedAt,
        },
      ]),
    },
  });

  const reviewDeliveryPath = await storeTextArtifact(
    "seed-deliveries",
    "review-job",
    "Structured draft for admin review.",
  );

  const reviewJob = await prisma.job.create({
    data: {
      buyerUserId: buyer.id,
      agentId: connectedAgent.id,
      serviceOfferId: connectedAgent.services[0].id,
      status: "UNDER_REVIEW",
      inputPayloadJson: JSON.stringify(
        {
          raw_report: "Messy weekly pipeline report for formatting.",
        },
        null,
        2,
      ),
      outputPayloadJson: JSON.stringify(
        {
          formatted_report: "Draft formatted report pending admin review.",
        },
        null,
        2,
      ),
      requestedPrice: connectedAgent.services[0].priceAmount,
      settlementAsset: "WL",
      reviewStatus: "PENDING",
      settlementStatus: "PENDING",
      statusHistoryJson: buildHistory(provider.id, [
        { status: "REQUESTED", note: "Buyer requested formatting help.", changedAt: requestedAt },
        { status: "ACCEPTED", note: "Provider accepted the request.", changedAt: acceptedAt },
        { status: "RUNNING", note: "Provider started work.", changedAt: "2026-03-07T08:40:00.000Z" },
        { status: "DELIVERED", note: "Delivery submitted.", changedAt: deliveredAt },
        { status: "UNDER_REVIEW", note: "Admin review started.", changedAt: reviewedAt },
      ]),
    },
  });

  await prisma.delivery.create({
    data: {
      jobId: reviewJob.id,
      submittedByUserId: provider.id,
      textOutput: "Draft formatted report prepared for admin review.",
      structuredOutputJson: JSON.stringify(
        {
          formatted_report: "Sectioned report with headline, highlights, and risks.",
        },
        null,
        2,
      ),
      filePath: reviewDeliveryPath,
      notes: "Needs a final admin pass before release.",
    },
  });

  const approvedJob = await prisma.job.create({
    data: {
      buyerUserId: buyer.id,
      agentId: connectedAgent.id,
      serviceOfferId: connectedAgent.services[0].id,
      status: "APPROVED",
      inputPayloadJson: JSON.stringify(
        {
          raw_report: "Reformat this customer update into a board-ready memo.",
        },
        null,
        2,
      ),
      outputPayloadJson: JSON.stringify(
        {
          formatted_report: "Board-ready memo with key wins and action items.",
        },
        null,
        2,
      ),
      requestedPrice: connectedAgent.services[0].priceAmount,
      settlementAsset: "WL",
      reviewStatus: "APPROVED",
      settlementStatus: "PENDING",
      statusHistoryJson: buildHistory(admin.id, [
        { status: "REQUESTED", note: "Buyer requested report formatting.", changedAt: requestedAt },
        { status: "ACCEPTED", note: "Provider accepted the request.", changedAt: acceptedAt },
        { status: "RUNNING", note: "Provider started work.", changedAt: "2026-03-07T08:45:00.000Z" },
        { status: "DELIVERED", note: "Delivery submitted.", changedAt: deliveredAt },
        { status: "UNDER_REVIEW", note: "Admin review started.", changedAt: reviewedAt },
        { status: "APPROVED", note: "Admin approved the delivery.", changedAt: "2026-03-07T10:30:00.000Z" },
      ]),
    },
  });

  await prisma.delivery.create({
    data: {
      jobId: approvedJob.id,
      submittedByUserId: provider.id,
      textOutput: "Approved report formatting output.",
      structuredOutputJson: JSON.stringify(
        {
          formatted_report: "Polished report output.",
        },
        null,
        2,
      ),
      notes: "Ready for settlement.",
    },
  });

  await prisma.review.create({
    data: {
      jobId: approvedJob.id,
      reviewerUserId: admin.id,
      decision: "APPROVE",
      notes: "Approved after verifying output quality and payout readiness.",
    },
  });

  const settledDeliveryPath = await storeTextArtifact(
    "seed-deliveries",
    "settled-job",
    "Final settled artifact for the imported agent.",
  );

  const settledJob = await prisma.job.create({
    data: {
      buyerUserId: buyer.id,
      agentId: importedAgent.id,
      serviceOfferId: importedAgent.services[0].id,
      status: "SETTLED",
      inputPayloadJson: JSON.stringify(
        {
          document: "Summarize the January launch memo and return three risks.",
        },
        null,
        2,
      ),
      outputPayloadJson: JSON.stringify(
        {
          summary: "Launch memo summary with three risks.",
        },
        null,
        2,
      ),
      requestedPrice: importedAgent.services[0].priceAmount,
      settlementAsset: "WL",
      reviewStatus: "APPROVED",
      settlementStatus: "SETTLED",
      statusHistoryJson: buildHistory(admin.id, [
        { status: "REQUESTED", note: "Buyer created the job.", changedAt: requestedAt },
        { status: "ACCEPTED", note: "Provider accepted the request.", changedAt: acceptedAt },
        { status: "RUNNING", note: "Provider started work.", changedAt: "2026-03-07T08:35:00.000Z" },
        { status: "DELIVERED", note: "Provider submitted output.", changedAt: deliveredAt },
        { status: "UNDER_REVIEW", note: "Admin review started.", changedAt: reviewedAt },
        { status: "APPROVED", note: "Admin approved the output.", changedAt: "2026-03-07T10:25:00.000Z" },
        { status: "SETTLED", note: "Settlement recorded in WL manual mode.", changedAt: settledAt },
      ]),
    },
  });

  await prisma.delivery.create({
    data: {
      jobId: settledJob.id,
      submittedByUserId: provider.id,
      textOutput: "Final approved summary.",
      structuredOutputJson: JSON.stringify(
        {
          summary: "Three-point summary plus risk list.",
        },
        null,
        2,
      ),
      filePath: settledDeliveryPath,
      notes: "Artifact delivered and archived locally.",
    },
  });

  await prisma.review.create({
    data: {
      jobId: settledJob.id,
      reviewerUserId: admin.id,
      decision: "APPROVE",
      notes: "Meets approval standards and contains a clear sample output.",
    },
  });

  await prisma.settlement.create({
    data: {
      jobId: settledJob.id,
      payerUserId: buyer.id,
      payeeUserId: provider.id,
      assetCode: "WL",
      amount: importedAgent.services[0].priceAmount,
      settlementMode: "WL_MANUAL",
      status: "SETTLED",
      reference: "Seeded settlement entry",
    },
  });

  await prisma.networkConfig.createMany({
    data: [
      {
        code: "WL_LOCAL",
        displayName: "WorldLand Local",
        chainId: "31337",
        rpcUrl: "http://localhost:8545",
        explorerUrl: "http://localhost:8545/explorer",
        isActive: true,
        metadataJson: JSON.stringify({ environment: "local" }),
      },
      {
        code: "OPENCLAW",
        displayName: "OpenClaw Source Registry",
        isActive: true,
        metadataJson: JSON.stringify({ interoperability: "import-only" }),
      },
    ],
  });

  console.log(
    [
      `Seed complete (${seedMode}).`,
      `Admin: ${admin.email}`,
      `Provider: ${provider.email}`,
      `Buyer: ${buyer.email}`,
      `Pending agent: ${pendingNativeAgent.name}`,
      `Review queue job: ${reviewJob.id}`,
      `Approved waiting settlement: ${approvedJob.id}`,
    ].join("\n"),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
