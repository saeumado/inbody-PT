import { Text, View } from "react-native";
import { colors, spacing } from "../../constants/theme";

export function KpiTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 6, flex: 1 }}>
      <Text style={{ color: colors.muted, fontSize: 12 }}>{label}</Text>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: "700" }}>{value}</Text>
      {sub ? <Text style={{ color: colors.accent, fontSize: 12 }}>{sub}</Text> : null}
    </View>
  );
}
