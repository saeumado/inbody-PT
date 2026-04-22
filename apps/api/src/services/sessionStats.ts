import type { WorkoutSession as PrismaSession } from "@prisma/client";
import type { VolumePoint } from "@fitcore/types";

export function computeStreak(sessions: PrismaSession[]) {
  const sorted = [...sessions].sort((a, b) => a.sessionDate.getTime() - b.sessionDate.getTime());
  let best = 0;
  let current = 0;
  let prev: string | null = null;

  for (const session of sorted) {
    const day = session.sessionDate.toISOString().slice(0, 10);
    if (prev === day) {
      continue;
    }

    if (!prev) {
      current = 1;
    } else {
      const gap = Math.round((new Date(day).getTime() - new Date(prev).getTime()) / (1000 * 60 * 60 * 24));
      current = gap === 1 ? current + 1 : 1;
    }

    best = Math.max(best, current);
    prev = day;
  }

  return { current, best };
}

export function buildActivityDates(sessions: PrismaSession[]) {
  return [...new Set(sessions.map((session) => session.sessionDate.toISOString().slice(0, 10)))];
}

export function computeMonthlyVolumeKg(sessions: PrismaSession[]) {
  const now = new Date();
  return sessions
    .filter(
      (session) =>
        session.sessionDate.getUTCFullYear() === now.getUTCFullYear() &&
        session.sessionDate.getUTCMonth() === now.getUTCMonth()
    )
    .reduce((sum, session) => sum + (session.totalVolume ?? 0), 0);
}

export function buildWeeklyVolumeSeries(sessions: PrismaSession[]): VolumePoint[] {
  const buckets = new Map<string, number>();

  for (const session of sessions) {
    const weekStart = getWeekStart(session.sessionDate).toISOString().slice(0, 10);
    buckets.set(weekStart, (buckets.get(weekStart) ?? 0) + (session.totalVolume ?? 0));
  }

  return [...buckets.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .slice(-6)
    .map(([label, volumeKg]) => ({ label, volumeKg: Math.round(volumeKg) }));
}

export function buildMonthlyVolumeSeries(sessions: PrismaSession[]): VolumePoint[] {
  const buckets = new Map<string, number>();

  for (const session of sessions) {
    const label = `${session.sessionDate.getUTCFullYear()}-${String(session.sessionDate.getUTCMonth() + 1).padStart(2, "0")}`;
    buckets.set(label, (buckets.get(label) ?? 0) + (session.totalVolume ?? 0));
  }

  return [...buckets.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .slice(-6)
    .map(([label, volumeKg]) => ({ label, volumeKg: Math.round(volumeKg) }));
}

function getWeekStart(date: Date) {
  const copy = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = copy.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setUTCDate(copy.getUTCDate() + diff);
  return copy;
}
