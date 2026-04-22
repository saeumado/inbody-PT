import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import type { VolumePoint } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";
import { useWorkoutLog } from "../../hooks/useWorkoutLog";
import { KpiTile } from "../../components/ui/KpiTile";

export default function SessionLogScreen() {
  const { data, isLoading } = useWorkoutLog();
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const heatmapDays = useMemo(() => buildHeatmapDays(data?.stats.activityDates ?? []), [data?.stats.activityDates]);

  if (isLoading && !data) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Workout Log</Text>
        <Text style={{ color: colors.muted, marginTop: spacing.md }}>Loading workout history...</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Workout Log</Text>
        <Pressable onPress={() => router.push("/session/entry?manual=1")}>
          <Text style={{ color: colors.accent, fontWeight: "700" }}>+ Past Session</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <KpiTile label="Sessions" value={String(data?.stats.totalSessions ?? 0)} />
        <KpiTile label="Monthly Volume" value={`${Math.round(data?.stats.monthlyVolumeKg ?? 0)} kg`} />
      </View>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <KpiTile label="Avg Duration" value={`${data?.stats.avgDurationMin ?? 0} min`} />
        <KpiTile label="Current Streak" value={`${data?.stats.currentStreak ?? 0} days`} />
      </View>

      <View style={{ backgroundColor: colors.cardAlt, borderRadius: 18, padding: spacing.md, gap: 8 }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Activity Heatmap</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {heatmapDays.map((day) => (
            <View
              key={day.date}
              style={{
                width: 18,
                height: 18,
                borderRadius: 4,
                backgroundColor: day.active ? colors.accent : colors.card,
                borderWidth: 1,
                borderColor: colors.border
              }}
            />
          ))}
        </View>
      </View>

      <VolumeChart title="Weekly Volume" points={data?.stats.weeklyVolume ?? []} />
      <VolumeChart title="Monthly Volume" points={data?.stats.monthlyVolume ?? []} />

      <View style={{ gap: spacing.md }}>
        {(data?.sessions ?? []).map((session) => {
          const expanded = expandedSessionId === session.id;
          return (
            <Pressable
              key={session.id}
              onPress={() => setExpandedSessionId(expanded ? null : session.id)}
              style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 8 }}
            >
              <Text style={{ color: colors.text, fontWeight: "700" }}>{session.sessionName}</Text>
              <Text style={{ color: colors.muted }}>
                {new Date(session.sessionDate).toLocaleDateString()} | {session.sets.length} sets |{" "}
                {Math.round(session.totalVolume ?? 0)} kg
              </Text>
              {session.notes ? <Text style={{ color: colors.muted }}>{session.notes}</Text> : null}

              {expanded ? (
                <View style={{ gap: 6 }}>
                  {session.sets.map((set) => (
                    <Text key={`${session.id}-${set.exerciseName}-${set.setNumber}`} style={{ color: colors.muted }}>
                      {set.exerciseName} | Set {set.setNumber} | {set.repsCompleted} reps | {set.weightKg ?? 0} kg
                      {set.isPR ? " | PR" : ""}
                    </Text>
                  ))}
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {!data?.sessions.length ? (
        <Text style={{ color: colors.muted }}>No sessions logged yet. Save a workout to populate this screen.</Text>
      ) : null}
    </ScrollView>
  );
}

function VolumeChart({ title, points }: { title: string; points: VolumePoint[] }) {
  const max = Math.max(...points.map((point) => point.volumeKg), 1);

  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 10 }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>{title}</Text>
      {points.length ? (
        points.map((point) => (
          <View key={`${title}-${point.label}`} style={{ gap: 4 }}>
            <Text style={{ color: colors.muted }}>
              {point.label} | {Math.round(point.volumeKg)} kg
            </Text>
            <View style={{ backgroundColor: colors.cardAlt, borderRadius: 999, height: 10, overflow: "hidden" }}>
              <View
                style={{
                  width: `${Math.max((point.volumeKg / max) * 100, 4)}%`,
                  backgroundColor: colors.accent,
                  height: "100%"
                }}
              />
            </View>
          </View>
        ))
      ) : (
        <Text style={{ color: colors.muted }}>Not enough history yet.</Text>
      )}
    </View>
  );
}

function buildHeatmapDays(activityDates: string[]) {
  const active = new Set(activityDates);
  const days: Array<{ date: string; active: boolean }> = [];

  for (let offset = 27; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = date.toISOString().slice(0, 10);
    days.push({ date: key, active: active.has(key) });
  }

  return days;
}
