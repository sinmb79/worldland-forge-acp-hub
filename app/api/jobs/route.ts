import { getCurrentUser } from "@/lib/auth";
import { createRequestedJob } from "@/lib/domain/jobs";
import { jsonOrRedirect, redirectWithParams, requestExpectsJson } from "@/lib/http";
import { buildJobFromForm } from "@/lib/request-mappers";
import { jobCreationSchema } from "@/lib/validators/job";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  const expectsJson = requestExpectsJson(request);
  const formData = expectsJson ? null : await request.formData();
  const redirectToRaw = expectsJson ? undefined : formData?.get("redirectTo");
  const redirectPath =
    typeof redirectToRaw === "string" && redirectToRaw.startsWith("/")
      ? redirectToRaw
      : "/agents";

  if (!currentUser) {
    return redirectWithParams(request, "/sign-in", {
      redirect: redirectPath,
      error: "Sign in before creating a job.",
    });
  }

  try {
    const payload = expectsJson
      ? jobCreationSchema.parse(await request.json())
      : jobCreationSchema.parse(buildJobFromForm(formData!));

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
    const redirectUrl = new URL(redirectPath, request.url);
    redirectUrl.searchParams.set("error", message);
    return Response.redirect(redirectUrl, 303);
  }
}
