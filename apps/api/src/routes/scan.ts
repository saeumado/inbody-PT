import fs from "node:fs/promises";
import { Router } from "express";
import { z } from "zod";
import type { ScanHistoryResponse, ScanUploadResponse, StoredAiPlan } from "@fitcore/types";
import { db } from "../db/client.js";
import { upload } from "../middleware/upload.js";
import { extractScanFromImage } from "../services/ai/extractScan.js";
import { buildScanDelta } from "../services/scanParser.js";
import { generatePlan } from "../services/ai/generatePlan.js";
import { mapDbScanToShared, mapSharedScanToDbCreate } from "../utils/scanMappers.js";
import { regeneratePlanForScan } from "../services/planRegenerator.js";

const correctionSchema = z.object({
  corrections: z.record(z.union([z.string(), z.number(), z.boolean()]))
});

const router = Router();

router.post("/upload", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Image file is required" });
  }

  const extracted = await extractScanFromImage(req.file.path);
  const previousScan = await db.inBodyScan.findFirst({
    where: { userId: req.user.id },
    orderBy: { scanDate: "desc" }
  });

  const savedScan = await db.inBodyScan.create({
    data: {
      userId: req.user.id,
      ...mapSharedScanToDbCreate({ ...extracted, rawData: extracted })
    }
  });

  const current = mapDbScanToShared(savedScan);
  const previous = previousScan ? mapDbScanToShared(previousScan) : null;
  const delta = previous ? buildScanDelta(current, previous) : null;
  const planData = await generatePlan(current, delta);

  await db.aiPlan.updateMany({
    where: { userId: req.user.id, isActive: true },
    data: { isActive: false }
  });

  const savedPlan = await db.aiPlan.create({
    data: {
      userId: req.user.id,
      scanId: savedScan.id,
      analysisJson: planData.analysis,
      nutritionJson: planData.nutrition,
      programJson: planData.program,
      isActive: true
    }
  });

  const payload: ScanUploadResponse = {
    scan: current,
    plan: {
      id: savedPlan.id,
      scanId: savedPlan.scanId,
      isActive: savedPlan.isActive,
      createdAt: savedPlan.createdAt.toISOString(),
      analysisJson: planData.analysis,
      nutritionJson: planData.nutrition,
      programJson: planData.program
    } as StoredAiPlan,
    planData,
    delta
  };

  res.status(201).json(payload);
  void fs.unlink(req.file.path).catch(() => undefined);
});

router.patch("/:id/correct", async (req, res) => {
  const payload = correctionSchema.parse(req.body);
  const scan = await db.inBodyScan.findUniqueOrThrow({ where: { id: req.params.id } });

  if (scan.userId !== req.user.id) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const updated = await db.inBodyScan.update({
    where: { id: req.params.id },
    data: {
      ...payload.corrections,
      manuallyEdited: true,
      editedFields: payload.corrections
    }
  });

  const plan = await regeneratePlanForScan(req.user.id, updated.id);
  res.json({
    scan: mapDbScanToShared(updated),
    regeneratedPlanId: plan.id
  });
});

router.get("/history", async (req, res) => {
  const scans = await db.inBodyScan.findMany({
    where: { userId: req.user.id },
    orderBy: { scanDate: "desc" },
    take: 30
  });

  const payload: ScanHistoryResponse = {
    scans: scans.map(mapDbScanToShared)
  };

  res.json(payload);
});

export default router;
