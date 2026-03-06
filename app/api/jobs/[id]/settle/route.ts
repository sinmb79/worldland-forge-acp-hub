import { getCurrentUser } from "@/lib/auth";
import { settleJob } from "@/lib/domain/jobs";
import { jsonOrRedirect, redirectWithParams, requestExpectsJson } from "@/lib/http";
import { buildSettlementFromForm } from "@/lib/request-mappers";
import { settlementSchema } from "@/lib/validators/job";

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
      ? settlementSchema.parse(await request.json())
      : settlementSchema.parse(buildSettlementFromForm(await request.formData()));
    const job = await settleJob(id, currentUser.id, payload);
    return jsonOrRedirect(request, { job }, `/admin?settled=1`);
  } catch (error) {
    return redirectWithParams(request, `/jobs/${id}`, {
      error: error instanceof Error ? error.message : "Failed to record settlement.",
    });
  }
}
