import { Router } from "express";
import type { ActivePlanResponse, PersonalisedPlan, StoredAiPlan } from "@fitcore/types";
import { db } from "../db/client.js";
import { mapDbScanToShared } from "../utils/scanMappers.js";

const router = Router();

router.get("/active", async (req, res) => {
  const userId = req.user.id;
  const plan = await db.aiPlan.findFirst({
    where: { userId, isActive: true },
    orderBy: { createdAt: "desc" }
  });
  const latestScan = await db.inBodyScan.findFirst({
    where: { userId },
    orderBy: { scanDate: "desc" }
  });

  const planData = plan
    ? ({
        analysis: plan.analysisJson,
        nutrition: plan.nutritionJson,
        program: plan.programJson
      } as unknown as PersonalisedPlan)
    : null;

  const payload: ActivePlanResponse = {
    plan: plan
      ? ({
          id: plan.id,
          scanId: plan.scanId,
          isActive: plan.isActive,
          createdAt: plan.createdAt.toISOString(),
          analysisJson: plan.analysisJson,
          nutritionJson: plan.nutritionJson,
          programJson: plan.programJson
        } as unknown as StoredAiPlan)
      : null,
    planData,
    latestScan: latestScan ? mapDbScanToShared(latestScan) : null
  };

  res.json(payload);
});

export default router;
