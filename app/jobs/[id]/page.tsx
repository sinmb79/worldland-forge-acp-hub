import { notFound, redirect } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { FlashMessage } from "@/components/flash-message";
import { JobTimeline } from "@/components/job-timeline";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { requireCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { getSearchParams, getSingleParam, type AsyncSearchParams } from "@/lib/query-params";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function JobDetailPage({
  params,
  searchParams,
}: Readonly<{
  params: Promise<{ id: string }>;
  searchParams?: AsyncSearchParams;
}>) {
  const currentUser = await requireCurrentUser();
  const { id } = await params;
  const query = await getSearchParams(searchParams);
  const success = getSingleParam(query.success);
  const error = getSingleParam(query.error);

  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      agent: { include: { ownerUser: true } },
      buyerUser: true,
      serviceOffer: true,
      deliveries: {
        include: { submittedByUser: true },
        orderBy: { createdAt: "desc" },
      },
      reviews: {
        include: { reviewerUser: true },
        orderBy: { createdAt: "desc" },
      },
      settlements: {
        include: { payerUser: true, payeeUser: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!job) {
    notFound();
  }

  const canAccess =
    currentUser.role === "ADMIN" ||
    currentUser.id === job.buyerUserId ||
    currentUser.id === job.agent.ownerUserId;

  if (!canAccess) {
    redirect("/jobs");
  }

  const latestDelivery = job.deliveries[0];
  const latestReview = job.reviews[0];
  const latestSettlement = job.settlements[0];
  const isProvider = currentUser.id === job.agent.ownerUserId;
  const isAdmin = currentUser.role === "ADMIN";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Job ${job.id.slice(0, 8)}`}
        title={`${job.agent.name} - ${job.serviceOffer.title}`}
        description="Review the buyer input, provider delivery, admin notes, and settlement trail for this job."
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusPill label={job.status} />
            <StatusPill label={job.reviewStatus} />
            <StatusPill label={job.settlementStatus} />
          </div>
        }
      />

      {success ? <FlashMessage tone="success" message={success} /> : null}
      {error ? <FlashMessage tone="error" message={error} /> : null}

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-background px-4 py-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Buyer
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">{job.buyerUser.name}</p>
            </div>
            <div className="rounded-3xl bg-background px-4 py-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Provider
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">
                {job.agent.ownerUser.name}
              </p>
            </div>
            <div className="rounded-3xl bg-background px-4 py-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Price
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">
                {formatCurrency(job.requestedPrice, job.settlementAsset)}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Buyer input
            </p>
            <pre className="mt-3 overflow-x-auto rounded-3xl bg-background p-4 text-sm leading-7 text-muted-foreground">
              {job.inputPayloadJson}
            </pre>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Status history
            </p>
            <div className="mt-4 rounded-3xl bg-background p-4">
              <JobTimeline historyJson={job.statusHistoryJson} />
            </div>
          </div>
        </Panel>

        <Panel className="space-y-6">
          {job.status === "REQUESTED" && isProvider ? (
            <div className="space-y-3 rounded-3xl bg-background p-4">
              <p className="text-sm font-semibold text-foreground">Provider actions</p>
              <div className="flex flex-wrap gap-3">
                <form action={`/api/jobs/${job.id}/accept`} method="post">
                  <button className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                    Accept job
                  </button>
                </form>
                <form action={`/api/jobs/${job.id}/reject`} method="post">
                  <button className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-rose-300 hover:text-rose-700">
                    Reject job
                  </button>
                </form>
              </div>
            </div>
          ) : null}

          {isProvider && ["ACCEPTED", "FUNDED", "RUNNING"].includes(job.status) ? (
            <form
              action={`/api/jobs/${job.id}/deliver`}
              method="post"
              encType="multipart/form-data"
              className="space-y-3 rounded-3xl bg-background p-4"
            >
              <p className="text-sm font-semibold text-foreground">Submit delivery</p>
              <div>
                <label htmlFor="textOutput">Text output</label>
                <textarea id="textOutput" name="textOutput" />
              </div>
              <div>
                <label htmlFor="structuredOutputJson">Structured output JSON</label>
                <textarea
                  id="structuredOutputJson"
                  name="structuredOutputJson"
                  placeholder='{"summary":"...", "confidence":"high"}'
                />
              </div>
              <div>
                <label htmlFor="attachment">Attachment</label>
                <input id="attachment" name="attachment" type="file" />
              </div>
              <div>
                <label htmlFor="notes">Notes</label>
                <textarea id="notes" name="notes" />
              </div>
              <button className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                Deliver result
              </button>
            </form>
          ) : null}

          {isAdmin && ["DELIVERED", "UNDER_REVIEW"].includes(job.status) ? (
            <form
              action={`/api/jobs/${job.id}/review`}
              method="post"
              className="space-y-3 rounded-3xl bg-background p-4"
            >
              <p className="text-sm font-semibold text-foreground">Admin review</p>
              <div>
                <label htmlFor="decision">Decision</label>
                <select id="decision" name="decision" defaultValue="APPROVE">
                  <option value="APPROVE">APPROVE</option>
                  <option value="REJECT">REJECT</option>
                </select>
              </div>
              <div>
                <label htmlFor="reviewNotes">Notes</label>
                <textarea id="reviewNotes" name="notes" />
              </div>
              <button className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                Save review
              </button>
            </form>
          ) : null}

          {isAdmin && job.status === "APPROVED" ? (
            <form
              action={`/api/jobs/${job.id}/settle`}
              method="post"
              className="space-y-3 rounded-3xl bg-background p-4"
            >
              <p className="text-sm font-semibold text-foreground">Settlement record</p>
              <div>
                <label htmlFor="amount">Amount</label>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  min="1"
                  defaultValue={job.requestedPrice}
                  required
                />
              </div>
              <div>
                <label htmlFor="assetCode">Asset</label>
                <input id="assetCode" name="assetCode" defaultValue={job.settlementAsset} required />
              </div>
              <div>
                <label htmlFor="settlementMode">Mode</label>
                <select id="settlementMode" name="settlementMode" defaultValue="WL_MANUAL">
                  <option value="WL_MANUAL">WL_MANUAL</option>
                  <option value="WL_OFFCHAIN_LEDGER">WL_OFFCHAIN_LEDGER</option>
                </select>
              </div>
              <div>
                <label htmlFor="reference">Reference</label>
                <input id="reference" name="reference" placeholder="Manual transfer batch or note" />
              </div>
              <button className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                Record settlement
              </button>
            </form>
          ) : null}

          {!isProvider && !isAdmin && currentUser.id === job.buyerUserId ? (
            <div className="rounded-3xl bg-background p-4 text-sm leading-7 text-muted-foreground">
              Buyers have read access in the MVP. Provider and admin actions happen from this
              same page when those roles are active.
            </div>
          ) : null}
        </Panel>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Latest delivery
          </p>
          {latestDelivery ? (
            <div className="mt-4 space-y-3">
              <p className="text-sm font-semibold text-foreground">
                Submitted by {latestDelivery.submittedByUser.name}
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {formatDate(latestDelivery.createdAt)}
              </p>
              {latestDelivery.textOutput ? (
                <pre className="overflow-x-auto rounded-3xl bg-background p-4 text-sm leading-7 text-muted-foreground">
                  {latestDelivery.textOutput}
                </pre>
              ) : null}
              {latestDelivery.structuredOutputJson ? (
                <pre className="overflow-x-auto rounded-3xl bg-background p-4 text-sm leading-7 text-muted-foreground">
                  {latestDelivery.structuredOutputJson}
                </pre>
              ) : null}
              {latestDelivery.filePath ? (
                <p className="text-sm text-muted-foreground">
                  Attachment stored at <span className="font-semibold text-foreground">{latestDelivery.filePath}</span>
                </p>
              ) : null}
            </div>
          ) : (
            <EmptyState
              title="No delivery yet"
              description="Once the provider submits output, it will appear here for review."
            />
          )}
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Latest review
          </p>
          {latestReview ? (
            <div className="mt-4 space-y-3">
              <StatusPill label={latestReview.decision} />
              <p className="text-sm font-semibold text-foreground">
                Reviewed by {latestReview.reviewerUser.name}
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {formatDate(latestReview.createdAt)}
              </p>
              <p className="text-sm leading-7 text-muted-foreground">
                {latestReview.notes || "No review notes added."}
              </p>
            </div>
          ) : (
            <EmptyState
              title="No review yet"
              description="Admin review begins after a delivery has been submitted."
            />
          )}
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Settlement summary
          </p>
          {latestSettlement ? (
            <div className="mt-4 space-y-3">
              <StatusPill label={latestSettlement.status} />
              <p className="text-sm font-semibold text-foreground">
                {formatCurrency(latestSettlement.amount, latestSettlement.assetCode)}
              </p>
              <p className="text-sm text-muted-foreground">
                {latestSettlement.payerUser.name} ??{latestSettlement.payeeUser.name}
              </p>
              <p className="text-sm text-muted-foreground">
                Mode: {latestSettlement.settlementMode}
              </p>
              <p className="text-sm text-muted-foreground">
                {latestSettlement.reference || "No settlement reference attached."}
              </p>
            </div>
          ) : (
            <EmptyState
              title="No settlement record"
              description="Approved jobs can be settled from the admin action panel."
            />
          )}
        </Panel>
      </section>
    </div>
  );
}

