import { EmptyState } from "@/components/empty-state";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { prisma } from "@/lib/db/prisma";
import { getSearchParams, getSingleParam, type AsyncSearchParams } from "@/lib/query-params";

const roleLabels = {
  ADMIN: "Ops reviewer",
  BUYER: "Requester",
  PROVIDER: "Builder",
} as const;

export default async function SignInPage({
  searchParams,
}: Readonly<{
  searchParams?: AsyncSearchParams;
}>) {
  const params = await getSearchParams(searchParams);
  const error = getSingleParam(params.error);
  const redirectTo = getSingleParam(params.redirect) ?? "/";
  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Local workspace session"
        title="Choose a seeded local profile"
        description="This deployment still uses a seeded local session switcher. Pick the requester, builder, or ops profile to test the registry, launch, and review flows without wiring external auth yet."
      />

      {error ? <FlashMessage tone="error" message={error} /> : null}

      {!users.length ? (
        <EmptyState
          title="No local profiles exist yet"
          description="Run `npm run db:seed` to create the default ops, builder, requester, sample agents, and sample request history. Then reload this page."
        />
      ) : (
        <section className="grid gap-4 md:grid-cols-3">
          {users.map((user) => (
            <Panel key={user.id} className="overflow-hidden">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                {roleLabels[user.role]}
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-foreground">{user.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                {user.role === "PROVIDER"
                  ? "Use this profile to register, configure, and maintain agent listings."
                  : user.role === "BUYER"
                    ? "Use this profile to compose guided requests and inspect public agent pages."
                    : "Use this profile to review pending claims and settlement records."}
              </p>

              <form action="/api/auth/session" method="post" className="mt-6">
                <input type="hidden" name="intent" value="set" />
                <input type="hidden" name="userId" value={user.id} />
                <input type="hidden" name="redirectTo" value={redirectTo} />
                <button className="w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong">
                  Continue as {user.name}
                </button>
              </form>
            </Panel>
          ))}
        </section>
      )}
    </div>
  );
}
