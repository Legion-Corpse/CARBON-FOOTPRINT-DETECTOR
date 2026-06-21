import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rankActions } from "@/lib/recommend";
import type { ActionCardInput } from "@/lib/recommend/types";
import type { ProfileInput } from "@/lib/estimate/types";
import { ActionList, type ActionItem, type SystemicLeverSummary } from "@/components/recommend/ActionList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function RecommendationsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return (
      <Prompt
        title="Sign in to see recommendations"
        body="Recommendations are tailored to your profile. Sign in to continue."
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
        title="Finish the baseline survey first"
        body="We filter recommendations by your situation, so we need your survey answers."
        href="/onboarding/survey"
        cta="Take the survey"
      />
    );
  }

  const [cards, userActions, leverRows] = await Promise.all([
    prisma.actionCard.findMany(),
    prisma.userAction.findMany({ where: { userId: session.user.id } }),
    prisma.systemicLever.findMany(),
  ]);

  const levers: Record<string, SystemicLeverSummary> = Object.fromEntries(
    leverRows.map((l) => [
      l.id,
      { id: l.id, title: l.title, description: l.description, actionUrl: l.actionUrl },
    ]),
  );

  const cardInputs: ActionCardInput[] = cards.map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    feasibilityTags: c.feasibilityTags,
    estimatedImpactKgCO2e: c.estimatedImpactKgCO2e,
    impactConfidenceLow: c.impactConfidenceLow,
    impactConfidenceHigh: c.impactConfidenceHigh,
    effortLevel: c.effortLevel,
    source: c.source,
    verified: c.verified,
    systemicLeverId: c.systemicLeverId,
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

  const ranked = rankActions(cardInputs, input);
  const statusById = new Map(userActions.map((a) => [a.actionCardId, a.status]));

  const items: ActionItem[] = ranked.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    impactConfidenceLow: r.impactConfidenceLow,
    impactConfidenceHigh: r.impactConfidenceHigh,
    effortLevel: r.effortLevel,
    source: r.source,
    verified: r.verified,
    status: statusById.get(r.id) ?? null,
    systemicLeverId: r.systemicLeverId,
  }));

  const scaleMax = items.reduce((m, i) => Math.max(m, i.impactConfidenceHigh), 0);

  return (
    <div className="space-y-6 py-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Recommendations for your situation
        </h1>
        <p className="text-muted-foreground">
          These are filtered to what&apos;s actually feasible for you, then ordered
          by <strong>impact per unit of effort</strong> — not raw impact. Anything
          that doesn&apos;t fit your housing, transport, or budget is hidden, not
          buried.
        </p>
        <p className="text-xs text-warning">
          Impact figures are unverified placeholders. Trust the ordering more than
          the absolute numbers.
        </p>
      </div>

      {cards.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            No action cards loaded. Run{" "}
            <code className="rounded bg-muted px-1">npm run db:seed</code>.
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            No feasible actions matched your profile. As the dataset grows this will
            fill in.
          </CardContent>
        </Card>
      ) : (
        <ActionList items={items} scaleMax={scaleMax} levers={levers} />
      )}

      <div className="flex flex-wrap gap-3 border-t pt-4">
        <Button asChild variant="outline">
          <Link href="/check-in">Do a weekly check-in →</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/levers">Systemic levers</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/results">Back to results</Link>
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
