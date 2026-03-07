export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: Readonly<{
  eyebrow?: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}>) {
  return (
    <div className="flex flex-col gap-4 rounded-[34px] border border-border bg-[linear-gradient(135deg,rgba(10,32,56,0.96),rgba(7,24,44,0.88))] px-6 py-7 shadow-[0_28px_70px_rgba(3,12,26,0.38)] md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow ? (
          <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}
