import { cn } from "@/lib/utils";

const toneStyles = {
  neutral: "border-border bg-background text-foreground",
  accent: "border-accent/20 bg-accent/10 text-accent",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  danger: "border-rose-200 bg-rose-50 text-rose-700",
};

export function Badge({
  children,
  tone = "neutral",
}: Readonly<{
  children: React.ReactNode;
  tone?: keyof typeof toneStyles;
}>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]",
        toneStyles[tone],
      )}
    >
      {children}
    </span>
  );
}
