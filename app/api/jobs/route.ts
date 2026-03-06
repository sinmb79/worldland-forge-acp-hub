import { getCurrentUser } from "@/lib/auth";
import { createRequestedJob } from "@/lib/domain/jobs";
import { jsonOrRedirect, redirectWithParams, requestExpectsJson } from "@/lib/http";
import { buildJobFromForm } from "@/lib/request-mappers";
import { jobCreationSchema } from "@/lib/validators/job";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return redirectWithParams(request, "/sign-in", {
      redirect: "/agents",
      error: "Sign in before creating a job.",
    });
  }

  try {
    const payload = requestExpectsJson(request)
      ? jobCreationSchema.parse(await request.json())
      : jobCreationSchema.parse(buildJobFromForm(await request.formData()));

    const job = await createRequestedJob({
      buyerUserId: currentUser.id,
      agentId: payload.agentId,
      serviceOfferId: payload.serviceOfferId,
      inputPayloadJson: payload.inputPayloadJson,
      settlementAsset: payload.settlementAsset,
    });

    return jsonOrRedirect(
      request,
      { job },
      `/jobs/${job.id}?success=Job+created`,
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create job.";
    const redirectUrl = new URL("/agents", request.url);
    redirectUrl.searchParams.set("error", message);
    return Response.redirect(redirectUrl, 303);
  }
}
