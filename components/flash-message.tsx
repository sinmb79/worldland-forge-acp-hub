import { cn } from "@/lib/utils";

const styles = {
  info: "border-border bg-background text-foreground",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  error: "border-rose-200 bg-rose-50 text-rose-800",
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
