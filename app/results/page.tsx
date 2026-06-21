import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { computeBaseline } from "@/lib/estimate";
import type { FactorRow } from "@/lib/factors/types";
import type { ProfileInput } from "@/lib/estimate/types";
import { EmissionValue } from "@/components/emission/EmissionValue";
import { TrendChart, type TrendPoint } from "@/components/trend/TrendChart";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  electricity: "Home electricity",
  transport: "Everyday transport",
  diet: "Diet",
};

export default async function ResultsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return (
      <Prompt
        title="Sign in to see your estimate"
        body="Your baseline is tied to your account. Sign in to continue."
        href="/sign-in"
        cta="Sign in"
      />
    );
  }

  const profile = await prisma.baselineProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) {
    return (
      <Prompt
        title="Finish the baseline survey"
        body="We need your survey answers before we can estimate anything."
        href="/onboarding/survey"
        cta="Take the survey"
      />
    );
  }

  const factorRows = await prisma.emissionFactor.findMany({
    where: { region: profile.region },
  });
  const factors: FactorRow[] = factorRows.map((f) => ({
    category: f.category,
    subcategory: f.subcategory,
    region: f.region,
    kgCO2ePerUnit: f.kgCO2ePerUnit,
    unit: f.unit,
    confidenceLow: f.confidenceLow,
    confidenceHigh: f.confidenceHigh,
    source: f.source,
    verified: f.verified,
  }));

  const input: ProfileInput = {
    region: profile.region,
    housingType: profile.housingType,
    householdSize: profile.householdSize,
    primaryTransportMode: profile.primaryTransportMode,
    hasVehicleAccess: profile.hasVehicleAccess,
    dietPattern: profile.dietPattern,
    budgetTier: profile.budgetTier,
  };

  const estimate = computeBaseline(input, factors);
  const scaleMax = estimate.total?.high ?? 0;

  // Trend: current baseline first, then each weekly check-in snapshot.
  const checkIns = await prisma.checkIn.findMany({
    where: { userId: session.user.id },
    orderBy: { weekOf: "asc" },
  });
  const trendPoints: TrendPoint[] = [];
  if (estimate.total) {
    trendPoints.push({
      label: "Baseline",
      low: estimate.total.low,
      high: estimate.total.high,
    });
  }
  for (const ci of checkIns) {
    const snap = ci.recalculatedEstimate as {
      total?: { low: number; high: number } | null;
    } | null;
    if (snap?.total) {
      trendPoints.push({
        label: ci.weekOf.slice(5), // MM-DD
        low: snap.total.low,
        high: snap.total.high,
      });
    }
  }

  return (
    <div className="space-y-6 py-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Your baseline estimate
        </h1>
        <p className="text-muted-foreground">
          Shown as a range, per category, each with its source. This is an
          estimate from typical figures for your region — not a measurement.
        </p>
      </div>

      {/* Total */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            Estimated annual total
            {!estimate.allVerified && (
              <Badge variant="warning">unverified data</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {estimate.total ? (
            <EmissionValue
              low={estimate.total.low}
              high={estimate.total.high}
              unit="kgCO2e/year"
              verified={estimate.allVerified}
              source={
                estimate.allVerified
                  ? "Sum of per-category factors below."
                  : "Sum of per-category factors below — includes placeholder, unverified figures."
              }
              scaleMax={scaleMax}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              No factors are available for your region yet, so we can&apos;t total
              anything. Seed and verify factor data first.
            </p>
          )}
          {estimate.incomplete && estimate.total && (
            <p className="mt-2 text-xs text-warning">
              Partial total — at least one category has no factor data and is
              excluded.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Per-category breakdown */}
      <div className="space-y-3">
        {estimate.categories.map((c) => (
          <Card key={c.category}>
            <CardContent className="py-4">
              {c.available ? (
                <EmissionValue
                  label={CATEGORY_LABELS[c.category] ?? c.category}
                  low={c.low!}
                  high={c.high!}
                  unit={c.unit!}
                  source={c.source!}
                  verified={c.verified}
                  scaleMax={scaleMax}
                />
              ) : (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {CATEGORY_LABELS[c.category] ?? c.category}
                    </span>
                    <Badge variant="outline">no data</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{c.note}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Trend over time — only meaningful once a check-in exists. */}
      {trendPoints.length > 1 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Your estimate over time</CardTitle>
          </CardHeader>
          <CardContent>
            <TrendChart points={trendPoints} />
          </CardContent>
        </Card>
      )}

      {/* Mandatory honesty disclosure */}
      <Card className="border-warning/40 bg-warning/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">What this does NOT measure</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <ul className="list-disc space-y-1 pl-5">
            <li>Embodied carbon of goods and services you buy</li>
            <li>Full upstream supply-chain emissions</li>
            <li>Air travel, unless you add it later</li>
            <li>Waste, water, and many smaller categories</li>
          </ul>
          <p>
            The figures above currently come from{" "}
            <strong>unverified placeholder factors</strong>. They illustrate the
            flow; they are not accurate. Treat the ranges as rough and the
            ranking as more meaningful than the absolute numbers.
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3 border-t pt-4">
        <Button asChild>
          <Link href="/recommendations">See recommendations</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/check-in">Weekly check-in</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/pods">My pods</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/onboarding/survey">Edit my answers</Link>
        </Button>
      </div>
    </div>
  );
}

function Prompt({
  title,
  body,
  href,
  cta,
}: {
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="py-10">
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{body}</p>
          <Button asChild>
            <Link href={href}>{cta}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
