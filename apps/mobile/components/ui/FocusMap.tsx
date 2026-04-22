import { Text, View } from "react-native";
import type { InBodyScan } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";

export function FocusMap({ scan }: { scan: InBodyScan | null }) {
  if (!scan) {
    return null;
  }

  const rows = [
    ["Right Arm", scan.segmentalLean.rightArm.percent, scan.segmentalFat.rightArm.percent],
    ["Left Arm", scan.segmentalLean.leftArm.percent, scan.segmentalFat.leftArm.percent],
    ["Trunk", scan.segmentalLean.trunk.percent, scan.segmentalFat.trunk.percent],
    ["Right Leg", scan.segmentalLean.rightLeg.percent, scan.segmentalFat.rightLeg.percent],
    ["Left Leg", scan.segmentalLean.leftLeg.percent, scan.segmentalFat.leftLeg.percent]
  ] as const;

  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 10 }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Focus Map</Text>
      {rows.map(([label, lean, fat]) => (
        <View key={label} style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: colors.text }}>{label}</Text>
          <Text style={{ color: colors.muted }}>Lean {lean}% · Fat {fat}%</Text>
        </View>
      ))}
    </View>
  );
}
