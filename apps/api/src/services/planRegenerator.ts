import { db } from "../db/client.js";
import { generatePlan } from "./ai/generatePlan.js";
import { buildScanDelta } from "./scanParser.js";
import { mapDbScanToShared } from "../utils/scanMappers.js";

export async function regeneratePlanForScan(userId: string, scanId: string) {
  const scan = await db.inBodyScan.findUniqueOrThrow({ where: { id: scanId } });
  if (scan.userId !== userId) {
    throw new Error("Forbidden");
  }

  const previous = await db.inBodyScan.findFirst({
    where: {
      userId,
      id: { not: scanId },
      scanDate: { lt: scan.scanDate }
    },
    orderBy: { scanDate: "desc" }
  });

  const sharedScan = mapDbScanToShared(scan);
  const delta = previous ? buildScanDelta(sharedScan, mapDbScanToShared(previous)) : null;
  const plan = await generatePlan(sharedScan, delta);

  await db.aiPlan.updateMany({
    where: { userId, isActive: true },
    data: { isActive: false }
  });

  return db.aiPlan.upsert({
    where: { scanId },
    update: {
      analysisJson: plan.analysis,
      nutritionJson: plan.nutrition,
      programJson: plan.program,
      isActive: true
    },
    create: {
      userId,
      scanId,
      analysisJson: plan.analysis,
      nutritionJson: plan.nutrition,
      programJson: plan.program,
      isActive: true
    }
  });
}
