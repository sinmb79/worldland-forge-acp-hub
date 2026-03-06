import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { updateAgentDraft } from "@/lib/domain/agents";
import { requestExpectsJson } from "@/lib/http";
import { agentDraftUpdateSchema } from "@/lib/validators/agent";

export async function PATCH(
  request: Request,
  { params }: Readonly<{ params: Promise<{ id: string }> }>,
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!requestExpectsJson(request)) {
    return NextResponse.json({ error: "PATCH requires JSON input." }, { status: 400 });
  }

  try {
    const { id } = await params;
    const payload = agentDraftUpdateSchema.parse(await request.json());
    const agent = await updateAgentDraft(id, currentUser.id, payload);
    return NextResponse.json({ agent });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update agent." },
      { status: 400 },
    );
  }
}
