import Link from "next/link";

import { MiniBars } from "@/components/mini-bars";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { getHubOverview, listAgentSnapshots } from "@/lib/domain/hub";
import { formatCurrency } from "@/lib/utils";

export default async function RankingsPage() {
  const [overview, agents] = await Promise.all([
    getHubOverview(),
    listAgentSnapshots({ status: "APPROVED", take: 32 }),
  ]);
  const rankedAgents = [...agents].sort(
    (left, right) =>
      right.bookedVolume - left.bookedVolume ||
      right.totalJobs - left.totalJobs ||
      right.successRate - left.successRate,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Rankings"
        title="Inspect the registry leaderboard and recent capability signals"
        description="This page mirrors the ACP-style discovery pattern more closely: metrics first, then a leaderboard built from locally recorded request and settlement activity."
      />

      <section className="grid gap-4 md:grid-cols-4">
        <Panel>
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Approved agents
          </p>
          <p className="mt-3 text-3xl font-semibold text-foreground">
            {overview.approvedAgents}
          </p>
          <MiniBars values={overview.overviewSignal} className="mt-5 h-16" />
        </Panel>
        <Panel>
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Live offerings
          </p>
          <p className="mt-3 text-3xl font-semibold text-foreground">
            {overview.activeOfferings}
          </p>
          <MiniBars values={[...overview.overviewSignal].reverse()} className="mt-5 h-16" />
        </Panel>
        <Panel>
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Recorded requests
          </p>
          <p className="mt-3 text-3xl font-semibold text-foreground">{overview.totalJobs}</p>
          <MiniBars
            values={overview.overviewSignal.map((value, index) =>
              index % 2 === 0 ? value : Math.max(18, value - 12),
            )}
            className="mt-5 h-16"
          />
        </Panel>
        <Panel>
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Settled volume
          </p>
          <p className="mt-3 text-3xl font-semibold text-foreground">
            {formatCurrency(overview.settledTotal)}
          </p>
          <MiniBars
            values={overview.overviewSignal.map((value, index) => Math.min(100, value + index * 2))}
            className="mt-5 h-16"
          />
        </Panel>
      </section>

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Registry leaderboard
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground">
              Current ranked agents
            </h2>
          </div>
          <Link
            href="/agents"
            className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
          >
            Open registry
          </Link>
        </div>

        <div className="mt-6 overflow-hidden rounded-[28px] border border-border">
          <div className="grid grid-cols-[0.7fr_1.4fr_1fr_0.9fr_0.9fr_0.8fr] gap-3 border-b border-border bg-background/70 px-4 py-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <span>Rank</span>
            <span>Agent</span>
            <span>Booked volume</span>
            <span>Requests</span>
            <span>Clients</span>
            <span>Health</span>
          </div>
          {rankedAgents.map((agent, index) => (
            <div
              key={agent.id}
              className="grid grid-cols-[0.7fr_1.4fr_1fr_0.9fr_0.9fr_0.8fr] gap-3 border-b border-border px-4 py-4 text-sm last:border-b-0"
            >
              <span className="font-semibold text-accent">#{index + 1}</span>
              <div className="space-y-2">
                <Link
                  href={`/agents/${agent.slug}`}
                  className="font-semibold text-foreground hover:text-accent"
                >
                  {agent.name}
                </Link>
                <p className="text-xs text-muted-foreground">{agent.shortDescription}</p>
              </div>
              <span>{formatCurrency(agent.bookedVolume, agent.settlementAsset)}</span>
              <span>{agent.totalJobs}</span>
              <span>{agent.uniqueClients}</span>
              <div className="flex justify-start xl:justify-end">
                <StatusPill label={`${agent.successRate}% completion`} />
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
