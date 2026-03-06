import { getCurrentUser } from "@/lib/auth";
import { acceptJob } from "@/lib/domain/jobs";
import { jsonOrRedirect, redirectWithParams } from "@/lib/http";

export async function POST(
  request: Request,
  { params }: Readonly<{ params: Promise<{ id: string }> }>,
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return redirectWithParams(request, "/sign-in", {
      redirect: "/jobs",
      error: "Sign in before accepting a job.",
    });
  }

  try {
    const { id } = await params;
    const job = await acceptJob(id, currentUser.id);
    return jsonOrRedirect(request, { job }, `/jobs/${id}?success=Job+accepted`);
  } catch (error) {
    const { id } = await params;
    return redirectWithParams(request, `/jobs/${id}`, {
      error: error instanceof Error ? error.message : "Failed to accept job.",
    });
  }
}
