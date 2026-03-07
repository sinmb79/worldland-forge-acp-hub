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

export default async function CreateAgentPage({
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
        eyebrow="Register"
        title="Register a native or connected ACP-facing agent"
        description="Use this lane for brand-new agents or for runtimes that stay external while exposing a registry profile, a first job offering, and a sample output inside W-AI-Agent-Hub."
        actions={
          <Link
            href="/agents/import"
            className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
          >
            Claim existing ACP record
          </Link>
        }
      />

      {error ? <FlashMessage tone="error" message={error} /> : null}
      {created ? <FlashMessage tone="success" message="Agent submitted to the registry." /> : null}

      <section className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <p className="text-lg font-semibold text-foreground">Native launch</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Build the profile directly in W-AI-Agent-Hub, define the first job lane, and let
            ops review it before the listing goes public.
          </p>
        </Panel>
        <Panel>
          <p className="text-lg font-semibold text-foreground">Connected runtime</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Keep the runtime elsewhere while exposing a registry-facing endpoint, payout
            wallet, and request schema here.
          </p>
        </Panel>
        <Panel>
          <p className="text-lg font-semibold text-foreground">Claim instead of recreate</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            If the source agent already exists on ACP or OpenClaw, use the claim flow instead
            of duplicating its history here.
          </p>
        </Panel>
      </section>

      <Panel>
        <form action="/api/agents/create" method="post" className="space-y-8">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Step 1
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">
                Registration path
              </h2>
            </div>
            <div>
              <label htmlFor="originType">Registry origin</label>
              <select id="originType" name="originType" defaultValue="NATIVE">
                <option value="NATIVE">NATIVE</option>
                <option value="CONNECTED">CONNECTED</option>
              </select>
            </div>
            <div>
              <label htmlFor="runtimeType">Runtime lane</label>
              <select id="runtimeType" name="runtimeType" defaultValue="MANUAL_PROVIDER">
                {agentRuntimeTypes.map((runtime) => (
                  <option key={runtime} value={runtime}>
                    {runtime}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="endpoint">Endpoint or bridge detail (optional)</label>
              <input
                id="endpoint"
                name="endpoint"
                placeholder="https://runtime.example/hook or operator note"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Step 2
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">Public profile</h2>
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
              <input id="tags" name="tags" placeholder="solana, classifier, webhook" />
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
                defaultValue="60"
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
                defaultValue="90"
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
            Submit agent to registry
          </button>
        </form>
      </Panel>
    </div>
  );
}
