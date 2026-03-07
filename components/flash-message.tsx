import { cn } from "@/lib/utils";

const styles = {
  info: "border-border bg-background text-foreground",
  success: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  error: "border-rose-400/20 bg-rose-400/10 text-rose-200",
};

export function FlashMessage({
  tone = "info",
  message,
}: Readonly<{
  tone?: keyof typeof styles;
  message: string;
}>) {
  return (
    <div className={cn("rounded-2xl border px-4 py-3 text-sm font-medium", styles[tone])}>
      {message}
    </div>
  );
}
