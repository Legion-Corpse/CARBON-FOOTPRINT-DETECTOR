import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CheckInForm } from "@/components/checkin/CheckInForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function CheckInPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return (
      <div className="py-10">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>Sign in to check in</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Weekly check-ins update your own estimate. Sign in to continue.
            </p>
            <Button asChild>
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const profile = await prisma.baselineProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) {
    return (
      <div className="py-10">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>Finish the baseline survey first</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              We need a baseline before there&apos;s anything to check in against.
            </p>
            <Button asChild>
              <Link href="/onboarding/survey">Take the survey</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Offer actions the user is "considering" for adoption this week.
  const considering = await prisma.userAction.findMany({
    where: { userId: session.user.id, status: "considering" },
    include: { actionCard: { select: { id: true, title: true } } },
  });
  const consideringActions = considering.map((a) => ({
    id: a.actionCard.id,
    title: a.actionCard.title,
  }));

  return (
    <div className="space-y-6 py-6">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Weekly check-in · ~2 minutes
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Quick check-in
        </h1>
        <p className="text-muted-foreground">
          No tracking — just tell us if anything changed. We&apos;ll recalculate
          your estimate (still as a range) and add a point to your trend.
        </p>
      </div>

      <CheckInForm consideringActions={consideringActions} />

      <div className="border-t pt-4">
        <Button asChild variant="ghost">
          <Link href="/recommendations">Back to recommendations</Link>
        </Button>
      </div>
    </div>
  );
}
