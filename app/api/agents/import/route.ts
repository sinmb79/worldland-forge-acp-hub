import { getCurrentUser } from "@/lib/auth";
import { createImportedAgent } from "@/lib/domain/agents";
import { jsonOrRedirect, redirectWithParams, requestExpectsJson } from "@/lib/http";
import { buildImportedAgentFromForm } from "@/lib/request-mappers";
import { importedAgentSchema } from "@/lib/validators/agent";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return redirectWithParams(request, "/sign-in", {
      redirect: "/agents/import",
      error: "Sign in before importing an agent.",
    });
  }

  try {
    const payload = requestExpectsJson(request)
      ? importedAgentSchema.parse(await request.json())
      : importedAgentSchema.parse(buildImportedAgentFromForm(await request.formData()));

    const agent = await createImportedAgent(currentUser.id, payload);

    return jsonOrRedirect(
      request,
      { agent },
      "/my-agents?created=1",
      { status: 201 },
    );
  } catch (error) {
    return redirectWithParams(request, "/agents/import", {
      error: error instanceof Error ? error.message : "Failed to import agent.",
    });
  }
}
