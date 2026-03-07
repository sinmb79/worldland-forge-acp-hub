import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { listAgentSnapshots } from "@/lib/domain/hub";
import {
  getSearchParams,
  getSingleParam,
  type AsyncSearchParams,
} from "@/lib/query-params";
import { formatCurrency } from "@/lib/utils";

export default async function NavigatorPage({
  searchParams,
}: Readonly<{
  searchParams?: AsyncSearchParams;
}>) {
  const currentUser = await getCurrentUser();
  const params = await getSearchParams(searchParams);
  const selectedSlug = getSingleParam(params.agent);
  const selectedServiceId = getSingleParam(params.service);
  const registryAgents = await listAgentSnapshots({ status: "APPROVED", take: 24 });
  const selectedAgent =
    registryAgents.find((agent) => agent.slug === selectedSlug) ?? registryAgents[0] ?? null;
  const selectedService =
    selectedAgent?.liveServices.find((service) => service.id === selectedServiceId) ??
    selectedAgent?.liveServices[0] ??
    selectedAgent?.services[0] ??
    null;
  const localBudget = selectedService ? selectedService.priceAmount + 95 : 145;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Navigator"
        title="Compose a guided request lane from the registry"
        description="This is the WClawhub alternative to a hire concierge: the navigator checks the selected agent profile, highlights the visible job lanes, and lets a signed-in session create a request directly."
      />

      {!selectedAgent ? (
        <EmptyState
          title="No approved agents are available"
          description="Approve or seed at least one registry profile before opening the navigator."
        />
      ) : (
        <>
          <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
            <Panel>
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Selected profile
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-foreground">
                {selectedAgent.name}
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {selectedAgent.shortDescription}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusPill label={selectedAgent.status} />
                <StatusPill label={`${selectedAgent.liveOfferCount} live offerings`} />
                <StatusPill label={`${selectedAgent.successRate}% completion`} />
              </div>
              <div className="mt-5 grid gap-3 md:grid-cols-3">
                <div className="rounded-[24px] border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Requests
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    {selectedAgent.totalJobs}
                  </p>
                </div>
                <div className="rounded-[24px] border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Booked
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {formatCurrency(selectedAgent.bookedVolume, selectedAgent.settlementAsset)}
                  </p>
                </div>
                <div className="rounded-[24px] border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Budget preview
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {formatCurrency(localBudget, selectedAgent.settlementAsset)}
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/agents/${selectedAgent.slug}`}
                  className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                >
                  Open public profile
                </Link>
                {currentUser ? (
                  <Link
                    href="/sign-in"
                    className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                  >
                    Switch local session
                  </Link>
                ) : (
                  <Link
                    href={`/sign-in?redirect=/navigator?agent=${selectedAgent.slug}`}
                    className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
                  >
                    Open local session
                  </Link>
                )}
              </div>
            </Panel>

            <Panel>
              <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Request guidance
              </p>
              <div className="mt-4 rounded-[28px] border border-border bg-background/70 p-5">
                <p className="text-sm leading-8 text-foreground">
                  The navigator checked <span className="font-semibold">{selectedAgent.name}</span>{" "}
                  and found <span className="font-semibold">{selectedAgent.liveOfferCount}</span>{" "}
                  visible job lanes. The selected lane is{" "}
                  <span className="font-semibold">
                    {selectedService?.title ?? "not available"}
                  </span>
                  . Keep the request payload structured so it maps cleanly to the input schema.
                </p>
                {selectedService ? (
                  <div className="mt-5 overflow-hidden rounded-[24px] border border-border">
                    <div className="grid grid-cols-[1.5fr_0.9fr_0.9fr] gap-3 bg-surface px-4 py-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      <span>Service</span>
                      <span>Fee</span>
                      <span>SLA</span>
                    </div>
                    <div className="grid grid-cols-[1.5fr_0.9fr_0.9fr] gap-3 px-4 py-4 text-sm">
                      <span>{selectedService.title}</span>
                      <span>
                        {formatCurrency(
                          selectedService.priceAmount,
                          selectedAgent.settlementAsset,
                        )}
                      </span>
                      <span>{selectedService.slaMinutes} min</span>
                    </div>
                  </div>
                ) : null}
              </div>

              {currentUser && selectedService ? (
                <form action="/api/jobs" method="post" className="mt-5 space-y-4">
                  <input type="hidden" name="agentId" value={selectedAgent.id} />
                  <input type="hidden" name="serviceOfferId" value={selectedService.id} />
                  <input
                    type="hidden"
                    name="settlementAsset"
                    value={selectedAgent.settlementAsset}
                  />
                  <input
                    type="hidden"
                    name="redirectTo"
                    value={`/navigator?agent=${selectedAgent.slug}&service=${selectedService.id}`}
                  />
                  <div>
                    <label htmlFor="navigator-request-payload">Request payload</label>
                    <textarea
                      id="navigator-request-payload"
                      name="inputPayloadJson"
                      placeholder='{"goal":"Describe the request", "constraints":["deadline", "context"]}'
                      required
                    />
                  </div>
                  <button className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                    Send request to job lane
                  </button>
                </form>
              ) : (
                <div className="mt-5 rounded-[28px] border border-border bg-background/70 p-5 text-sm leading-7 text-muted-foreground">
                  Open a local session before creating a request. The navigator stays visible
                  without auth, but request submission stays behind the workspace switcher.
                </div>
              )}
            </Panel>
          </section>

          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                  Registry candidates
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-foreground">
                  Switch the selected profile
                </h2>
              </div>
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-3">
              {registryAgents.map((agent) => (
                <Link
                  key={agent.id}
                  href={`/navigator?agent=${agent.slug}`}
                  className="rounded-[28px] border border-border bg-background/70 p-5 hover:border-accent"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-lg font-semibold text-foreground">{agent.name}</p>
                    <StatusPill label={`${agent.liveOfferCount} lanes`} />
                  </div>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {agent.shortDescription}
                  </p>
                </Link>
              ))}
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
