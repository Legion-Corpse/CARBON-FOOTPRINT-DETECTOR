import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { weekOf } from "@/lib/week";
import { computeBaseline } from "@/lib/estimate";
import type { ProfileInput } from "@/lib/estimate/types";
import type { FactorRow } from "@/lib/factors/types";

// 2-minute weekly check-in: apply any reported changes, mark newly adopted
// actions, recompute the estimate, and snapshot it for the trend chart.
export async function POST(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const profile = await prisma.baselineProfile.findUnique({ where: { userId } });
  if (!profile) {
    return NextResponse.json({ error: "no baseline profile" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const changes = (body?.changes ?? {}) as {
    primaryTransportMode?: string;
    dietPattern?: string;
    householdSize?: number;
  };
  const adoptedActionIds: string[] = Array.isArray(body?.adoptedActionIds)
    ? body.adoptedActionIds.map(String)
    : [];

  // Apply reported changes to the profile (only the fields a check-in can touch).
  const updated = {
    primaryTransportMode:
      typeof changes.primaryTransportMode === "string" && changes.primaryTransportMode
        ? changes.primaryTransportMode
        : profile.primaryTransportMode,
    dietPattern:
      typeof changes.dietPattern === "string" && changes.dietPattern
        ? changes.dietPattern
        : profile.dietPattern,
    householdSize:
      Number.isFinite(changes.householdSize) && (changes.householdSize ?? 0) >= 1
        ? Math.min(20, Math.floor(changes.householdSize as number))
        : profile.householdSize,
  };

  await prisma.baselineProfile.update({
    where: { userId },
    data: updated,
  });

  // Mark adopted actions for this week.
  const thisWeek = weekOf();
  for (const actionCardId of adoptedActionIds) {
    await prisma.userAction.upsert({
      where: { userId_actionCardId: { userId, actionCardId } },
      create: { userId, actionCardId, status: "adopted", weekAdopted: thisWeek },
      update: { status: "adopted", weekAdopted: thisWeek },
    });
  }

  // Recompute the estimate from the updated profile.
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
    householdSize: updated.householdSize,
    primaryTransportMode: updated.primaryTransportMode,
    hasVehicleAccess: profile.hasVehicleAccess,
    dietPattern: updated.dietPattern,
    budgetTier: profile.budgetTier,
  };
  const estimate = computeBaseline(input, factors);

  // One snapshot per week — re-submitting overwrites.
  await prisma.checkIn.deleteMany({ where: { userId, weekOf: thisWeek } });
  await prisma.checkIn.create({
    data: {
      userId,
      weekOf: thisWeek,
      changesReported: changes,
      recalculatedEstimate: estimate as object,
    },
  });

  return NextResponse.json({ ok: true, weekOf: thisWeek, total: estimate.total });
}
