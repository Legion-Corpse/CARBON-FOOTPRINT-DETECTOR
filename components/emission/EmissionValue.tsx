import { Badge } from "@/components/ui/badge";
import { SourceLink } from "./SourceLink";
import { ConfidenceBand } from "./ConfidenceBand";

/**
 * The ONLY sanctioned way to render an emission number in this app.
 *
 * The prop contract makes integrity violations a type error:
 *   - `low` and `high` are both required  → a bare point value cannot be passed.
 *   - `source` is required                → no number renders without a citation.
 *   - `verified` is required              → callers must state provenance; when
 *     false, an "unverified" badge renders and the number is visibly hedged.
 *
 * There is deliberately no prop that accepts a single number.
 */
export interface EmissionValueProps {
  low: number;
  high: number;
  unit: string;
  source: string;
  verified: boolean;
  label?: string;
  scaleMax?: number;
}

export function EmissionValue({
  low,
  high,
  unit,
  source,
  verified,
  label,
  scaleMax,
}: EmissionValueProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium">{label}</span>
          {!verified && (
            <Badge variant="warning" title="This factor has not been verified.">
              unverified
            </Badge>
          )}
        </div>
      )}

      <div className="flex items-baseline gap-1.5">
        <span className="text-xl font-semibold tabular-nums">
          {formatNumber(low)}–{formatNumber(high)}
        </span>
        <span className="text-sm text-muted-foreground">{unit}</span>
        {!label && !verified && (
          <Badge variant="warning" className="ml-1">
            unverified
          </Badge>
        )}
      </div>

      {typeof scaleMax === "number" && (
        <ConfidenceBand low={low} high={high} scaleMax={scaleMax} />
      )}

      <SourceLink source={source} />

      {!verified && (
        <p className="text-xs text-warning">
          Placeholder figure — not yet verified against a cited source. Do not
          treat as accurate.
        </p>
      )}
    </div>
  );
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
}
