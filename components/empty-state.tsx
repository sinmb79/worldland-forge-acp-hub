import Link from "next/link";

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: Readonly<{
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}>) {
  return (
    <div className="rounded-[28px] border border-dashed border-border bg-surface px-6 py-10 text-center">
      <h3 className="text-xl font-semibold text-foreground">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
        {description}
      </p>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="mt-6 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
