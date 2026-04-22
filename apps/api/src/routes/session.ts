import { Router } from "express";
import { z } from "zod";
import type { SessionLogResponse } from "@fitcore/types";
import { db } from "../db/client.js";
import {
  buildActivityDates,
  buildMonthlyVolumeSeries,
  buildWeeklyVolumeSeries,
  computeMonthlyVolumeKg,
  computeStreak
} from "../services/sessionStats.js";

const setSchema = z.object({
  setNumber: z.number().int(),
  repsCompleted: z.number().int(),
  repsTarget: z.number().int().optional(),
  weightKg: z.number().optional()
});

const sessionSchema = z.object({
  sessionName: z.string(),
  sessionDate: z.string(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  durationMin: z.number().int().optional(),
  notes: z.string().optional(),
  isManual: z.boolean().optional(),
  exercises: z.array(z.object({
    name: z.string(),
    sets: z.array(setSchema)
  }))
});

const router = Router();

router.post("/", async (req, res) => {
  const payload = sessionSchema.parse(req.body);
  let totalVolume = 0;
  const previousBestByExercise = await getPreviousBestByExercise(req.user.id);

  const createdSets = payload.exercises.flatMap((exercise) =>
    exercise.sets.map((set) => {
      totalVolume += (set.weightKg ?? 0) * set.repsCompleted;
      const previousBest = previousBestByExercise.get(exercise.name.toLowerCase());
      const isPR =
        (set.weightKg ?? 0) > (previousBest?.maxWeightKg ?? 0) ||
        set.repsCompleted > (previousBest?.maxReps ?? 0);
      return {
        exerciseName: exercise.name,
        setNumber: set.setNumber,
        repsCompleted: set.repsCompleted,
        repsTarget: set.repsTarget,
        weightKg: set.weightKg,
        isPR
      };
    })
  );

  const session = await db.workoutSession.create({
    data: {
      userId: req.user.id,
      sessionName: payload.sessionName,
      sessionDate: new Date(payload.sessionDate),
      startTime: payload.startTime ? new Date(payload.startTime) : null,
      endTime: payload.endTime ? new Date(payload.endTime) : null,
      durationMin: payload.durationMin,
      totalVolume,
      notes: payload.notes,
      isManual: payload.isManual ?? false,
      sets: { create: createdSets }
    },
    include: { sets: true }
  });

  res.status(201).json(session);
});

router.get("/log", async (req, res) => {
  const limit = Number(req.query.limit ?? 20);
  const offset = Number(req.query.offset ?? 0);

  const sessions = await db.workoutSession.findMany({
    where: { userId: req.user.id },
    orderBy: { sessionDate: "desc" },
    take: limit,
    skip: offset,
    include: { sets: true }
  });

  const allSessions = await db.workoutSession.findMany({
    where: { userId: req.user.id },
    orderBy: { sessionDate: "desc" }
  });
  const totalVolume = allSessions.reduce((sum: number, session) => sum + (session.totalVolume ?? 0), 0);
  const avgDurationMin = allSessions.length
    ? Math.round(allSessions.reduce((sum: number, session) => sum + (session.durationMin ?? 0), 0) / allSessions.length)
    : 0;
  const streak = computeStreak(allSessions);
  const monthlyVolumeKg = Math.round(computeMonthlyVolumeKg(allSessions));

  const payload: SessionLogResponse = {
    sessions: sessions.map((session) => ({
      id: session.id,
      sessionName: session.sessionName,
      sessionDate: session.sessionDate.toISOString(),
      startTime: session.startTime?.toISOString(),
      endTime: session.endTime?.toISOString(),
      durationMin: session.durationMin ?? undefined,
      totalVolume: session.totalVolume ?? undefined,
      notes: session.notes ?? undefined,
      isManual: session.isManual,
      sets: session.sets.map((set) => ({
        exerciseName: set.exerciseName,
        setNumber: set.setNumber,
        repsCompleted: set.repsCompleted,
        repsTarget: set.repsTarget ?? undefined,
        weightKg: set.weightKg ?? undefined,
        isPR: set.isPR
      }))
    })),
    stats: {
      totalSessions: allSessions.length,
      totalVolumeAllTime: totalVolume,
      avgDurationMin,
      currentStreak: streak.current,
      bestStreak: streak.best,
      monthlyVolumeKg,
      activityDates: buildActivityDates(allSessions),
      weeklyVolume: buildWeeklyVolumeSeries(allSessions),
      monthlyVolume: buildMonthlyVolumeSeries(allSessions)
    }
  };

  res.json(payload);
});

export default router;

async function getPreviousBestByExercise(userId: string) {
  const previousSets = await db.sessionSet.findMany({
    where: {
      session: {
        userId
      }
    },
    select: {
      exerciseName: true,
      repsCompleted: true,
      weightKg: true
    }
  });

  const bestByExercise = new Map<string, { maxReps: number; maxWeightKg: number }>();

  for (const set of previousSets) {
    const key = set.exerciseName.toLowerCase();
    const current = bestByExercise.get(key) ?? { maxReps: 0, maxWeightKg: 0 };
    bestByExercise.set(key, {
      maxReps: Math.max(current.maxReps, set.repsCompleted),
      maxWeightKg: Math.max(current.maxWeightKg, set.weightKg ?? 0)
    });
  }

  return bestByExercise;
}
