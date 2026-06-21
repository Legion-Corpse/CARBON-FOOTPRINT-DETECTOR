import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CreatePodForm } from "@/components/pods/CreatePodForm";
import { JoinPodForm } from "@/components/pods/JoinPodForm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function PodsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");
  const userId = session.user.id;

  const memberships = await prisma.podMembership.findMany({
    where: { userId },
    include: {
      pod: {
        include: { _count: { select: { memberships: true } } },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  return (
    <div className="space-y-8 py-6">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Group accountability
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Pods</h1>
        <p className="text-muted-foreground">
          A pod is a small group — household, friends, colleagues — that can see
          each other&apos;s aggregate progress. No individual data or rankings;
          just shared momentum.
        </p>
      </div>

      {/* User's current pods */}
      {memberships.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Your pods
          </h2>
          {memberships.map(({ pod }) => (
            <Card key={pod.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div className="space-y-0.5">
                  <p className="font-medium">{pod.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {pod.inviteCode}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">
                    {pod._count.memberships}{" "}
                    {pod._count.memberships === 1 ? "member" : "members"}
                  </Badge>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/pods/${pod.inviteCode}`}>View</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      )}

      {/* Create + join side-by-side on larger viewports */}
      <div className="grid gap-4 sm:grid-cols-2">
        <CreatePodForm />
        <JoinPodForm />
      </div>

      <div className="border-t pt-4">
        <Button asChild variant="ghost">
          <Link href="/results">← Back to results</Link>
        </Button>
      </div>
    </div>
  );
}
