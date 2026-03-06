import { getCurrentUser } from "@/lib/auth";
import { approveAgent } from "@/lib/domain/agents";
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
    const agent = await approveAgent(id);
    return jsonOrRedirect(request, { agent }, "/admin?approved=1");
  } catch (error) {
    return redirectWithParams(request, "/admin", {
      error: error instanceof Error ? error.message : "Failed to approve agent.",
    });
  }
}
