import { cn } from "@/lib/utils";

const toneStyles = {
  neutral: "border-border bg-background/70 text-foreground",
  accent: "border-accent/25 bg-accent/12 text-accent",
  success: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  warning: "border-amber-400/20 bg-amber-400/10 text-amber-200",
  danger: "border-rose-400/20 bg-rose-400/10 text-rose-200",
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
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] backdrop-blur",
        toneStyles[tone],
      )}
    >
      {children}
    </span>
  );
}
