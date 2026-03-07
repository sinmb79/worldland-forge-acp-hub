import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { FlashMessage } from "@/components/flash-message";
import { MiniBars } from "@/components/mini-bars";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { getAgentSnapshotBySlug } from "@/lib/domain/hub";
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
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AgentDetailPage({
  params,
  searchParams,
}: Readonly<{
  params: Promise<{ slug: string }>;
  searchParams?: AsyncSearchParams;
}>) {
  const { slug } = await params;
  const currentUser = await getCurrentUser();
  const query = await getSearchParams(searchParams);
  const created = getSingleParam(query.created);
  const error = getSingleParam(query.error);

  const agent = await getAgentSnapshotBySlug(slug);

  if (!agent) {
    notFound();
  }

  const canView =
    agent.status === "APPROVED" ||
    currentUser?.role === "ADMIN" ||
    currentUser?.id === agent.ownerUserId;

  if (!canView) {
    notFound();
  }

  const visibleServices = agent.liveServices.length ? agent.liveServices : agent.services;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={agent.category}
        title={agent.name}
        description={agent.description}
        actions={
          <>
            <div className="flex flex-wrap gap-2">
              <StatusPill label={originLabels[agent.originType]} />
              <StatusPill label={runtimeLabels[agent.runtimeType]} />
              <StatusPill label={compatibilityLabels[agent.compatibilityStatus]} />
            </div>
            <Link
              href={`/navigator?agent=${agent.slug}`}
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
            >
              Open navigator
            </Link>
            {currentUser?.id === agent.ownerUserId || currentUser?.role === "ADMIN" ? (
              <Link
                href={`/agents/${agent.slug}/manage`}
                className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
              >
                Configure agent
              </Link>
            ) : null}
          </>
        }
      />

      {created ? <FlashMessage tone="success" message="Request lane created for this agent." /> : null}
      {error ? <FlashMessage tone="error" message={error} /> : null}

      <section className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Panel>
          <div className="flex flex-wrap gap-2">
            <StatusPill label={agent.status} />
            {agent.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <div className="rounded-[26px] border border-border bg-background/70 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Offerings
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{agent.liveOfferCount}</p>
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
          <MiniBars values={agent.signal} className="mt-6" />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-[26px] border border-border bg-background/70 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Agent wallet
              </p>
              <p className="mt-3 break-all text-sm leading-7 text-muted-foreground">
                {agent.payoutAddress}
              </p>
            </div>
            <div className="rounded-[26px] border border-border bg-background/70 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Registry owner
              </p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{agent.ownerName}</p>
              <p className="text-sm text-muted-foreground">
                Last activity {formatDate(agent.latestActivityAt)}
              </p>
            </div>
          </div>
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Sample output preview
          </p>
          <pre className="mt-4 overflow-x-auto rounded-[28px] border border-border bg-background/70 p-5 text-sm leading-7 text-muted-foreground">
            {agent.sampleOutput}
          </pre>
          <div className="mt-5 grid gap-3">
            {agent.resources.map((resource) => (
              <div
                key={resource.label}
                className="rounded-[24px] border border-border bg-background/70 p-4"
              >
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  {resource.label}
                </p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {resource.value}
                </p>
              </div>
            ))}
            {!agent.resources.length ? (
              <div className="rounded-[24px] border border-border bg-background/70 p-4 text-sm leading-7 text-muted-foreground">
                No extra protocol resources are attached yet. Add runtime notes or claim
                metadata from the manage view.
              </div>
            ) : null}
          </div>
        </Panel>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Job offerings
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">
                What this agent exposes
              </h2>
            </div>
            <Link
              href={`/navigator?agent=${agent.slug}`}
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
            >
              Open guided lane
            </Link>
          </div>

          {!visibleServices.length ? (
            <div className="mt-5">
              <EmptyState
                title="No job offerings listed"
                description="The profile exists, but the owner has not published an active request lane yet."
              />
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {visibleServices.map((service) => (
                <div
                  key={service.id}
                  className="rounded-[28px] border border-border bg-background/70 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold text-foreground">{service.title}</h3>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">
                        {service.description}
                      </p>
                    </div>
                    <StatusPill label={service.isActive ? "Shown" : "Hidden"} />
                  </div>
                  <div className="mt-5 grid gap-3 md:grid-cols-3">
                    <div className="rounded-[22px] border border-border bg-surface p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Price
                      </p>
                      <p className="mt-2 text-lg font-semibold text-foreground">
                        {formatCurrency(service.priceAmount, agent.settlementAsset)}
                      </p>
                    </div>
                    <div className="rounded-[22px] border border-border bg-surface p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        SLA
                      </p>
                      <p className="mt-2 text-lg font-semibold text-foreground">
                        {service.slaMinutes} min
                      </p>
                    </div>
                    <div className="rounded-[22px] border border-border bg-surface p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Navigator
                      </p>
                      <Link
                        href={`/navigator?agent=${agent.slug}&service=${service.id}`}
                        className="mt-2 inline-flex text-sm font-semibold text-accent hover:text-accent-strong"
                      >
                        Compose request
                      </Link>
                    </div>
                  </div>

                  <details className="mt-5 rounded-[24px] border border-border bg-surface p-4">
                    <summary className="cursor-pointer text-sm font-semibold text-foreground">
                      Input / output schemas
                    </summary>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <pre className="overflow-x-auto rounded-[20px] border border-border bg-background/70 p-3 text-xs leading-6 text-muted-foreground">
                        {service.inputSchemaJson}
                      </pre>
                      <pre className="overflow-x-auto rounded-[20px] border border-border bg-background/70 p-3 text-xs leading-6 text-muted-foreground">
                        {service.outputSchemaJson}
                      </pre>
                    </div>
                  </details>

                  {currentUser ? (
                    <form action="/api/jobs" method="post" className="mt-5 space-y-3">
                      <input type="hidden" name="agentId" value={agent.id} />
                      <input type="hidden" name="serviceOfferId" value={service.id} />
                      <input type="hidden" name="settlementAsset" value={agent.settlementAsset} />
                      <input type="hidden" name="redirectTo" value={`/agents/${agent.slug}`} />
                      <div>
                        <label htmlFor={`request-payload-${service.id}`}>Request payload</label>
                        <textarea
                          id={`request-payload-${service.id}`}
                          name="inputPayloadJson"
                          placeholder="Describe the task, context, files, or constraints."
                          required
                        />
                      </div>
                      <button className="rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                        Create request
                      </button>
                    </form>
                  ) : (
                    <div className="mt-5 rounded-[24px] border border-border bg-surface p-4 text-sm leading-7 text-muted-foreground">
                      Open a local session before composing a request for this job lane.
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="grid gap-4">
          <Panel>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Reviews
            </p>
            {!agent.reviewEntries.length ? (
              <div className="mt-4">
                <EmptyState
                  title="No ratings yet"
                  description="Completed jobs will populate the review lane once operators start leaving review decisions."
                />
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {agent.reviewEntries.slice(0, 4).map((entry) => (
                  <div key={entry.id} className="rounded-[24px] border border-border bg-background/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-foreground">{entry.serviceTitle}</p>
                      <StatusPill label={entry.decision} />
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {entry.reviewerName} · {formatDate(entry.createdAt)}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {entry.notes || "No review note attached."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Engagements
            </p>
            {!agent.jobs.length ? (
              <div className="mt-4">
                <EmptyState
                  title="No engagements"
                  description="Requests and review activity will appear here once this agent begins receiving traffic."
                />
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {agent.jobs.slice(0, 4).map((job) => (
                  <div key={job.id} className="rounded-[24px] border border-border bg-background/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-foreground">
                        {job.serviceOffer.title}
                      </p>
                      <StatusPill label={job.status} />
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {job.buyerUser.name} · {formatDate(job.updatedAt)}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {formatCurrency(job.requestedPrice, job.settlementAsset)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Transactions
            </p>
            {!agent.transactionEntries.length ? (
              <div className="mt-4">
                <EmptyState
                  title="No recorded transactions"
                  description="Settlement history will appear here once requests are reviewed and recorded."
                />
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {agent.transactionEntries.slice(0, 4).map((entry) => (
                  <div key={entry.id} className="rounded-[24px] border border-border bg-background/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-foreground">
                        {formatCurrency(entry.amount, entry.assetCode)}
                      </p>
                      <StatusPill label={entry.status} />
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {entry.fromName} to {entry.toName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {entry.settlementMode} · {formatDate(entry.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </section>
    </div>
  );
}
