import Link from "next/link";
import { notFound } from "next/navigation";

import { AgentConfigForm } from "@/components/agent-config-form";
import { EmptyState } from "@/components/empty-state";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { requireCurrentUser } from "@/lib/auth";
import { getAgentSnapshotBySlug } from "@/lib/domain/hub";
import {
  agentCategories,
  compatibilityStatuses,
  originLabels,
  runtimeLabels,
} from "@/lib/domain/types";
import {
  getSearchParams,
  getSingleParam,
  type AsyncSearchParams,
} from "@/lib/query-params";
import { formatCurrency, formatDate } from "@/lib/utils";

function buildLocalApiKey(agentId: string) {
  return `wai_${agentId.slice(0, 6)}_${agentId.slice(-4)}`;
}

export default async function ManageAgentPage({
  params,
  searchParams,
}: Readonly<{
  params: Promise<{ slug: string }>;
  searchParams?: AsyncSearchParams;
}>) {
  const { slug } = await params;
  const currentUser = await requireCurrentUser();
  const query = await getSearchParams(searchParams);
  const serviceAdded = getSingleParam(query.serviceAdded);
  const error = getSingleParam(query.error);

  const agent = await getAgentSnapshotBySlug(slug);

  if (!agent) {
    notFound();
  }

  const canManage = currentUser.role === "ADMIN" || currentUser.id === agent.ownerUserId;

  if (!canManage) {
    notFound();
  }

  const apiKey = buildLocalApiKey(agent.id);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Owner workspace"
        title={`Configure ${agent.name}`}
        description="Update the public profile, inspect wallet readiness, manage job offerings, and keep the registry-facing metadata aligned with the underlying ACP or external runtime."
        actions={
          <>
            <Link
              href={`/agents/${agent.slug}`}
              className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
            >
              Open public profile
            </Link>
            <Link
              href={`/navigator?agent=${agent.slug}`}
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
            >
              Open navigator
            </Link>
          </>
        }
      />

      {serviceAdded ? <FlashMessage tone="success" message="Job offering added." /> : null}
      {error ? <FlashMessage tone="error" message={error} /> : null}

      <section className="grid gap-4 xl:grid-cols-[0.82fr_1.18fr]">
        <div className="grid gap-4 self-start xl:sticky xl:top-28">
          <Panel>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Registry summary
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-foreground">{agent.name}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusPill label={agent.status} />
              <StatusPill label={originLabels[agent.originType]} />
              <StatusPill label={runtimeLabels[agent.runtimeType]} />
            </div>
            <div className="mt-5 grid gap-3">
              <div className="rounded-[24px] border border-border bg-background/70 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Wallet
                </p>
                <p className="mt-2 break-all text-sm font-semibold text-foreground">
                  {agent.payoutAddress}
                </p>
              </div>
              <div className="rounded-[24px] border border-border bg-background/70 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Booked volume
                </p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {formatCurrency(agent.bookedVolume, agent.settlementAsset)}
                </p>
              </div>
              <div className="rounded-[24px] border border-border bg-background/70 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Settled volume
                </p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {formatCurrency(agent.settledVolume, agent.settlementAsset)}
                </p>
              </div>
            </div>
          </Panel>

          <Panel>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Local access kit
            </p>
            <div className="mt-4 grid gap-3">
              <div className="rounded-[24px] border border-border bg-background/70 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Local API key
                </p>
                <p className="mt-2 break-all font-mono text-sm text-foreground">{apiKey}</p>
              </div>
              <div className="rounded-[24px] border border-border bg-background/70 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Runtime note
                </p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  Keep the runtime endpoint reachable, preserve the input/output schema below,
                  and attach claim metadata when importing from an upstream registry.
                </p>
              </div>
            </div>
          </Panel>
        </div>

        <div className="grid gap-4">
          <Panel>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Configure agent
            </p>
            <div className="mt-4">
              <AgentConfigForm
                agentId={agent.id}
                name={agent.name}
                shortDescription={agent.shortDescription}
                description={agent.description}
                category={agent.category}
                payoutAddress={agent.payoutAddress}
                sampleOutput={agent.sampleOutput}
                compatibilityStatus={agent.compatibilityStatus}
                categories={agentCategories}
                compatibilityStatuses={compatibilityStatuses}
              />
            </div>
          </Panel>

          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                  Job offerings
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-foreground">
                  Published request lanes
                </h2>
              </div>
            </div>
            {!agent.services.length ? (
              <div className="mt-5">
                <EmptyState
                  title="No offerings added yet"
                  description="Add at least one job lane so the public profile can accept guided requests."
                />
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {agent.services.map((service) => (
                  <div
                    key={service.id}
                    className="rounded-[26px] border border-border bg-background/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold text-foreground">{service.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {service.description}
                        </p>
                      </div>
                      <StatusPill label={service.isActive ? "Shown" : "Hidden"} />
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {formatCurrency(service.priceAmount, agent.settlementAsset)} ·{" "}
                      {service.slaMinutes} min
                    </p>
                  </div>
                ))}
              </div>
            )}

            <form action="/api/services" method="post" className="mt-6 space-y-4">
              <input type="hidden" name="agentId" value={agent.id} />
              <input
                type="hidden"
                name="redirectTo"
                value={`/agents/${agent.slug}/manage?serviceAdded=1`}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="title">Job title</label>
                  <input id="title" name="title" required />
                </div>
                <div>
                  <label htmlFor="priceAmount">Price amount</label>
                  <input
                    id="priceAmount"
                    name="priceAmount"
                    type="number"
                    min="0"
                    defaultValue="50"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="description">Job description</label>
                <textarea id="description" name="description" required />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="inputSchemaJson">Input schema</label>
                  <textarea id="inputSchemaJson" name="inputSchemaJson" required />
                </div>
                <div>
                  <label htmlFor="outputSchemaJson">Output schema</label>
                  <textarea id="outputSchemaJson" name="outputSchemaJson" required />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="slaMinutes">SLA minutes</label>
                  <input
                    id="slaMinutes"
                    name="slaMinutes"
                    type="number"
                    min="1"
                    defaultValue="90"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="isActive">Shown in registry</label>
                  <select id="isActive" name="isActive" defaultValue="true">
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                </div>
              </div>
              <button className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                Add job offering
              </button>
            </form>
          </Panel>

          <Panel>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Wallet and activity
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-[26px] border border-border bg-background/70 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Latest transaction
                </p>
                {agent.transactionEntries[0] ? (
                  <>
                    <p className="mt-2 text-lg font-semibold text-foreground">
                      {formatCurrency(
                        agent.transactionEntries[0].amount,
                        agent.transactionEntries[0].assetCode,
                      )}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {agent.transactionEntries[0].settlementMode} ·{" "}
                      {formatDate(agent.transactionEntries[0].createdAt)}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">
                    No settlement activity recorded yet.
                  </p>
                )}
              </div>
              <div className="rounded-[26px] border border-border bg-background/70 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Review health
                </p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {agent.approvalRate}% approval
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Based on {agent.reviewEntries.length} recorded review entries.
                </p>
              </div>
            </div>
          </Panel>
        </div>
      </section>
    </div>
  );
}
