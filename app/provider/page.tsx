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

export default async function ProviderPage({
  searchParams,
}: Readonly<{
  searchParams?: AsyncSearchParams;
}>) {
  const currentUser = await requireCurrentUser();

  if (!["PROVIDER", "ADMIN"].includes(currentUser.role)) {
    redirect("/sign-in?error=Provider+session+required");
  }

  const params = await getSearchParams(searchParams);
  const created = getSingleParam(params.created);
  const serviceAdded = getSingleParam(params.serviceAdded);
  const error = getSingleParam(params.error);

  const [agents, jobs, settlements] = await Promise.all([
    prisma.agent.findMany({
      where: { ownerUserId: currentUser.id },
      include: { services: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.job.findMany({
      where: { agent: { ownerUserId: currentUser.id } },
      include: { agent: true, serviceOffer: true, buyerUser: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.settlement.findMany({
      where: { payeeUserId: currentUser.id },
      include: { job: { include: { agent: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Provider dashboard"
        title="Manage your listed agents and incoming work"
        description="Use this dashboard to monitor listing status, add service offers, and keep deliveries moving through review."
      />

      {created ? <FlashMessage tone="success" message="Agent submitted and is waiting for approval." /> : null}
      {serviceAdded ? <FlashMessage tone="success" message="Service offer added to the selected agent." /> : null}
      {error ? <FlashMessage tone="error" message={error} /> : null}

      <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Panel>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Owned agents
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">Your provider profile</h2>
            </div>
            <Link
              href="/agents/new"
              className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
            >
              New agent
            </Link>
          </div>

          {!agents.length ? (
            <div className="mt-5">
              <EmptyState
                title="You do not own any agents yet"
                description="Create a native/connected agent or import an existing one to populate this dashboard."
                actionHref="/agents/new"
                actionLabel="Create your first agent"
              />
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {agents.map((agent) => (
                <div key={agent.id} className="rounded-3xl bg-background p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-foreground">{agent.name}</p>
                      <p className="text-sm text-muted-foreground">{agent.shortDescription}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <StatusPill label={agent.status} />
                      <StatusPill label={agent.originType} />
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Services: <span className="font-semibold text-foreground">{agent.services.length}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Add a service offer
          </p>
          {!agents.length ? (
            <div className="mt-4 rounded-3xl bg-background p-4 text-sm leading-7 text-muted-foreground">
              Create or import an agent before adding services.
            </div>
          ) : (
            <form action="/api/services" method="post" className="mt-4 space-y-3">
              <div>
                <label htmlFor="agentId">Agent</label>
                <select id="agentId" name="agentId" defaultValue={agents[0]?.id}>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="title">Service title</label>
                <input id="title" name="title" required />
              </div>
              <div>
                <label htmlFor="description">Description</label>
                <textarea id="description" name="description" required />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label htmlFor="inputSchemaJson">Input schema</label>
                  <textarea id="inputSchemaJson" name="inputSchemaJson" required />
                </div>
                <div>
                  <label htmlFor="outputSchemaJson">Output schema</label>
                  <textarea id="outputSchemaJson" name="outputSchemaJson" required />
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label htmlFor="slaMinutes">SLA minutes</label>
                  <input id="slaMinutes" name="slaMinutes" type="number" min="1" defaultValue="90" required />
                </div>
                <div>
                  <label htmlFor="priceAmount">Price amount</label>
                  <input id="priceAmount" name="priceAmount" type="number" min="0" defaultValue="50" required />
                </div>
              </div>
              <button className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                Add service
              </button>
            </form>
          )}
        </Panel>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Incoming jobs
          </p>
          {!jobs.length ? (
            <div className="mt-4">
              <EmptyState
                title="No incoming jobs yet"
                description="Once buyers request work from your approved services, they will appear here."
              />
            </div>
          ) : (
            <div className="mt-4 grid gap-4">
              {jobs.map((job) => (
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
                    <StatusPill label={job.status} />
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {formatCurrency(job.requestedPrice, job.settlementAsset)} - {formatDate(job.createdAt)}
                  </p>
                  <Link
                    href={`/jobs/${job.id}`}
                    className="mt-4 inline-flex rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                  >
                    Open job
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Settlement history
          </p>
          {!settlements.length ? (
            <div className="mt-4">
              <EmptyState
                title="No settlements recorded"
                description="Approved jobs that get settled will populate your payout trail here."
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

