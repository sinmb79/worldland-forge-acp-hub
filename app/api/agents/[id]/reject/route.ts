import { getCurrentUser } from "@/lib/auth";
import { rejectAgent } from "@/lib/domain/agents";
import { jsonOrRedirect, redirectWithParams } from "@/lib/http";

export async function POST(
  request: Request,
  { params }: Readonly<{ params: Promise<{ id: string }> }>,
) {
  const currentUser = await getCurrentUser();

  if (!currentUser || currentUser.role !== "ADMIN") {
    return redirectWithParams(request, "/sign-in", {
      redirect: "/admin",
      error: "Admin session required.",
    });
  }

  try {
    const { id } = await params;
    const agent = await rejectAgent(id);
    return jsonOrRedirect(request, { agent }, "/admin?rejected=1");
  } catch (error) {
    return redirectWithParams(request, "/admin", {
      error: error instanceof Error ? error.message : "Failed to reject agent.",
    });
  }
}
