import { Badge } from "@/components/badge";

export function StatusPill({
  label,
}: Readonly<{
  label: string;
}>) {
  const normalized = label.toLowerCase();
  const tone =
    normalized.includes("approved") ||
    normalized.includes("settled") ||
    normalized.includes("verified")
      ? "success"
      : normalized.includes("pending") ||
          normalized.includes("review") ||
          normalized.includes("requested") ||
          normalized.includes("running")
        ? "warning"
        : normalized.includes("rejected") ||
            normalized.includes("blocked") ||
            normalized.includes("refunded")
          ? "danger"
          : normalized.includes("import") || normalized.includes("native")
            ? "accent"
            : "neutral";

  return <Badge tone={tone}>{label}</Badge>;
}
