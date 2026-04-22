import { Text, View } from "react-native";
import type { InBodyScan } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";

export function DeltaComparison({ current, previous }: { current: InBodyScan; previous: InBodyScan }) {
  const rows = [
    ["Weight", current.composition.weight - previous.composition.weight, "kg"],
    ["SMM", current.composition.skeletalMuscleMass - previous.composition.skeletalMuscleMass, "kg"],
    ["Body Fat %", current.composition.percentBodyFat - previous.composition.percentBodyFat, "%"],
    ["Score", current.inbodyScore - previous.inbodyScore, "pts"]
  ];

  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 8 }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Change vs Previous Scan</Text>
      {rows.map(([label, delta, suffix]) => (
        <Text key={String(label)} style={{ color: colors.muted }}>
          {label}: {Number(delta) >= 0 ? "+" : ""}
          {Number(delta).toFixed(1)} {suffix}
        </Text>
      ))}
    </View>
  );
}
