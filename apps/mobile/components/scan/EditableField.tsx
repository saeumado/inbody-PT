import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { colors } from "../../constants/theme";

export function EditableField({
  label,
  value,
  onSave
}: {
  label: string;
  value: number | string;
  onSave: (nextValue: string) => void;
}) {
  const [draft, setDraft] = useState(String(value));

  return (
    <View style={{ gap: 8, marginBottom: 12 }}>
      <Text style={{ color: colors.muted }}>{label}</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          style={{
            flex: 1,
            backgroundColor: colors.cardAlt,
            color: colors.text,
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 10
          }}
        />
        <Pressable onPress={() => onSave(draft)} style={{ backgroundColor: colors.accent, borderRadius: 12, paddingHorizontal: 14, justifyContent: "center" }}>
          <Text style={{ color: "#051014", fontWeight: "700" }}>Save</Text>
        </Pressable>
      </View>
    </View>
  );
}
