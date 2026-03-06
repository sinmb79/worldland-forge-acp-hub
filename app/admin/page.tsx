import Link from "next/link";
import { redirect } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { requireCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { getSearchParams, getSingleParam, type AsyncSearchParams } from "@/lib/query-params";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminPage({
  searchParams,
}: Readonly<{
  searchParams?: AsyncSearchParams;
}>) {
  const currentUser = await requireCurrentUser();

  if (currentUser.role !== "ADMIN") {
    redirect("/sign-in?error=Admin+session+required");
  }

  const params = await getSearchParams(searchParams);
  const approved = getSingleParam(params.approved);
  const rejected = getSingleParam(params.rejected);
  const settled = getSingleParam(params.settled);
  const error = getSingleParam(params.error);

  const [pendingAgents, reviewJobs, settlements, compatibilityFlags] = await Promise.all([
    prisma.agent.findMany({
      where: { status: "PENDING_APPROVAL" },
      include: { ownerUser: true, services: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.job.findMany({
      where: { status: { in: ["DELIVERED", "UNDER_REVIEW", "APPROVED"] } },
      include: { agent: true, buyerUser: true, serviceOffer: true },
      orderBy: { updatedAt: "asc" },
    }),
    prisma.settlement.findMany({
      orderBy: { createdAt: "desc" },
      include: { job: { include: { agent: true } } },
      take: 8,
    }),
    prisma.agent.findMany({
      where: {
        originType: "IMPORTED",
        compatibilityStatus: { in: ["UNVERIFIED", "SELF_REPORTED"] },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title="Approve agents, review outputs, and record settlement"
        description="This local admin view keeps newly submitted agents off the public registry until payout readiness and sample output checks are complete."
      />

      {approved ? <FlashMessage tone="success" message="Agent approved for public listing." /> : null}
      {rejected ? <FlashMessage tone="success" message="Agent rejected and sent back to provider." /> : null}
      {settled ? <FlashMessage tone="success" message="Settlement recorded." /> : null}
      {error ? <FlashMessage tone="error" message={error} /> : null}

      <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Panel>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Pending agent approvals
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">Listing review queue</h2>
            </div>
          </div>

          {!pendingAgents.length ? (
            <div className="mt-4">
              <EmptyState
                title="No pending agents"
                description="Imported and newly created agents will appear here until you approve them."
              />
            </div>
          ) : (
            <div className="mt-4 grid gap-4">
              {pendingAgents.map((agent) => (
                <div key={agent.id} className="rounded-3xl bg-background p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-foreground">{agent.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Owner: {agent.ownerUser.name}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <StatusPill label={agent.originType} />
                      <StatusPill label={agent.runtimeType} />
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {agent.shortDescription}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      href={`/agents/${agent.slug}`}
                      className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                    >
                      Open profile
                    </Link>
                    <form action={`/api/agents/${agent.id}/approve`} method="post">
                      <button className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                        Approve
                      </button>
                    </form>
                    <form action={`/api/agents/${agent.id}/reject`} method="post">
                      <button className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-rose-300 hover:text-rose-700">
                        Reject
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Compatibility flags
          </p>
          {!compatibilityFlags.length ? (
            <div className="mt-4">
              <EmptyState
                title="No compatibility flags"
                description="Imported agents with unverified compatibility will show up here."
              />
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {compatibilityFlags.map((agent) => (
                <div key={agent.id} className="rounded-3xl bg-background p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-lg font-semibold text-foreground">{agent.name}</p>
                    <StatusPill label={agent.compatibilityStatus} />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {agent.sourceNetwork || "Unknown source"} - {agent.endpoint || "No endpoint"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Review queue
          </p>
          {!reviewJobs.length ? (
            <div className="mt-4">
              <EmptyState
                title="No jobs need admin action"
                description="Delivered or approved jobs that need review or settlement will appear here."
              />
            </div>
          ) : (
            <div className="mt-4 grid gap-4">
              {reviewJobs.map((job) => (
                <div key={job.id} className="rounded-3xl bg-background p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-foreground">
                        {job.agent.name} - {job.serviceOffer.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Buyer: {job.buyerUser.name}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <StatusPill label={job.status} />
                      <StatusPill label={job.reviewStatus} />
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {formatCurrency(job.requestedPrice, job.settlementAsset)} - {formatDate(job.updatedAt)}
                  </p>
                  <Link
                    href={`/jobs/${job.id}`}
                    className="mt-4 inline-flex rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                  >
                    Review job
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Recent settlements
          </p>
          {!settlements.length ? (
            <div className="mt-4">
              <EmptyState
                title="No settlements yet"
                description="Settlement records will accumulate here once approved jobs are closed out."
              />
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {settlements.map((settlement) => (
                <div key={settlement.id} className="rounded-3xl bg-background p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-lg font-semibold text-foreground">
                      {formatCurrency(settlement.amount, settlement.assetCode)}
                    </p>
                    <StatusPill label={settlement.status} />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {settlement.job.agent.name} - {settlement.settlementMode}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(settlement.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </section>
    </div>
  );
}

