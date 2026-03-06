import { parseStatusHistory } from "@/lib/domain/job-status";
import { jobStatusLabels } from "@/lib/domain/types";
import { formatDate } from "@/lib/utils";

export function JobTimeline({
  historyJson,
}: Readonly<{
  historyJson: string;
}>) {
  const history = parseStatusHistory(historyJson);

  if (!history.length) {
    return null;
  }

  return (
    <ol className="space-y-4">
      {history.map((entry, index) => (
        <li key={`${entry.status}-${entry.changedAt}-${index}`} className="flex gap-4">
          <div className="mt-1 h-3 w-3 rounded-full bg-accent" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              {jobStatusLabels[entry.status]}
            </p>
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
              {formatDate(entry.changedAt)}
            </p>
            {entry.note ? (
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{entry.note}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
