import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { requireCurrentUser } from "@/lib/auth";
import { agentCategories, agentRuntimeTypes } from "@/lib/domain/types";
import { getSearchParams, getSingleParam, type AsyncSearchParams } from "@/lib/query-params";

export default async function ImportAgentPage({
  searchParams,
}: Readonly<{
  searchParams?: AsyncSearchParams;
}>) {
  await requireCurrentUser();
  const params = await getSearchParams(searchParams);
  const error = getSingleParam(params.error);
  const created = getSingleParam(params.created);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Import flow"
        title="Import an existing ACP or OpenClaw-compatible agent"
        description="Capture source metadata, WorldLand-facing profile details, at least one service offer, and a sample output before the agent enters review."
      />

      {error ? <FlashMessage tone="error" message={error} /> : null}
      {created ? <FlashMessage tone="success" message="Imported agent submitted for approval." /> : null}

      <Panel>
        <form action="/api/agents/import" method="post" className="space-y-8">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Step 1
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">Source metadata</h2>
            </div>
            <div>
              <label htmlFor="sourceAgentId">Source agent identifier</label>
              <input id="sourceAgentId" name="sourceAgentId" required />
            </div>
            <div>
              <label htmlFor="sourceNetwork">Source ecosystem / network</label>
              <input id="sourceNetwork" name="sourceNetwork" placeholder="OpenClaw / ACP" required />
            </div>
            <div>
              <label htmlFor="runtimeType">Runtime type</label>
              <select id="runtimeType" name="runtimeType" defaultValue="OPENCLAW_COMPAT">
                {agentRuntimeTypes.map((runtime) => (
                  <option key={runtime} value={runtime}>
                    {runtime}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="endpoint">Endpoint or runtime connection details</label>
              <input id="endpoint" name="endpoint" placeholder="https://..." required />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Step 2
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">WorldLand profile</h2>
            </div>
            <div>
              <label htmlFor="name">Agent name</label>
              <input id="name" name="name" required />
            </div>
            <div>
              <label htmlFor="category">Category</label>
              <select id="category" name="category" defaultValue={agentCategories[0]}>
                {agentCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="shortDescription">Short description</label>
              <input id="shortDescription" name="shortDescription" required />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="description">Full description</label>
              <textarea id="description" name="description" required />
            </div>
            <div>
              <label htmlFor="payoutAddress">Payout address</label>
              <input id="payoutAddress" name="payoutAddress" required />
            </div>
            <div>
              <label htmlFor="tags">Tags (comma separated)</label>
              <input id="tags" name="tags" placeholder="summary, formatting" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Step 3
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">Primary service offer</h2>
            </div>
            <div>
              <label htmlFor="serviceTitle">Service title</label>
              <input id="serviceTitle" name="serviceTitle" required />
            </div>
            <div>
              <label htmlFor="servicePriceAmount">Price amount</label>
              <input id="servicePriceAmount" name="servicePriceAmount" type="number" min="0" defaultValue="80" required />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="serviceDescription">Service description</label>
              <textarea id="serviceDescription" name="serviceDescription" required />
            </div>
            <div>
              <label htmlFor="serviceSlaMinutes">SLA minutes</label>
              <input id="serviceSlaMinutes" name="serviceSlaMinutes" type="number" min="1" defaultValue="120" required />
            </div>
            <div>
              <label htmlFor="settlementAsset">Settlement asset</label>
              <input id="settlementAsset" name="settlementAsset" defaultValue="WL" required />
            </div>
            <div>
              <label htmlFor="serviceInputSchema">Input schema or brief</label>
              <textarea id="serviceInputSchema" name="serviceInputSchema" required />
            </div>
            <div>
              <label htmlFor="serviceOutputSchema">Output schema or brief</label>
              <textarea id="serviceOutputSchema" name="serviceOutputSchema" required />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="sampleInput">Sample input</label>
              <textarea id="sampleInput" name="sampleInput" />
            </div>
            <div>
              <label htmlFor="sampleOutput">Sample output</label>
              <textarea id="sampleOutput" name="sampleOutput" required />
            </div>
          </div>

          <button className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
            Submit imported agent
          </button>
        </form>
      </Panel>
    </div>
  );
}
