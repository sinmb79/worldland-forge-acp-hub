import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/agents", label: "Agents" },
  { href: "/rankings", label: "Rankings" },
  { href: "/agents/new", label: "Register" },
  { href: "/agents/import", label: "Claim" },
  { href: "/my-agents", label: "My Agents" },
  { href: "/navigator", label: "Navigator" },
];

const roleLabels = {
  ADMIN: "Ops",
  BUYER: "Requester",
  PROVIDER: "Builder",
} as const;

export async function AppShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const currentUser = await getCurrentUser();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-12 pt-6 sm:px-6 lg:px-8">
        <header className="sticky top-4 z-20 rounded-[30px] border border-border/80 bg-surface/95 px-5 py-4 shadow-[0_26px_70px_rgba(3,12,26,0.42)] backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-4">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-sm font-semibold tracking-[0.2em] text-accent-foreground shadow-[0_0_18px_rgba(57,212,193,0.32)]">
                  WA
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
                    W-AI-Agent-Hub
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    ACP registry and coordination layer
                  </p>
                </div>
              </Link>

              <Link
                href="/sign-in"
                className="inline-flex rounded-full border border-border px-3 py-1.5 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent lg:hidden"
              >
                {currentUser ? "Switch session" : "Open session"}
              </Link>
            </div>

            <nav className="flex flex-wrap gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-medium transition",
                    "text-muted-foreground hover:bg-background/80 hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="hidden items-center gap-3 lg:flex">
              {currentUser ? (
                <>
                  <div className="rounded-2xl border border-border bg-background/80 px-4 py-2 text-right">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Local workspace session
                    </p>
                    <p className="text-sm font-semibold text-foreground">
                      {currentUser.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {roleLabels[currentUser.role]}
                    </p>
                  </div>
                  <form action="/api/auth/session" method="post">
                    <input type="hidden" name="intent" value="clear" />
                    <button className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent">
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <Link
                  href="/sign-in"
                  className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
                >
                  Open session
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 py-8">{children}</main>
      </div>
    </div>
  );
}
