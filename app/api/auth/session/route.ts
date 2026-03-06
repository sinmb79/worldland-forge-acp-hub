import { clearDemoSessionOnResponse, setDemoSessionOnResponse } from "@/lib/auth";
import { getRequiredString } from "@/lib/form-utils";
import { redirectWithParams } from "@/lib/http";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  const formData = await request.formData();
  const intent = getRequiredString(formData, "intent");

  if (intent === "clear") {
    const response = redirectWithParams(request, "/sign-in", {});
    clearDemoSessionOnResponse(response);
    return response;
  }

  const userId = getRequiredString(formData, "userId");
  const redirectTo = getRequiredString(formData, "redirectTo") || "/";
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    return redirectWithParams(request, "/sign-in", {
      error: "Selected user was not found.",
    });
  }

  const response = redirectWithParams(request, redirectTo, {});
  setDemoSessionOnResponse(response, userId);
  return response;
}
