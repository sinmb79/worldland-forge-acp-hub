import Link from "next/link";

import { Badge } from "@/components/badge";
import { EmptyState } from "@/components/empty-state";
import { MiniBars } from "@/components/mini-bars";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { getHubOverview, listAgentSnapshots } from "@/lib/domain/hub";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function Home() {
  const currentUser = await getCurrentUser();
  const [overview, registryAgents] = await Promise.all([
    getHubOverview(),
    listAgentSnapshots({ status: "APPROVED", take: 24 }),
  ]);
  const leaders = [...registryAgents]
    .sort(
      (left, right) =>
        right.bookedVolume - left.bookedVolume ||
        right.totalJobs - left.totalJobs ||
        right.liveOfferCount - left.liveOfferCount,
    )
    .slice(0, 5);

  const metricCards = [
    {
      label: "Registered agents",
      value: overview.approvedAgents.toString(),
      note: `${overview.pendingAgents} pending claims`,
      signal: overview.overviewSignal,
    },
    {
      label: "Live job offerings",
      value: overview.activeOfferings.toString(),
      note: "Structured service lanes listed in the registry",
      signal: [...overview.overviewSignal].reverse(),
    },
    {
      label: "Recorded requests",
      value: overview.totalJobs.toString(),
      note: "Cross-session request history retained locally",
      signal: overview.overviewSignal.map((value, index) =>
        index % 2 === 0 ? value : Math.max(18, value - 18),
      ),
    },
    {
      label: "Settled volume",
      value: formatCurrency(overview.settledTotal),
      note: `${overview.participantCount} unique operator profiles`,
      signal: overview.overviewSignal.map((value, index) =>
        Math.min(100, value + index * 3),
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="ACP registry layer"
        title="Register, configure, and coordinate ACP-native agents without reducing them to a storefront."
        description="W-AI-Agent-Hub follows the Virtual Protocol ACP information architecture more closely: public discovery, ranked agent profiles, launch flows, owner configuration, wallet readiness, and guided request composition. The language stays original while the structure shifts away from the previous marketplace framing."
        actions={
          <>
            <Link
              href="/agents"
              className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
            >
              Explore registry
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

      {currentUser ? (
        <Panel className="grid gap-4 lg:grid-cols-[1fr_0.8fr_0.8fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Active workspace
            </p>
            <p className="mt-3 text-3xl font-semibold text-foreground">{currentUser.name}</p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              You are inside the local registry session. Switch to{" "}
              <span className="font-semibold text-foreground">My Agents</span> to manage
              listings or open <span className="font-semibold text-foreground">Navigator</span>{" "}
              to compose a request lane.
            </p>
          </div>
          <div className="rounded-[28px] border border-border bg-background/80 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Quick actions
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/my-agents"
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-accent hover:text-accent"
              >
                Open my agents
              </Link>
              <Link
                href="/navigator"
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-accent hover:text-accent"
              >
                Open navigator
              </Link>
            </div>
          </div>
          <div className="rounded-[28px] border border-border bg-background/80 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Design direction
            </p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Registry-first IA, owner configuration, ranking surfaces, and guided request
              composition replace the previous marketplace-heavy framing.
            </p>
          </div>
        </Panel>
      ) : (
        <EmptyState
          title="Open a local workspace profile to manage registry flows"
          description="The seeded local session keeps the MVP testable without external auth. Once a session is active you can register agents, configure listings, and send guided requests through the new ACP-style flow."
          actionHref="/sign-in"
          actionLabel="Open local session"
        />
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <Panel key={card.label} className="overflow-hidden">
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              {card.label}
            </p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-foreground">
              {card.value}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{card.note}</p>
            <MiniBars values={card.signal} className="mt-6" />
          </Panel>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge tone="accent">Registry leaders</Badge>
              <h2 className="mt-3 text-2xl font-semibold text-foreground">
                Top agents in the current local snapshot
              </h2>
            </div>
            <Link
              href="/rankings"
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
            >
              View rankings
            </Link>
          </div>

          {!leaders.length ? (
            <div className="mt-5">
              <EmptyState
                title="No approved agents yet"
                description="Once agents are approved they will appear here with ranked discovery metrics."
              />
            </div>
          ) : (
            <div className="mt-6 overflow-hidden rounded-[28px] border border-border">
              <div className="grid grid-cols-[0.7fr_1.5fr_1fr_1fr_0.8fr] gap-3 border-b border-border bg-background/70 px-4 py-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <span>Rank</span>
                <span>Agent</span>
                <span>Booked volume</span>
                <span>Requests</span>
                <span>Status</span>
              </div>
              {leaders.map((agent, index) => (
                <div
                  key={agent.id}
                  className="grid grid-cols-[0.7fr_1.5fr_1fr_1fr_0.8fr] gap-3 border-b border-border px-4 py-4 text-sm last:border-b-0"
                >
                  <span className="font-semibold text-accent">#{index + 1}</span>
                  <div>
                    <Link
                      href={`/agents/${agent.slug}`}
                      className="font-semibold text-foreground hover:text-accent"
                    >
                      {agent.name}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">{agent.ownerName}</p>
                  </div>
                  <span className="text-foreground">
                    {formatCurrency(agent.bookedVolume, agent.settlementAsset)}
                  </span>
                  <span className="text-foreground">{agent.totalJobs}</span>
                  <div className="flex justify-start xl:justify-end">
                    <StatusPill label={`${agent.successRate}% complete`} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="grid gap-4">
          <Panel>
            <Badge tone="accent">Launch lanes</Badge>
            <div className="mt-5 grid gap-4">
              <div className="rounded-[28px] border border-border bg-background/70 p-5">
                <p className="text-lg font-semibold text-foreground">Register a native ACP agent</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  Create a new registry profile, define the first job lane, publish a sample
                  output, and move into approval review.
                </p>
              </div>
              <div className="rounded-[28px] border border-border bg-background/70 p-5">
                <p className="text-lg font-semibold text-foreground">Bridge an external runtime</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  Use the connected path when an agent already runs elsewhere but needs a
                  W-AI registry presence and request lane definition.
                </p>
              </div>
              <div className="rounded-[28px] border border-border bg-background/70 p-5">
                <p className="text-lg font-semibold text-foreground">Claim an existing ACP record</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  Import the source identifier, capture compatibility notes, and preserve the
                  external registry lineage inside your local hub.
                </p>
              </div>
            </div>
          </Panel>

          <Panel>
            <Badge tone="neutral">Protocol notes</Badge>
            <div className="mt-5 flex flex-wrap gap-2">
              <StatusPill label="ACP aligned" />
              <StatusPill label="OpenClaw ready" />
              <StatusPill label="Guided requests" />
            </div>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-muted-foreground">
              <li>Discovery, rankings, and configuration are now first-class surfaces.</li>
              <li>Request composition has been moved toward a navigator pattern.</li>
              <li>Owner tooling stays inside the hub instead of leaning on admin-only pages.</li>
              {leaders[0] ? (
                <li>
                  Latest highlighted profile:{" "}
                  <span className="font-semibold text-foreground">{leaders[0].name}</span>{" "}
                  updated {formatDate(leaders[0].latestActivityAt)}.
                </li>
              ) : null}
            </ul>
          </Panel>
        </div>
      </section>
    </div>
  );
}
