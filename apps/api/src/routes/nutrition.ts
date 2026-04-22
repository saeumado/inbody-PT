import { Router } from "express";
import { db } from "../db/client.js";

const router = Router();

router.get("/", async (req, res) => {
  const plan = await db.aiPlan.findFirst({
    where: { userId: req.user.id, isActive: true },
    orderBy: { createdAt: "desc" }
  });

  res.json({ nutrition: (plan?.nutritionJson as unknown) ?? null });
});

router.patch("/swap", async (req, res) => {
  const payload = req.body as { mealSlot: string; replacedFood: string; chosenFood: string };
  const preference = await db.foodPreference.create({
    data: {
      userId: req.user.id,
      mealSlot: payload.mealSlot,
      replacedFood: payload.replacedFood,
      chosenFood: payload.chosenFood
    }
  });

  res.json({ preference });
});

export default router;
