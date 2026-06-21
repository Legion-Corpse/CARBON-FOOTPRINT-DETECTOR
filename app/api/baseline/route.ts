import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const HOUSING = new Set(["rent", "own", "other"]);
const BUDGET = new Set(["low", "medium", "high"]);

// Saves the baseline survey → BaselineProfile (1:1 with the signed-in user).
export async function POST(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  const {
    housingType,
    householdSize,
    primaryTransportMode,
    hasVehicleAccess,
    dietPattern,
    budgetTier,
  } = body;

  if (
    !HOUSING.has(housingType) ||
    !BUDGET.has(budgetTier) ||
    typeof primaryTransportMode !== "string" ||
    typeof dietPattern !== "string" ||
    !Number.isFinite(householdSize) ||
    householdSize < 1
  ) {
    return NextResponse.json({ error: "invalid fields" }, { status: 400 });
  }

  // Region comes from the user record, not user input — keeps factor lookups
  // consistent with the account's region.
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { region: true },
  });
  const region = user?.region ?? "IN";

  const data = {
    housingType,
    householdSize: Math.min(20, Math.floor(householdSize)),
    region,
    primaryTransportMode,
    hasVehicleAccess: Boolean(hasVehicleAccess),
    dietPattern,
    budgetTier,
  };

  await prisma.baselineProfile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });

  return NextResponse.json({ ok: true });
}
