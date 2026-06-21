import { cn } from "@/lib/utils";

/**
 * Visual range bar. Shows the low–high span relative to a scale max so a number
 * is never read as a single precise point.
 */
export function ConfidenceBand({
  low,
  high,
  scaleMax,
  className,
}: {
  low: number;
  high: number;
  scaleMax: number;
  className?: string;
}) {
  const max = Math.max(scaleMax, high, 1);
  const left = (low / max) * 100;
  const width = Math.max(((high - low) / max) * 100, 1.5);

  return (
    <div
      className={cn("relative h-2 w-full rounded-full bg-muted", className)}
      role="img"
      aria-label={`Range ${low} to ${high}`}
    >
      <div
        className="absolute top-0 h-2 rounded-full bg-primary/70"
        style={{ left: `${left}%`, width: `${width}%` }}
      />
    </div>
  );
}
