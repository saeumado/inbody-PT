import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { ExerciseEntry } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";
import { useProgram } from "../../hooks/useProgram";
import { type SubmitSessionInput, useWorkoutLog } from "../../hooks/useWorkoutLog";

function buildInitialExercises(todaySession?: { exercises: Array<{ name: string; reps: string }> } | null): ExerciseEntry[] {
  return (
    todaySession?.exercises.map((exercise) => ({
      name: exercise.name,
      sets: [
        {
          setNumber: 1,
          repsCompleted: 0,
          repsTarget: parseReps(exercise.reps),
          weightKg: 0
        }
      ]
    })) ?? []
  );
}

export default function SessionEntryScreen() {
  const params = useLocalSearchParams<{ manual?: string; date?: string }>();
  const { todaySession } = useProgram();
  const { submitSession, isSubmitting } = useWorkoutLog();
  const initialExercises = useMemo(() => buildInitialExercises(todaySession), [todaySession]);
  const [sessionName, setSessionName] = useState(todaySession?.sessionName ?? "Workout Session");
  const [sessionDate, setSessionDate] = useState(params.date ?? new Date().toISOString().slice(0, 10));
  const [isManual, setIsManual] = useState(params.manual === "1");
  const [durationMin, setDurationMin] = useState("");
  const [notes, setNotes] = useState("");
  const [exercises, setExercises] = useState<ExerciseEntry[]>(initialExercises);

  useEffect(() => {
    setExercises(initialExercises);
    setSessionName(todaySession?.sessionName ?? "Workout Session");
  }, [initialExercises, todaySession]);

  const updateExerciseName = (exerciseIndex: number, value: string) => {
    setExercises((current) =>
      current.map((exercise, index) => (index === exerciseIndex ? { ...exercise, name: value } : exercise))
    );
  };

  const updateSet = (
    exerciseIndex: number,
    setIndex: number,
    field: "repsCompleted" | "repsTarget" | "weightKg",
    value: string
  ) => {
    setExercises((current) =>
      current.map((exercise, exIdx) =>
        exIdx !== exerciseIndex
          ? exercise
          : {
              ...exercise,
              sets: exercise.sets.map((set, idx) =>
                idx !== setIndex
                  ? set
                  : {
                      ...set,
                      [field]: value === "" ? undefined : Number(value)
                    }
              )
            }
      )
    );
  };

  const addExercise = () => {
    setExercises((current) => [
      ...current,
      {
        name: "",
        sets: [{ setNumber: 1, repsCompleted: 0, repsTarget: undefined, weightKg: 0 }]
      }
    ]);
  };

  const removeExercise = (exerciseIndex: number) => {
    setExercises((current) => current.filter((_, index) => index !== exerciseIndex));
  };

  const addSet = (exerciseIndex: number) => {
    setExercises((current) =>
      current.map((exercise, exIdx) =>
        exIdx !== exerciseIndex
          ? exercise
          : {
              ...exercise,
              sets: [
                ...exercise.sets,
                {
                  setNumber: exercise.sets.length + 1,
                  repsCompleted: 0,
                  repsTarget: exercise.sets[0]?.repsTarget,
                  weightKg: exercise.sets.at(-1)?.weightKg ?? 0
                }
              ]
            }
      )
    );
  };

  const removeSet = (exerciseIndex: number, setIndex: number) => {
    setExercises((current) =>
      current.map((exercise, exIdx) => {
        if (exIdx !== exerciseIndex) {
          return exercise;
        }

        const nextSets = exercise.sets
          .filter((_, idx) => idx !== setIndex)
          .map((set, idx) => ({ ...set, setNumber: idx + 1 }));

        return {
          ...exercise,
          sets: nextSets.length
            ? nextSets
            : [{ setNumber: 1, repsCompleted: 0, repsTarget: exercise.sets[0]?.repsTarget, weightKg: 0 }]
        };
      })
    );
  };

  const saveSession = async () => {
    const payload: SubmitSessionInput = {
      sessionName: sessionName.trim() || todaySession?.sessionName || "Manual Session",
      sessionDate,
      durationMin: durationMin ? Number(durationMin) : undefined,
      notes: notes.trim() || undefined,
      isManual,
      exercises: exercises
        .filter((exercise) => exercise.name.trim())
        .map((exercise) => ({
          ...exercise,
          name: exercise.name.trim(),
          sets: exercise.sets.map((set, index) => ({
            setNumber: index + 1,
            repsCompleted: set.repsCompleted ?? 0,
            repsTarget: set.repsTarget,
            weightKg: set.weightKg
          }))
        }))
    };

    await submitSession(payload);
    router.replace("/session/log");
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
    >
      <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>
        {todaySession?.sessionName ?? "Log Workout"}
      </Text>

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <Pressable
          onPress={() => setIsManual(false)}
          style={{
            flex: 1,
            backgroundColor: isManual ? colors.cardAlt : colors.accent,
            borderRadius: 14,
            padding: 14,
            alignItems: "center"
          }}
        >
          <Text style={{ color: isManual ? colors.text : "#081217", fontWeight: "700" }}>Today</Text>
        </Pressable>
        <Pressable
          onPress={() => setIsManual(true)}
          style={{
            flex: 1,
            backgroundColor: isManual ? colors.accent : colors.cardAlt,
            borderRadius: 14,
            padding: 14,
            alignItems: "center"
          }}
        >
          <Text style={{ color: isManual ? "#081217" : colors.text, fontWeight: "700" }}>Add Past Session</Text>
        </Pressable>
      </View>

      <TextInput
        value={sessionName}
        onChangeText={setSessionName}
        placeholder="Session name"
        placeholderTextColor={colors.muted}
        style={fieldStyle}
      />

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <TextInput
          value={sessionDate}
          onChangeText={setSessionDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.muted}
          style={fieldStyle}
        />
        <TextInput
          value={durationMin}
          onChangeText={setDurationMin}
          placeholder="Duration min"
          placeholderTextColor={colors.muted}
          keyboardType="numeric"
          style={fieldStyle}
        />
      </View>

      {exercises.map((exercise, exerciseIndex) => (
        <View
          key={`${exercise.name || "exercise"}-${exerciseIndex}`}
          style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: spacing.sm }}
        >
          <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "center" }}>
            <TextInput
              value={exercise.name}
              onChangeText={(value) => updateExerciseName(exerciseIndex, value)}
              placeholder="Exercise name"
              placeholderTextColor={colors.muted}
              style={fieldStyle}
            />
            <Pressable onPress={() => removeExercise(exerciseIndex)}>
              <Text style={{ color: colors.danger, fontWeight: "700" }}>Remove</Text>
            </Pressable>
          </View>

          {exercise.sets.map((set, setIndex) => (
            <View key={`${exerciseIndex}-${set.setNumber}`} style={{ backgroundColor: colors.cardAlt, borderRadius: 14, padding: spacing.sm, gap: spacing.sm }}>
              <Text style={{ color: colors.text, fontWeight: "700" }}>Set {set.setNumber}</Text>
              <View style={{ flexDirection: "row", gap: spacing.sm }}>
                <TextInput
                  value={String(set.repsCompleted ?? 0)}
                  onChangeText={(value) => updateSet(exerciseIndex, setIndex, "repsCompleted", value)}
                  keyboardType="numeric"
                  style={fieldStyle}
                  placeholder="Reps done"
                  placeholderTextColor={colors.muted}
                />
                <TextInput
                  value={set.repsTarget ? String(set.repsTarget) : ""}
                  onChangeText={(value) => updateSet(exerciseIndex, setIndex, "repsTarget", value)}
                  keyboardType="numeric"
                  style={fieldStyle}
                  placeholder="Target"
                  placeholderTextColor={colors.muted}
                />
                <TextInput
                  value={String(set.weightKg ?? 0)}
                  onChangeText={(value) => updateSet(exerciseIndex, setIndex, "weightKg", value)}
                  keyboardType="numeric"
                  style={fieldStyle}
                  placeholder="kg"
                  placeholderTextColor={colors.muted}
                />
              </View>
              <Pressable onPress={() => removeSet(exerciseIndex, setIndex)}>
                <Text style={{ color: colors.danger, fontWeight: "700" }}>Remove Set</Text>
              </Pressable>
            </View>
          ))}

          <Pressable onPress={() => addSet(exerciseIndex)}>
            <Text style={{ color: colors.accent, fontWeight: "700" }}>+ Add Set</Text>
          </Pressable>
        </View>
      ))}

      <Pressable onPress={addExercise}>
        <Text style={{ color: colors.accent, fontWeight: "700" }}>+ Add Exercise</Text>
      </Pressable>

      <TextInput
        value={notes}
        onChangeText={setNotes}
        placeholder="Session notes"
        placeholderTextColor={colors.muted}
        multiline
        style={[fieldStyle, { minHeight: 110, textAlignVertical: "top" }]}
      />

      <Pressable
        onPress={saveSession}
        style={{ backgroundColor: colors.accent, borderRadius: 14, padding: 16, alignItems: "center" }}
      >
        <Text style={{ color: "#081217", fontWeight: "800" }}>{isSubmitting ? "Saving..." : "Save Workout"}</Text>
      </Pressable>
    </ScrollView>
  );
}

function parseReps(reps: string) {
  const parsed = Number.parseInt(reps, 10);
  return Number.isNaN(parsed) ? undefined : parsed;
}

const fieldStyle = {
  flex: 1,
  backgroundColor: colors.cardAlt,
  color: colors.text,
  borderRadius: 12,
  paddingHorizontal: 12,
  paddingVertical: 10
} as const;
