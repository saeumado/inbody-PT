import { ScrollView, Text, View } from "react-native";
import type { ProgramDay } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";
import { useActivePlan } from "../../hooks/useActivePlan";
import { usePlanStore } from "../../store/planStore";

const dayOrder: ProgramDay["day"][] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

function sortDays(days: ProgramDay[]) {
  return [...days].sort((left, right) => dayOrder.indexOf(left.day) - dayOrder.indexOf(right.day));
}

export default function ProgramScreen() {
  const { isLoading } = useActivePlan();
  const activePlanData = usePlanStore((state) => state.activePlanData);

  if (isLoading && !activePlanData) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Program</Text>
        <Text style={{ color: colors.muted, marginTop: spacing.md }}>Loading active program...</Text>
      </ScrollView>
    );
  }

  if (!activePlanData) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Program</Text>
        <Text style={{ color: colors.muted, marginTop: spacing.md }}>
          No active program yet. Upload a scan to generate your weekly schedule.
        </Text>
      </ScrollView>
    );
  }

  const { program } = activePlanData;
  const weeklyStructure = sortDays(program.weeklyStructure);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
    >
      <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Program</Text>

      <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 10 }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Phase Overview</Text>
        {program.phases.map((phase) => (
          <View
            key={`${phase.phase}-${phase.name}`}
            style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 }}
          >
            <Text style={{ color: colors.text, fontWeight: "700" }}>
              Phase {phase.phase}: {phase.name}
            </Text>
            <Text style={{ color: colors.muted, marginTop: 4 }}>
              Weeks {phase.weekStart}-{phase.weekEnd} | {phase.intensityRange}
            </Text>
            <Text style={{ color: colors.muted, marginTop: 4 }}>{phase.description}</Text>
          </View>
        ))}
      </View>

      <View style={{ backgroundColor: colors.cardAlt, borderRadius: 18, padding: spacing.md, gap: 10 }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Weekly Schedule</Text>
        {weeklyStructure.map((day) => (
          <View key={day.day} style={{ backgroundColor: colors.card, borderRadius: 14, padding: spacing.sm, gap: 6 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ color: colors.text, fontWeight: "700" }}>{day.day}</Text>
              <View
                style={{
                  backgroundColor: day.isRest ? colors.warning : colors.accent,
                  borderRadius: 999,
                  paddingHorizontal: 10,
                  paddingVertical: 6
                }}
              >
                <Text style={{ color: day.isRest ? "#1d1403" : "#081217", fontSize: 12, fontWeight: "700" }}>
                  {day.isRest ? "Rest" : "Train"}
                </Text>
              </View>
            </View>

            <Text style={{ color: colors.muted }}>
              {day.sessionName} | {day.focusArea} | {day.estimatedMinutes} min
            </Text>

            {day.isRest && day.restDaySuggestion ? (
              <Text style={{ color: colors.muted }}>{day.restDaySuggestion}</Text>
            ) : null}
          </View>
        ))}
      </View>

      <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 8 }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Next Scan Targets</Text>
        <Text style={{ color: colors.muted }}>
          Weight: {program.nextScanTargets.targetWeightKg} kg | Body Fat: {program.nextScanTargets.targetBodyFatPercent}%
        </Text>
        <Text style={{ color: colors.muted }}>SMM: {program.nextScanTargets.targetSmmKg} kg</Text>
        {program.nextScanTargets.notes.map((note, index) => (
          <Text key={`target-note-${index}`} style={{ color: colors.muted }}>
            - {note}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}
