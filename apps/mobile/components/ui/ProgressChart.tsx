import { Text, View } from "react-native";
import type { InBodyScan } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";

export function ProgressChart({ data }: { data: InBodyScan[] }) {
  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 10 }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Progress Trend</Text>
      {data.slice(0, 4).map((scan) => (
        <Text key={scan.id ?? scan.scanDate} style={{ color: colors.muted }}>
          {scan.scanDate}: {scan.composition.weight} kg · SMM {scan.composition.skeletalMuscleMass} kg · PBF {scan.composition.percentBodyFat}%
        </Text>
      ))}
      {!data.length ? <Text style={{ color: colors.muted }}>Upload scans to unlock trends.</Text> : null}
    </View>
  );
}
