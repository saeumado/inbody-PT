import { Router } from "express";
import { z } from "zod";
import type { NotificationRegistrationResponse } from "@fitcore/types";
import { db } from "../db/client.js";

const router = Router();

const registrationSchema = z.object({
  pushToken: z.string().min(1)
});

router.post("/register", async (req, res) => {
  const payload = registrationSchema.parse(req.body);

  await db.user.update({
    where: { id: req.user.id },
    data: { pushToken: payload.pushToken }
  });

  const response: NotificationRegistrationResponse = {
    ok: true,
    pushToken: payload.pushToken
  };

  res.json(response);
});

export default router;
