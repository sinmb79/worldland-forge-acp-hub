import { getCurrentUser } from "@/lib/auth";
import { reviewJob } from "@/lib/domain/jobs";
import { jsonOrRedirect, redirectWithParams, requestExpectsJson } from "@/lib/http";
import { buildReviewFromForm } from "@/lib/request-mappers";
import { reviewSchema } from "@/lib/validators/job";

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

  const { id } = await params;

  try {
    const payload = requestExpectsJson(request)
      ? reviewSchema.parse(await request.json())
      : reviewSchema.parse(buildReviewFromForm(await request.formData()));
    const job = await reviewJob(id, currentUser.id, payload);
    return jsonOrRedirect(request, { job }, `/jobs/${id}?success=Review+saved`);
  } catch (error) {
    return redirectWithParams(request, `/jobs/${id}`, {
      error: error instanceof Error ? error.message : "Failed to review job.",
    });
  }
}
