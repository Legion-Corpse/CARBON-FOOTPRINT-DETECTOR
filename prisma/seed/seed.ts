// Admin seed script (idempotent).
//
// Loads STRUCTURE only: every emission factor is inserted with verified=false
// and a flagged source. Nothing here is a production-ready number. The script
// prints a loud warning so no one mistakes a seeded DB for a verified one.
//
// Run: npm run db:seed

import { PrismaClient } from "@prisma/client";
import { indiaFactors } from "./factors.india.js";
import { quizItems } from "./quiz.items.js";
import { actionCards, systemicLevers } from "./actions.js";

const prisma = new PrismaClient();

async function seedFactors() {
  for (const f of indiaFactors) {
    await prisma.emissionFactor.upsert({
      where: {
        category_subcategory_region: {
          category: f.category,
          subcategory: f.subcategory,
          region: f.region,
        },
      },
      update: {
        kgCO2ePerUnit: f.kgCO2ePerUnit,
        unit: f.unit,
        confidenceLow: f.confidenceLow,
        confidenceHigh: f.confidenceHigh,
        source: f.source,
        verified: f.verified,
      },
      create: f,
    });
  }
  return indiaFactors.length;
}

async function seedQuizItems() {
  // Quiz items have no natural unique key; reset-and-insert keeps it idempotent.
  await prisma.misperceptionQuizItem.deleteMany();
  await prisma.misperceptionQuizItem.createMany({ data: quizItems });
  return quizItems.length;
}

async function seedLeversAndActions() {
  // Levers first — action cards reference them.
  for (const lever of systemicLevers) {
    await prisma.systemicLever.upsert({
      where: { id: lever.id },
      update: lever,
      create: lever,
    });
  }
  for (const card of actionCards) {
    await prisma.actionCard.upsert({
      where: { id: card.id },
      update: card,
      create: card,
    });
  }
  return { levers: systemicLevers.length, cards: actionCards.length };
}

async function main() {
  const factorCount = await seedFactors();
  const quizCount = await seedQuizItems();
  const { levers, cards } = await seedLeversAndActions();

  const unverified = await prisma.emissionFactor.count({
    where: { verified: false },
  });

  console.log(
    `\nSeeded ${factorCount} emission factors, ${quizCount} quiz items, ` +
      `${cards} action cards, ${levers} systemic levers.`,
  );
  console.log(
    "\n========================================================================\n" +
      "  ⚠️  DATASET IS UNVERIFIED.\n" +
      `  ${unverified} of ${factorCount} emission factors are placeholders (verified=false).\n` +
      "  Do NOT expose this to real users until factors are populated and\n" +
      "  verified against cited sources. The UI flags unverified numbers, but\n" +
      "  the underlying values here are NOT accurate.\n" +
      "========================================================================\n"
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
