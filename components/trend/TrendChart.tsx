"use client";

import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export interface TrendPoint {
  label: string; // week label
  low: number;
  high: number;
}

interface Row {
  label: string;
  low: number;
  span: number; // high - low, stacked on top of `low` to draw the band
  high: number;
  mid: number;
}

/**
 * Estimate-over-time as a CONFIDENCE BAND plus a midpoint line — never a single
 * line presented as fact. The shaded band is the low–high range; the line is the
 * midpoint, clearly secondary to the band.
 */
export function TrendChart({ points }: { points: TrendPoint[] }) {
  const data: Row[] = points.map((p) => ({
    label: p.label,
    low: p.low,
    span: Math.max(p.high - p.low, 0),
    high: p.high,
    mid: Math.round((p.low + p.high) / 2),
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="label" fontSize={12} tickMargin={8} />
          <YAxis fontSize={12} width={48} />
          <Tooltip
            formatter={(value: number, name: string) => {
              if (name === "low") return [`${value} kgCO2e`, "Low"];
              if (name === "span") return null;
              if (name === "mid") return [`${value} kgCO2e`, "Midpoint"];
              return [`${value} kgCO2e`, name];
            }}
          />
          {/* Transparent base raises the colored span to start at `low`. */}
          <Area
            dataKey="low"
            stackId="band"
            stroke="none"
            fill="transparent"
            isAnimationActive={false}
          />
          {/* Colored band from low to high. */}
          <Area
            dataKey="span"
            stackId="band"
            stroke="none"
            fill="hsl(var(--primary))"
            fillOpacity={0.18}
            isAnimationActive={false}
          />
          {/* Secondary midpoint line. */}
          <Line
            dataKey="mid"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={{ r: 3 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <p className="mt-2 text-xs text-muted-foreground">
        Shaded area = estimated range. The line is only the midpoint — the band is
        the honest part.
      </p>
    </div>
  );
}
