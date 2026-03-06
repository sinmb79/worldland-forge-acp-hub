import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { requireCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function JobsPage() {
  const currentUser = await requireCurrentUser();
  const jobs = await prisma.job.findMany({
    where:
      currentUser.role === "ADMIN"
        ? undefined
        : currentUser.role === "PROVIDER"
          ? { agent: { ownerUserId: currentUser.id } }
          : { buyerUserId: currentUser.id },
    include: {
      agent: true,
      serviceOffer: true,
      buyerUser: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Jobs"
        title="Track requests, deliveries, reviews, and settlement"
        description="This page shows the jobs relevant to the current demo session. Providers see jobs for their agents, buyers see their requests, and admins see the full local queue."
      />

      {!jobs.length ? (
        <EmptyState
          title="No jobs are visible for this session"
          description="Create a job from an approved agent detail page or seed demo data to see the pipeline."
          actionHref="/agents"
          actionLabel="Browse agents"
        />
      ) : (
        <section className="grid gap-4">
          {jobs.map((job) => (
            <Panel key={job.id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                    {formatDate(job.createdAt)}
                  </p>
                  <h2 className="text-2xl font-semibold text-foreground">
                    {job.agent.name} - {job.serviceOffer.title}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Buyer: {job.buyerUser.name}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusPill label={job.status} />
                  <StatusPill label={job.reviewStatus} />
                  <StatusPill label={job.settlementStatus} />
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <div className="rounded-3xl bg-background px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Price
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {formatCurrency(job.requestedPrice, job.settlementAsset)}
                  </p>
                </div>
                <div className="rounded-3xl bg-background px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Review lane
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {job.reviewStatus}
                  </p>
                </div>
                <div className="rounded-3xl bg-background px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Settlement
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {job.settlementStatus}
                  </p>
                </div>
              </div>

              <Link
                href={`/jobs/${job.id}`}
                className="mt-5 inline-flex rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
              >
                Open job detail
              </Link>
            </Panel>
          ))}
        </section>
      )}
    </div>
  );
}

