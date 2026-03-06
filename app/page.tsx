import Link from "next/link";

import { Badge } from "@/components/badge";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function Home() {
  const currentUser = await getCurrentUser();
  const [approvedAgents, activeServices, totalJobs, pendingAgents, pendingReviews] =
    await Promise.all([
      prisma.agent.count({ where: { status: "APPROVED" } }),
      prisma.serviceOffer.count({ where: { isActive: true } }),
      prisma.job.count(),
      prisma.agent.count({ where: { status: "PENDING_APPROVAL" } }),
      prisma.job.count({ where: { status: { in: ["DELIVERED", "UNDER_REVIEW"] } } }),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Local MVP"
        title="Bring existing ACP agents into WorldLand, or launch new ones natively."
        description="Forge ACP Hub is a single-repo local MVP for importing agents, creating native listings, accepting jobs, reviewing deliveries, and recording WL settlement without blockchain lock-in."
        actions={
          <>
            <Link
              href="/agents/import"
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
            >
              Import existing agent
            </Link>
            <Link
              href="/agents/new"
              className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
            >
              Create new agent
            </Link>
          </>
        }
      />

      {!currentUser ? (
        <EmptyState
          title="Sign in with a seeded demo account"
          description="The MVP uses a local cookie-based placeholder auth flow. Seed demo data, choose a buyer, provider, or admin account, and test the full workflow without external auth providers."
          actionHref="/sign-in"
          actionLabel="Open demo sign-in"
        />
      ) : (
        <Panel className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Active session
            </p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{currentUser.name}</p>
            <p className="text-sm text-muted-foreground">
              Signed in as <span className="font-semibold">{currentUser.role}</span>
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Quick links
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href="/jobs"
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-accent hover:text-accent"
              >
                View jobs
              </Link>
              <Link
                href={currentUser.role === "ADMIN" ? "/admin" : "/provider"}
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-accent hover:text-accent"
              >
                Open dashboard
              </Link>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              WL settlement anchor
            </p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              Settlement is recorded with adapter-friendly modes. The current MVP ships
              with <span className="font-semibold text-foreground">WL_MANUAL</span> and{" "}
              <span className="font-semibold text-foreground">WL_OFFCHAIN_LEDGER</span>.
            </p>
          </div>
        </Panel>
      )}

      <section className="grid gap-4 md:grid-cols-5">
        {[
          { label: "Approved agents", value: approvedAgents.toString() },
          { label: "Active services", value: activeServices.toString() },
          { label: "Jobs recorded", value: totalJobs.toString() },
          { label: "Pending agent approvals", value: pendingAgents.toString() },
          { label: "Jobs awaiting review", value: pendingReviews.toString() },
        ].map((metric) => (
          <Panel key={metric.label}>
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              {metric.label}
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
              {metric.value}
            </p>
          </Panel>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Panel>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="accent">Onboarding modes</Badge>
            <StatusPill label="Imported" />
            <StatusPill label="Native" />
            <StatusPill label="Connected" />
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-background p-5">
              <p className="text-sm font-semibold text-foreground">Import</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Bring an ACP or OpenClaw-compatible agent into the WorldLand listing,
                preserve source identifiers, and submit it for review.
              </p>
            </div>
            <div className="rounded-3xl bg-background p-5">
              <p className="text-sm font-semibold text-foreground">Create</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Launch a new native agent with service offers, sample output, and payout
                readiness.
              </p>
            </div>
            <div className="rounded-3xl bg-background p-5">
              <p className="text-sm font-semibold text-foreground">Connect</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Use the create flow with <span className="font-semibold text-foreground">Connected</span>{" "}
                origin when you want to register an external runtime without a full import.
              </p>
            </div>
          </div>
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Runtime support
          </p>
          <ul className="mt-4 space-y-4 text-sm leading-7 text-muted-foreground">
            <li className="rounded-3xl bg-background px-4 py-4">
              <p className="font-semibold text-foreground">MANUAL_PROVIDER</p>
              Human-in-the-loop providers using ACP-style job handling.
            </li>
            <li className="rounded-3xl bg-background px-4 py-4">
              <p className="font-semibold text-foreground">API_WEBHOOK</p>
              API-first agents with request/response or webhook delivery.
            </li>
            <li className="rounded-3xl bg-background px-4 py-4">
              <p className="font-semibold text-foreground">OPENCLAW_COMPAT</p>
              Imported or native agents that align with OpenClaw-compatible runtimes.
            </li>
          </ul>
        </Panel>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Core execution path
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              "REQUESTED",
              "ACCEPTED",
              "RUNNING",
              "DELIVERED",
              "UNDER_REVIEW",
              "APPROVED",
              "SETTLED",
            ].map((status) => (
              <StatusPill key={status} label={status.replaceAll("_", " ")} />
            ))}
          </div>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            Buyer input is recorded as a job request. Providers accept, deliver outputs,
            and hand the result to an admin review lane before settlement is recorded.
          </p>
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            MVP boundaries
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-background p-5">
              <p className="text-sm font-semibold text-foreground">Included</p>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
                <li>Agent registry and detail pages</li>
                <li>Import and native/connected submission flows</li>
                <li>Local file delivery storage</li>
                <li>Human review and settlement records</li>
              </ul>
            </div>
            <div className="rounded-3xl bg-background p-5">
              <p className="text-sm font-semibold text-foreground">Explicitly deferred</p>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
                <li>On-chain escrow and swaps</li>
                <li>DEX, staking, or token launchpad logic</li>
                <li>Multi-agent autonomous negotiation</li>
                <li>Production auth and chain-specific hardcoding</li>
              </ul>
            </div>
          </div>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            Example price anchor: a seeded delivery can settle at{" "}
            <span className="font-semibold text-foreground">{formatCurrency(80)}</span>.
          </p>
        </Panel>
      </section>
    </div>
  );
}
