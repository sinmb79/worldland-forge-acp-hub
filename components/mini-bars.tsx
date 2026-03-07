import { cn } from "@/lib/utils";

export function MiniBars({
  values,
  className,
}: Readonly<{
  values: number[];
  className?: string;
}>) {
  return (
    <div className={cn("flex h-28 items-end gap-1.5", className)}>
      {values.map((value, index) => (
        <span
          key={`${value}-${index}`}
          className="w-full rounded-t-full bg-gradient-to-t from-accent/30 via-accent/70 to-accent shadow-[0_0_14px_rgba(61,213,195,0.22)]"
          style={{ height: `${value}%` }}
        />
      ))}
    </div>
  );
}
