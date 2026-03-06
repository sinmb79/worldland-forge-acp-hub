import { getCurrentUser } from "@/lib/auth";
import { deliverJob } from "@/lib/domain/jobs";
import { getFile, getOptionalString } from "@/lib/form-utils";
import { jsonOrRedirect, redirectWithParams } from "@/lib/http";
import { storeUploadedFile } from "@/lib/storage";
import { normalizeJsonText } from "@/lib/utils";
import { deliverySchema } from "@/lib/validators/job";

export async function POST(
  request: Request,
  { params }: Readonly<{ params: Promise<{ id: string }> }>,
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return redirectWithParams(request, "/sign-in", {
      redirect: "/jobs",
      error: "Sign in before delivering work.",
    });
  }

  const { id } = await params;

  try {
    const formData = await request.formData();
    const attachment = getFile(formData, "attachment");
    const filePath = attachment ? await storeUploadedFile("deliveries", id, attachment) : undefined;
    const payload = deliverySchema.parse({
      textOutput: getOptionalString(formData, "textOutput"),
      structuredOutputJson: normalizeJsonText(getOptionalString(formData, "structuredOutputJson")),
      notes: getOptionalString(formData, "notes"),
      filePath,
    });
    const job = await deliverJob(id, currentUser.id, payload);
    return jsonOrRedirect(request, { job }, `/jobs/${id}?success=Delivery+submitted`);
  } catch (error) {
    return redirectWithParams(request, `/jobs/${id}`, {
      error: error instanceof Error ? error.message : "Failed to deliver job.",
    });
  }
}
