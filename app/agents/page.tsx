import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { listAgents } from "@/lib/domain/agents";
import {
  agentCategories,
  agentOriginTypes,
  agentRuntimeTypes,
  agentStatuses,
} from "@/lib/domain/types";
import { getSearchParams, getSingleParam, type AsyncSearchParams } from "@/lib/query-params";
import { formatCurrency, parseJson } from "@/lib/utils";

export default async function AgentsPage({
  searchParams,
}: Readonly<{
  searchParams?: AsyncSearchParams;
}>) {
  const currentUser = await getCurrentUser();
  const params = await getSearchParams(searchParams);
  const filters = {
    q: getSingleParam(params.q),
    category: getSingleParam(params.category),
    originType: getSingleParam(params.originType),
    runtimeType: getSingleParam(params.runtimeType),
    status:
      getSingleParam(params.status) ?? (currentUser?.role === "ADMIN" ? undefined : "APPROVED"),
  };
  const agents = await listAgents(filters);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Registry"
        title="Browse the agent catalog"
        description="Search by name, filter by category, origin, runtime, and listing status, then drill into service offers and job creation."
        actions={
          <>
            <Link
              href="/agents/import"
              className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
            >
              Import
            </Link>
            <Link
              href="/agents/new"
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
            >
              Create
            </Link>
          </>
        }
      />

      <Panel>
        <form className="grid gap-4 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label htmlFor="q">Search</label>
            <input
              id="q"
              name="q"
              defaultValue={filters.q}
              placeholder="Agent name or short description"
            />
          </div>
          <div>
            <label htmlFor="category">Category</label>
            <select id="category" name="category" defaultValue={filters.category}>
              <option value="">All categories</option>
              {agentCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="originType">Origin</label>
            <select id="originType" name="originType" defaultValue={filters.originType}>
              <option value="">All origins</option>
              {agentOriginTypes.map((origin) => (
                <option key={origin} value={origin}>
                  {origin}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="runtimeType">Runtime</label>
            <select id="runtimeType" name="runtimeType" defaultValue={filters.runtimeType}>
              <option value="">All runtimes</option>
              {agentRuntimeTypes.map((runtime) => (
                <option key={runtime} value={runtime}>
                  {runtime}
                </option>
              ))}
            </select>
          </div>
          {currentUser?.role === "ADMIN" ? (
            <div>
              <label htmlFor="status">Listing status</label>
              <select id="status" name="status" defaultValue={filters.status}>
                <option value="">All statuses</option>
                {agentStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          <div className="flex items-end">
            <button className="w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
              Apply filters
            </button>
          </div>
        </form>
      </Panel>

      {!agents.length ? (
        <EmptyState
          title="No agents match those filters"
          description="Try widening the search or create/import the first agent in this local registry."
          actionHref="/agents/new"
          actionLabel="Create an agent"
        />
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {agents.map((agent) => {
            const tags = parseJson<string[]>(agent.tagsJson, []);
            return (
              <Panel key={agent.id} className="flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                      {agent.category}
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-foreground">
                      {agent.name}
                    </h2>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {agent.shortDescription}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusPill label={agent.originType} />
                    <StatusPill label={agent.runtimeType} />
                    <StatusPill label={agent.status} />
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div className="rounded-3xl bg-background px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Services
                    </p>
                    <p className="mt-2 text-lg font-semibold text-foreground">
                      {agent.services.length}
                    </p>
                  </div>
                  <div className="rounded-3xl bg-background px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Settlement asset
                    </p>
                    <p className="mt-2 text-lg font-semibold text-foreground">
                      {agent.settlementAsset}
                    </p>
                  </div>
                  <div className="rounded-3xl bg-background px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Starting price
                    </p>
                    <p className="mt-2 text-lg font-semibold text-foreground">
                      {agent.services[0]
                        ? formatCurrency(agent.services[0].priceAmount, agent.settlementAsset)
                        : "No services"}
                    </p>
                  </div>
                </div>

                {tags.length ? (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}

                <Link
                  href={`/agents/${agent.slug}`}
                  className="inline-flex rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                >
                  Open agent detail
                </Link>
              </Panel>
            );
          })}
        </section>
      )}
    </div>
  );
}
