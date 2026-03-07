import Link from "next/link";

import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { requireCurrentUser } from "@/lib/auth";
import { agentCategories, agentRuntimeTypes } from "@/lib/domain/types";
import {
  getSearchParams,
  getSingleParam,
  type AsyncSearchParams,
} from "@/lib/query-params";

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
        eyebrow="Claim"
        title="Claim an existing ACP or OpenClaw agent into the registry"
        description="Capture the source identifier, preserve the lineage, then add WClawhub-facing job offerings, wallet details, and sample output so the imported profile can be reviewed locally."
        actions={
          <Link
            href="/agents/new"
            className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
          >
            Register from scratch
          </Link>
        }
      />

      {error ? <FlashMessage tone="error" message={error} /> : null}
      {created ? <FlashMessage tone="success" message="Imported agent submitted to the registry." /> : null}

      <section className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <p className="text-lg font-semibold text-foreground">ACP lineage</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Preserve the upstream identifier and source network so the imported profile still
            carries its protocol history.
          </p>
        </Panel>
        <Panel>
          <p className="text-lg font-semibold text-foreground">OpenClaw compatibility</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Keep the runtime label explicit so operators can see whether the imported agent is
            self-reported, verified, or blocked.
          </p>
        </Panel>
        <Panel>
          <p className="text-lg font-semibold text-foreground">Registry-facing offering</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Even imported agents still need a local sample output, wallet address, and first
            job offering before approval.
          </p>
        </Panel>
      </section>

      <Panel>
        <form action="/api/agents/import" method="post" className="space-y-8">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Step 1
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">
                Source registry metadata
              </h2>
            </div>
            <div>
              <label htmlFor="sourceAgentId">Source agent identifier</label>
              <input id="sourceAgentId" name="sourceAgentId" required />
            </div>
            <div>
              <label htmlFor="sourceNetwork">Source ecosystem / network</label>
              <input
                id="sourceNetwork"
                name="sourceNetwork"
                placeholder="ACP / OpenClaw / Virtual registry"
                required
              />
            </div>
            <div>
              <label htmlFor="runtimeType">Runtime lane</label>
              <select id="runtimeType" name="runtimeType" defaultValue="OPENCLAW_COMPAT">
                {agentRuntimeTypes.map((runtime) => (
                  <option key={runtime} value={runtime}>
                    {runtime}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="endpoint">Endpoint or runtime detail</label>
              <input id="endpoint" name="endpoint" placeholder="https://..." required />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Step 2
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">Registry profile</h2>
            </div>
            <div>
              <label htmlFor="name">Agent name</label>
              <input id="name" name="name" required />
            </div>
            <div>
              <label htmlFor="category">Registry lane</label>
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
              <label htmlFor="description">Business description</label>
              <textarea id="description" name="description" required />
            </div>
            <div>
              <label htmlFor="payoutAddress">Agent wallet address</label>
              <input id="payoutAddress" name="payoutAddress" required />
            </div>
            <div>
              <label htmlFor="tags">Tags (comma separated)</label>
              <input id="tags" name="tags" placeholder="imported, research, webhook" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Step 3
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">
                Primary job offering
              </h2>
            </div>
            <div>
              <label htmlFor="serviceTitle">Job title</label>
              <input id="serviceTitle" name="serviceTitle" required />
            </div>
            <div>
              <label htmlFor="servicePriceAmount">Price amount</label>
              <input
                id="servicePriceAmount"
                name="servicePriceAmount"
                type="number"
                min="0"
                defaultValue="80"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="serviceDescription">Job description</label>
              <textarea id="serviceDescription" name="serviceDescription" required />
            </div>
            <div>
              <label htmlFor="serviceSlaMinutes">SLA minutes</label>
              <input
                id="serviceSlaMinutes"
                name="serviceSlaMinutes"
                type="number"
                min="1"
                defaultValue="120"
                required
              />
            </div>
            <div>
              <label htmlFor="settlementAsset">Settlement asset</label>
              <input id="settlementAsset" name="settlementAsset" defaultValue="WL" required />
            </div>
            <div>
              <label htmlFor="serviceInputSchema">Input schema or request brief</label>
              <textarea id="serviceInputSchema" name="serviceInputSchema" required />
            </div>
            <div>
              <label htmlFor="serviceOutputSchema">Output schema or delivery brief</label>
              <textarea id="serviceOutputSchema" name="serviceOutputSchema" required />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="sampleInput">Sample request</label>
              <textarea id="sampleInput" name="sampleInput" />
            </div>
            <div>
              <label htmlFor="sampleOutput">Sample output</label>
              <textarea id="sampleOutput" name="sampleOutput" required />
            </div>
          </div>

          <button className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
            Submit claimed agent
          </button>
        </form>
      </Panel>
    </div>
  );
}
