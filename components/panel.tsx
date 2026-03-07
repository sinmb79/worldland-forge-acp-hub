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
        "rounded-[30px] border border-border bg-surface px-6 py-6 shadow-[0_24px_60px_rgba(3,12,26,0.35)] backdrop-blur",
        className,
      )}
    >
      {children}
    </section>
  );
}
