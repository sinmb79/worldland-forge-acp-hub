import { getCurrentUser } from "@/lib/auth";
import { createNativeOrConnectedAgent } from "@/lib/domain/agents";
import { jsonOrRedirect, redirectWithParams, requestExpectsJson } from "@/lib/http";
import { buildNativeAgentFromForm } from "@/lib/request-mappers";
import { nativeAgentSchema } from "@/lib/validators/agent";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return redirectWithParams(request, "/sign-in", {
      redirect: "/agents/new",
      error: "Sign in before creating an agent.",
    });
  }

  try {
    const payload = requestExpectsJson(request)
      ? nativeAgentSchema.parse(await request.json())
      : nativeAgentSchema.parse(buildNativeAgentFromForm(await request.formData()));

    const agent = await createNativeOrConnectedAgent(currentUser.id, payload);

    return jsonOrRedirect(
      request,
      { agent },
      "/my-agents?created=1",
      { status: 201 },
    );
  } catch (error) {
    return redirectWithParams(request, "/agents/new", {
      error: error instanceof Error ? error.message : "Failed to create agent.",
    });
  }
}
