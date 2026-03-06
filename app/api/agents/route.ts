import { NextResponse } from "next/server";

import { listAgents } from "@/lib/domain/agents";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const agents = await listAgents({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    originType: searchParams.get("originType") ?? undefined,
    runtimeType: searchParams.get("runtimeType") ?? undefined,
    status: searchParams.get("status") ?? undefined,
  });

  return NextResponse.json({ agents });
}
