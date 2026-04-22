import { Router } from "express";
import { db } from "../db/client.js";

const router = Router();

router.get("/week", async (req, res) => {
  const plan = await db.aiPlan.findFirst({
    where: { userId: req.user.id, isActive: true },
    orderBy: { createdAt: "desc" }
  });

  res.json({ program: (plan?.programJson as unknown) ?? null });
});

export default router;
