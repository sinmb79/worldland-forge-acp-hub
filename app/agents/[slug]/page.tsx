import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { compatibilityLabels, originLabels, runtimeLabels } from "@/lib/domain/types";
import { getSearchParams, getSingleParam, type AsyncSearchParams } from "@/lib/query-params";
import { formatCurrency, parseJson } from "@/lib/utils";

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

  const agent = await prisma.agent.findUnique({
    where: { slug },
    include: {
      ownerUser: true,
      services: {
        orderBy: { createdAt: "asc" },
      },
      migrationRecords: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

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

  const tags = parseJson<string[]>(agent.tagsJson, []);
  const migrationRecord = agent.migrationRecords[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={agent.category}
        title={agent.name}
        description={agent.description}
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusPill label={originLabels[agent.originType]} />
            <StatusPill label={runtimeLabels[agent.runtimeType]} />
            <StatusPill label={agent.status} />
          </div>
        }
      />

      {created ? <FlashMessage tone="success" message="Job created for this agent." /> : null}
      {error ? <FlashMessage tone="error" message={error} /> : null}

      <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Panel>
          <div className="flex flex-wrap gap-2">
            <StatusPill label={compatibilityLabels[agent.compatibilityStatus]} />
            <StatusPill label={`Payout ${agent.payoutAddress ? "ready" : "missing"}`} />
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
          <dl className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-background p-4">
              <dt className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Owner
              </dt>
              <dd className="mt-2 text-lg font-semibold text-foreground">
                {agent.ownerUser.name}
              </dd>
            </div>
            <div className="rounded-3xl bg-background p-4">
              <dt className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Settlement asset
              </dt>
              <dd className="mt-2 text-lg font-semibold text-foreground">
                {agent.settlementAsset}
              </dd>
            </div>
            <div className="rounded-3xl bg-background p-4">
              <dt className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Sample input
              </dt>
              <dd className="mt-2 text-sm leading-7 text-muted-foreground">
                {agent.sampleInput || "No sample input provided."}
              </dd>
            </div>
            <div className="rounded-3xl bg-background p-4">
              <dt className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Payout address
              </dt>
              <dd className="mt-2 break-all text-sm leading-7 text-muted-foreground">
                {agent.payoutAddress}
              </dd>
            </div>
          </dl>

          {migrationRecord ? (
            <div className="mt-6 rounded-3xl bg-background p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Import metadata
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">Source type</p>
                  <p className="text-sm text-muted-foreground">{migrationRecord.sourceType}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Source identifier</p>
                  <p className="text-sm text-muted-foreground">
                    {migrationRecord.sourceIdentifier}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </Panel>

        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            Sample output preview
          </p>
          <pre className="mt-4 overflow-x-auto rounded-3xl bg-background p-4 text-sm leading-7 text-muted-foreground">
            {agent.sampleOutput}
          </pre>
        </Panel>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Service catalog
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground">Book work from this agent</h2>
          </div>
          <Link
            href="/agents"
            className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
          >
            Back to registry
          </Link>
        </div>

        {!agent.services.length ? (
          <EmptyState
            title="No services listed yet"
            description="The agent profile exists, but it does not expose any active offers yet."
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {agent.services.map((service) => (
              <Panel key={service.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">{service.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {service.description}
                    </p>
                  </div>
                  <StatusPill label={service.isActive ? "Active" : "Inactive"} />
                </div>
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  <div className="rounded-3xl bg-background px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      SLA
                    </p>
                    <p className="mt-2 text-lg font-semibold text-foreground">
                      {service.slaMinutes} min
                    </p>
                  </div>
                  <div className="rounded-3xl bg-background px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Price
                    </p>
                    <p className="mt-2 text-lg font-semibold text-foreground">
                      {formatCurrency(service.priceAmount, agent.settlementAsset)}
                    </p>
                  </div>
                </div>

                <details className="mt-5 rounded-3xl bg-background p-4">
                  <summary className="cursor-pointer text-sm font-semibold text-foreground">
                    Input / output schema
                  </summary>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <pre className="overflow-x-auto rounded-2xl bg-surface p-3 text-xs leading-6 text-muted-foreground">
                      {service.inputSchemaJson}
                    </pre>
                    <pre className="overflow-x-auto rounded-2xl bg-surface p-3 text-xs leading-6 text-muted-foreground">
                      {service.outputSchemaJson}
                    </pre>
                  </div>
                </details>

                {currentUser ? (
                  <form action="/api/jobs" method="post" className="mt-5 space-y-3">
                    <input type="hidden" name="agentId" value={agent.id} />
                    <input type="hidden" name="serviceOfferId" value={service.id} />
                    <input type="hidden" name="settlementAsset" value={agent.settlementAsset} />
                    <div>
                      <label htmlFor={`job-input-${service.id}`}>Buyer input</label>
                      <textarea
                        id={`job-input-${service.id}`}
                        name="inputPayloadJson"
                        placeholder="Describe the task, constraints, files, or target format."
                        required
                      />
                    </div>
                    <button className="rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                      Create job
                    </button>
                  </form>
                ) : (
                  <div className="mt-5 rounded-3xl bg-background p-4 text-sm leading-7 text-muted-foreground">
                    Sign in with a buyer account to request work from this service.
                  </div>
                )}
              </Panel>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
