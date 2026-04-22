import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { PriorityTag } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";
import { getExerciseSubstitutes, inferExerciseGroup, type ExerciseGroup } from "../../constants/exercisePool";
import { useActivePlan } from "../../hooks/useActivePlan";
import { usePlanStore } from "../../store/planStore";

interface ExercisePoolItem {
  name: string;
  sets: number;
  reps: string;
  formCue: string;
  primaryMuscles: string[];
  priorityTag: PriorityTag;
  priorityReason: string;
  group: ExerciseGroup;
  substitutes: string[];
}

const groups: ExerciseGroup[] = ["All", "Arms", "Legs", "Push", "Pull", "Core"];
const priorityColors: Record<PriorityTag, string> = {
  priority: colors.warning,
  build: colors.accent,
  maintain: colors.accentAlt
};

export default function PoolScreen() {
  const { isLoading } = useActivePlan();
  const activePlanData = usePlanStore((state) => state.activePlanData);
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<ExerciseGroup>("All");
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

  const poolItems = useMemo<ExercisePoolItem[]>(() => {
    if (!activePlanData?.program) {
      return [];
    }

    const deduped = new Map<string, ExercisePoolItem>();
    for (const day of activePlanData.program.weeklyStructure) {
      for (const exercise of day.exercises) {
        const key = exercise.name.toLowerCase();
        const group = inferExerciseGroup(exercise);
        const substitutes = getExerciseSubstitutes(exercise).filter(
          (candidate) => candidate.toLowerCase() !== exercise.name.toLowerCase()
        );

        const existing = deduped.get(key);
        if (!existing || rankPriority(exercise.priorityTag) < rankPriority(existing.priorityTag)) {
          deduped.set(key, {
            name: exercise.name,
            sets: exercise.sets,
            reps: exercise.reps,
            formCue: exercise.formCue,
            primaryMuscles: exercise.primaryMuscles,
            priorityTag: exercise.priorityTag,
            priorityReason: exercise.priorityReason,
            group,
            substitutes: substitutes.slice(0, 3)
          });
        }
      }
    }

    return [...deduped.values()].sort((left, right) => left.name.localeCompare(right.name));
  }, [activePlanData]);

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return poolItems.filter((item) => {
      const matchesGroup = selectedGroup === "All" || item.group === selectedGroup;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.primaryMuscles.some((muscle) => muscle.toLowerCase().includes(query));
      return matchesGroup && matchesSearch;
    });
  }, [poolItems, search, selectedGroup]);

  if (isLoading && !activePlanData) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Exercise Pool</Text>
        <Text style={{ color: colors.muted, marginTop: spacing.md }}>Loading exercise pool...</Text>
      </ScrollView>
    );
  }

  if (!activePlanData) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Exercise Pool</Text>
        <Text style={{ color: colors.muted, marginTop: spacing.md }}>
          No active plan yet. Upload a scan to generate your exercise pool.
        </Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
    >
      <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Exercise Pool</Text>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search exercises or muscles"
        placeholderTextColor={colors.muted}
        style={{
          backgroundColor: colors.card,
          color: colors.text,
          borderRadius: 14,
          paddingHorizontal: 14,
          paddingVertical: 14
        }}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {groups.map((group) => {
          const active = group === selectedGroup;
          return (
            <Pressable
              key={group}
              onPress={() => setSelectedGroup(group)}
              style={{
                backgroundColor: active ? colors.accent : colors.cardAlt,
                borderRadius: 999,
                paddingHorizontal: 14,
                paddingVertical: 10
              }}
            >
              <Text style={{ color: active ? "#081217" : colors.text, fontWeight: "700" }}>{group}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {visibleItems.length ? (
        visibleItems.map((item) => {
          const expanded = expandedExercise === item.name;
          return (
            <View key={item.name} style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 10 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.sm }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>{item.name}</Text>
                  <Text style={{ color: colors.muted, marginTop: 4 }}>
                    {item.group} | {item.sets} x {item.reps}
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: priorityColors[item.priorityTag],
                    borderRadius: 999,
                    paddingHorizontal: 10,
                    paddingVertical: 6
                  }}
                >
                  <Text style={{ color: "#081217", fontSize: 12, fontWeight: "700" }}>
                    {item.priorityTag.toUpperCase()}
                  </Text>
                </View>
              </View>

              <Text style={{ color: colors.muted }}>Primary muscles: {item.primaryMuscles.join(", ")}</Text>
              <Text style={{ color: colors.muted }}>Form cue: {item.formCue}</Text>
              <Text style={{ color: colors.muted }}>Why: {item.priorityReason}</Text>

              <Pressable onPress={() => setExpandedExercise(expanded ? null : item.name)}>
                <Text style={{ color: colors.accent, fontWeight: "700" }}>
                  {expanded ? "Hide substitutes" : "Show substitutes"}
                </Text>
              </Pressable>

              {expanded ? (
                <View style={{ gap: 6 }}>
                  {item.substitutes.map((substitute) => (
                    <Text key={`${item.name}-${substitute}`} style={{ color: colors.muted }}>
                      - {substitute}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          );
        })
      ) : (
        <Text style={{ color: colors.muted }}>No exercises match the current search and filter.</Text>
      )}
    </ScrollView>
  );
}

function rankPriority(priority: PriorityTag) {
  switch (priority) {
    case "priority":
      return 0;
    case "build":
      return 1;
    default:
      return 2;
  }
}
