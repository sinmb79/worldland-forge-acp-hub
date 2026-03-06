import { EmptyState } from "@/components/empty-state";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Panel } from "@/components/panel";
import { prisma } from "@/lib/db/prisma";
import { getSearchParams, getSingleParam, type AsyncSearchParams } from "@/lib/query-params";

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
        eyebrow="Local auth placeholder"
        title="Choose a seeded demo account"
        description="The MVP uses a simple cookie-based session selector. Seed the database, then choose a buyer, provider, or admin user to test each workflow."
      />

      {error ? <FlashMessage tone="error" message={error} /> : null}

      {!users.length ? (
        <EmptyState
          title="No demo users exist yet"
          description="Run `npm run db:seed` to create the default admin, provider, buyer, sample agents, and jobs. Then reload this page."
        />
      ) : (
        <section className="grid gap-4 md:grid-cols-3">
          {users.map((user) => (
            <Panel key={user.id}>
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                {user.role}
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-foreground">{user.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>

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
