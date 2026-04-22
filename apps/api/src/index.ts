import express from "express";
import cors from "cors";
import { env } from "./env.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import healthRouter from "./routes/health.js";
import planRouter from "./routes/plan.js";
import nutritionRouter from "./routes/nutrition.js";
import notificationsRouter from "./routes/notifications.js";
import programRouter from "./routes/program.js";
import scanRouter from "./routes/scan.js";
import sessionRouter from "./routes/session.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.use("/health", healthRouter);
app.use("/plan", requireAuth, planRouter);
app.use("/nutrition", requireAuth, nutritionRouter);
app.use("/notifications", requireAuth, notificationsRouter);
app.use("/program", requireAuth, programRouter);
app.use("/scan", requireAuth, scanRouter);
app.use("/session", requireAuth, sessionRouter);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`FitCore API listening on http://localhost:${env.PORT}`);
});
