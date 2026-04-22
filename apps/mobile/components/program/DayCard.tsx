import { Pressable, Text } from "react-native";
import type { PersonalisedPlan } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";

export function TodaySession({
  plan,
  onPress
}: {
  plan: PersonalisedPlan | null;
  onPress: () => void;
}) {
  const today = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date());
  const session = plan?.program.weeklyStructure.find((entry) => entry.day === today);

  if (!session) {
    return null;
  }

  return (
    <Pressable onPress={onPress} style={{ backgroundColor: colors.cardAlt, borderRadius: 18, padding: spacing.md }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Today's Session</Text>
      <Text style={{ color: colors.accent, marginTop: 8 }}>{session.sessionName}</Text>
      <Text style={{ color: colors.muted, marginTop: 4 }}>
        {session.focusArea} · {session.estimatedMinutes} min
      </Text>
    </Pressable>
  );
}
