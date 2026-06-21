import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PodAggregateStats } from "@/components/pods/PodAggregateStats";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const CATEGORIES = [
  { key: "electricity", label: "Home electricity" },
  { key: "transport", label: "Everyday transport" },
  { key: "diet", label: "Diet" },
];

export default async function PodPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const pod = await prisma.pod.findUnique({
    where: { inviteCode: code.toUpperCase() },
    include: { memberships: { select: { userId: true } } },
  });

  if (!pod) notFound();

  // Auth check: must be a member to view the pod.
  const isMember = pod.memberships.some((m) => m.userId === session.user!.id);
  if (!isMember) {
    return (
      <div className="py-10">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>Not a member</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              You&apos;re not in this pod. Ask for the invite code and join from{" "}
              <Link href="/pods" className="underline">
                your pods page
              </Link>
              .
            </p>
            <Button asChild>
              <Link href="/pods">My pods</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const memberIds = pod.memberships.map((m) => m.userId);
  const memberCount = memberIds.length;

  // For each category: count how many members have ≥1 adopted action in that category.
  // We join UserAction → ActionCard to get the category.
  const adoptedActions = await prisma.userAction.findMany({
    where: {
      userId: { in: memberIds },
      status: "adopted",
    },
    include: {
      actionCard: { select: { category: true } },
    },
  });

  // Build { userId → Set<category> } then count unique users per category.
  const userCategories = new Map<string, Set<string>>();
  for (const ua of adoptedActions) {
    if (!userCategories.has(ua.userId)) {
      userCategories.set(ua.userId, new Set());
    }
    userCategories.get(ua.userId)!.add(ua.actionCard.category);
  }

  const stats = CATEGORIES.map(({ key, label }) => {
    let adoptedCount = 0;
    for (const cats of userCategories.values()) {
      if (cats.has(key)) adoptedCount++;
    }
    return { category: key, label, adoptedCount, totalMembers: memberCount };
  });

  return (
    <div className="space-y-6 py-6">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Pod
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">{pod.name}</h1>
        <p className="font-mono text-sm text-muted-foreground">
          Invite code: <strong>{pod.inviteCode}</strong>
        </p>
      </div>

      <PodAggregateStats stats={stats} memberCount={memberCount} />

      <div className="flex flex-wrap gap-3 border-t pt-4">
        <Button asChild variant="outline">
          <Link href="/pods">All my pods</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/recommendations">Recommendations</Link>
        </Button>
      </div>
    </div>
  );
}
