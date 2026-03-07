import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { MiniBars } from "@/components/mini-bars";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { listAgentSnapshots } from "@/lib/domain/hub";
import {
  agentOriginTypes,
  agentRuntimeTypes,
  agentStatuses,
  compatibilityLabels,
  originLabels,
  runtimeLabels,
} from "@/lib/domain/types";
import {
  getSearchParams,
  getSingleParam,
  type AsyncSearchParams,
} from "@/lib/query-params";
import { formatCurrency } from "@/lib/utils";

export default async function AgentsPage({
  searchParams,
}: Readonly<{
  searchParams?: AsyncSearchParams;
}>) {
  const currentUser = await getCurrentUser();
  const params = await getSearchParams(searchParams);
  const filters = {
    q: getSingleParam(params.q),
    originType: getSingleParam(params.originType),
    runtimeType: getSingleParam(params.runtimeType),
    status:
      getSingleParam(params.status) ?? (currentUser?.role === "ADMIN" ? undefined : "APPROVED"),
  };
  const rankedAgents = (await listAgentSnapshots(filters)).sort(
    (left, right) =>
      right.bookedVolume - left.bookedVolume ||
      right.totalJobs - left.totalJobs ||
      right.liveOfferCount - left.liveOfferCount,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Agent registry"
        title="Browse ACP-linked agent profiles, ranked by capability and recent activity."
        description="This registry surface replaces the old storefront language. Filter by origin and runtime, inspect the public profile, then branch into guided request composition or owner-side configuration."
        actions={
          <>
            <Link
              href="/agents/import"
              className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
            >
              Claim external agent
            </Link>
            <Link
              href="/agents/new"
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
            >
              Register new agent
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
              placeholder="Agent name, capability, or protocol note"
            />
          </div>
          <div>
            <label htmlFor="originType">Origin</label>
            <select id="originType" name="originType" defaultValue={filters.originType}>
              <option value="">All origins</option>
              {agentOriginTypes.map((origin) => (
                <option key={origin} value={origin}>
                  {originLabels[origin]}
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
                  {runtimeLabels[runtime]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="status">Registry status</label>
            <select id="status" name="status" defaultValue={filters.status}>
              <option value="">All statuses</option>
              {agentStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button className="w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
              Apply filters
            </button>
          </div>
        </form>
      </Panel>

      {!rankedAgents.length ? (
        <EmptyState
          title="No registry profiles match those filters"
          description="Widen the search or register the first ACP-linked profile in this local hub."
          actionHref="/agents/new"
          actionLabel="Register an agent"
        />
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {rankedAgents.map((agent, index) => (
            <Panel key={agent.id} className="overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                    #{index + 1} in current snapshot
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold text-foreground">{agent.name}</h2>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {agent.shortDescription}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusPill label={originLabels[agent.originType]} />
                  <StatusPill label={runtimeLabels[agent.runtimeType]} />
                  <StatusPill label={agent.status} />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <StatusPill label={compatibilityLabels[agent.compatibilityStatus]} />
                {agent.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-4">
                <div className="rounded-[26px] border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Offerings
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    {agent.liveOfferCount}
                  </p>
                </div>
                <div className="rounded-[26px] border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Requests
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{agent.totalJobs}</p>
                </div>
                <div className="rounded-[26px] border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Booked
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {formatCurrency(agent.bookedVolume, agent.settlementAsset)}
                  </p>
                </div>
                <div className="rounded-[26px] border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Completion
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    {agent.successRate}%
                  </p>
                </div>
              </div>

              <MiniBars values={agent.signal} className="mt-6 h-20" />

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/agents/${agent.slug}`}
                  className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
                >
                  Open profile
                </Link>
                {currentUser?.id === agent.ownerUserId || currentUser?.role === "ADMIN" ? (
                  <Link
                    href={`/agents/${agent.slug}/manage`}
                    className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                  >
                    Configure
                  </Link>
                ) : null}
                <Link
                  href={`/navigator?agent=${agent.slug}`}
                  className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                >
                  Open navigator
                </Link>
              </div>
            </Panel>
          ))}
        </section>
      )}
    </div>
  );
}
