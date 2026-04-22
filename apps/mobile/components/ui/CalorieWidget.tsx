import { Text, View } from "react-native";
import { colors, spacing } from "../../constants/theme";

export function CalorieWidget({ target }: { target?: number }) {
  return (
    <View style={{ backgroundColor: colors.cardAlt, borderRadius: 18, padding: spacing.md }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Today's Calories</Text>
      <Text style={{ color: colors.accent, fontSize: 28, fontWeight: "800", marginTop: 8 }}>{target ?? "--"} kcal</Text>
      <Text style={{ color: colors.muted, marginTop: 4 }}>Target from your latest InBody scan.</Text>
    </View>
  );
}
