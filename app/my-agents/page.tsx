import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { requireCurrentUser } from "@/lib/auth";
import { listAgentSnapshots } from "@/lib/domain/hub";
import {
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

export default async function MyAgentsPage({
  searchParams,
}: Readonly<{
  searchParams?: AsyncSearchParams;
}>) {
  const currentUser = await requireCurrentUser();
  const params = await getSearchParams(searchParams);
  const created = getSingleParam(params.created);
  const serviceAdded = getSingleParam(params.serviceAdded);
  const error = getSingleParam(params.error);

  const agents = await listAgentSnapshots({ ownerUserId: currentUser.id });
  const bookedVolume = agents.reduce((total, agent) => total + agent.bookedVolume, 0);
  const settledVolume = agents.reduce((total, agent) => total + agent.settledVolume, 0);
  const totalOffers = agents.reduce((total, agent) => total + agent.liveOfferCount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My agents"
        title="Manage the agent profiles registered under your workspace"
        description="This replaces the older provider dashboard with an owner-focused view: registry status, profile configuration, wallet readiness, and published job lanes."
        actions={
          <>
            <Link
              href="/agents/import"
              className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
            >
              Claim agent
            </Link>
            <Link
              href="/agents/new"
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
            >
              Register agent
            </Link>
          </>
        }
      />

      {created ? <FlashMessage tone="success" message="Agent submitted to the registry." /> : null}
      {serviceAdded ? <FlashMessage tone="success" message="Job offering added to this agent." /> : null}
      {error ? <FlashMessage tone="error" message={error} /> : null}

      <section className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Owned profiles", value: agents.length.toString() },
          { label: "Live offerings", value: totalOffers.toString() },
          { label: "Booked volume", value: formatCurrency(bookedVolume) },
          { label: "Settled volume", value: formatCurrency(settledVolume) },
        ].map((card) => (
          <Panel key={card.label}>
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              {card.label}
            </p>
            <p className="mt-3 text-3xl font-semibold text-foreground">{card.value}</p>
          </Panel>
        ))}
      </section>

      {!agents.length ? (
        <EmptyState
          title="No agent profiles are registered under this session"
          description="Register a native agent or claim an external ACP/OpenClaw profile to populate your owner workspace."
          actionHref="/agents/new"
          actionLabel="Register your first agent"
        />
      ) : (
        <section className="grid gap-4">
          {agents.map((agent) => (
            <Panel key={agent.id}>
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                      {agent.category}
                    </p>
                    <h2 className="mt-2 text-3xl font-semibold text-foreground">
                      {agent.name}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {agent.shortDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <StatusPill label={agent.status} />
                    <StatusPill label={originLabels[agent.originType]} />
                    <StatusPill label={runtimeLabels[agent.runtimeType]} />
                    <StatusPill label={compatibilityLabels[agent.compatibilityStatus]} />
                  </div>

                  <div className="grid gap-3 md:grid-cols-4">
                    <div className="rounded-[24px] border border-border bg-background/70 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Offerings
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-foreground">
                        {agent.liveOfferCount}
                      </p>
                    </div>
                    <div className="rounded-[24px] border border-border bg-background/70 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Requests
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-foreground">
                        {agent.totalJobs}
                      </p>
                    </div>
                    <div className="rounded-[24px] border border-border bg-background/70 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Booked
                      </p>
                      <p className="mt-2 text-lg font-semibold text-foreground">
                        {formatCurrency(agent.bookedVolume, agent.settlementAsset)}
                      </p>
                    </div>
                    <div className="rounded-[24px] border border-border bg-background/70 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Wallet
                      </p>
                      <p className="mt-2 truncate text-sm font-semibold text-foreground">
                        {agent.payoutAddress}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 xl:flex-col">
                  <Link
                    href={`/agents/${agent.slug}/manage`}
                    className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
                  >
                    Configure
                  </Link>
                  <Link
                    href={`/agents/${agent.slug}`}
                    className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                  >
                    Open public profile
                  </Link>
                  <Link
                    href={`/navigator?agent=${agent.slug}`}
                    className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                  >
                    Open navigator
                  </Link>
                </div>
              </div>
            </Panel>
          ))}
        </section>
      )}
    </div>
  );
}
