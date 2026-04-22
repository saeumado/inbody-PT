import { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { useActivePlan } from "../../hooks/useActivePlan";
import { usePlanStore } from "../../store/planStore";
import { useScanStore } from "../../store/scanStore";
import { KpiTile } from "../../components/ui/KpiTile";
import { CalorieWidget } from "../../components/ui/CalorieWidget";
import { FocusMap } from "../../components/ui/FocusMap";
import { ProgressChart } from "../../components/ui/ProgressChart";
import { TodaySession } from "../../components/program/DayCard";
import { colors, spacing } from "../../constants/theme";

export default function DashboardScreen() {
  const { isLoading, refetch } = useActivePlan();
  const latestScan = useScanStore((state) => state.latestScan);
  const scanHistory = useScanStore((state) => state.scanHistory);
  const activePlanData = usePlanStore((state) => state.activePlanData);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
      <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Dashboard</Text>
      <Text style={{ color: colors.muted }}>
        {latestScan ? `Latest scan ${latestScan.scanDate}` : "Upload your first scan to unlock the dashboard."}
      </Text>

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <KpiTile label="Score" value={latestScan ? `${latestScan.inbodyScore}/100` : "--"} />
        <KpiTile label="Weight" value={latestScan ? `${latestScan.composition.weight} kg` : "--"} />
      </View>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <KpiTile
          label="Muscle Mass"
          value={latestScan ? `${latestScan.composition.skeletalMuscleMass} kg` : "--"}
          sub={latestScan ? `Target ${latestScan.targetControl.muscleControl} kg` : undefined}
        />
        <KpiTile label="Body Fat" value={latestScan ? `${latestScan.composition.percentBodyFat}%` : "--"} />
      </View>

      <CalorieWidget target={latestScan?.research.recommendedCalorieIntake} />
      <ProgressChart data={scanHistory} />
      <FocusMap scan={latestScan} />

      <TodaySession plan={activePlanData} onPress={() => router.push("/session/entry")} />

      <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>AI Summary</Text>
        <Text style={{ color: colors.muted, marginTop: 8 }}>
          {isLoading ? "Loading plan..." : activePlanData?.analysis.summary ?? "No generated plan yet."}
        </Text>
      </View>
    </ScrollView>
  );
}
