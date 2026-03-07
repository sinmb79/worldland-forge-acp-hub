import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { jsonOrRedirect, redirectWithParams, requestExpectsJson } from "@/lib/http";
import { buildServiceFromForm } from "@/lib/request-mappers";
import { serviceOfferSchema } from "@/lib/validators/agent";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const agentId = searchParams.get("agentId");

  const services = await prisma.serviceOffer.findMany({
    where: agentId ? { agentId } : undefined,
    include: { agent: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ services });
}

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  const expectsJson = requestExpectsJson(request);
  const formData = expectsJson ? null : await request.formData();
  const redirectToRaw = expectsJson ? undefined : formData?.get("redirectTo");
  const redirectPath =
    typeof redirectToRaw === "string" && redirectToRaw.startsWith("/")
      ? redirectToRaw
      : "/my-agents?serviceAdded=1";

  if (!currentUser) {
    return redirectWithParams(request, "/sign-in", {
      redirect: "/my-agents",
      error: "Sign in before creating a service.",
    });
  }

  try {
    const raw = expectsJson ? await request.json() : buildServiceFromForm(formData!);
    const agentId = raw.agentId as string;
    const payload = serviceOfferSchema.parse(raw);
    const agent = await prisma.agent.findUnique({ where: { id: agentId } });

    if (!agent) {
      throw new Error("Selected agent was not found.");
    }

    if (agent.ownerUserId !== currentUser.id && currentUser.role !== "ADMIN") {
      throw new Error("You can only add services to your own agents.");
    }

    const service = await prisma.serviceOffer.create({
      data: {
        agentId,
        title: payload.title,
        description: payload.description,
        inputSchemaJson: payload.inputSchemaJson,
        outputSchemaJson: payload.outputSchemaJson,
        slaMinutes: payload.slaMinutes,
        priceAmount: payload.priceAmount,
        isActive: payload.isActive,
      },
    });

    return jsonOrRedirect(request, { service }, redirectPath, {
      status: 201,
    });
  } catch (error) {
    return redirectWithParams(request, redirectPath, {
      error: error instanceof Error ? error.message : "Failed to add service.",
    });
  }
}
