import { cn } from "@/lib/utils";

export function Panel({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <section
      className={cn(
        "rounded-[28px] border border-border bg-surface px-6 py-6 shadow-[0_12px_30px_rgba(22,36,27,0.05)]",
        className,
      )}
    >
      {children}
    </section>
  );
}
