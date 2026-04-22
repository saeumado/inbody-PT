import { Pressable, Text, View } from "react-native";
import { colors, spacing } from "../../constants/theme";

export function ScanUploader({ onPress, isProcessing }: { onPress: () => void; isProcessing: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      disabled={isProcessing}
      style={{
        backgroundColor: colors.card,
        borderRadius: 18,
        padding: spacing.xl,
        gap: spacing.md,
        borderWidth: 1,
        borderColor: isProcessing ? colors.border : colors.accent
      }}
    >
      <View style={{ gap: 8 }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: "800" }}>
          {isProcessing ? "AI is reading your scan..." : "Upload InBody Scan"}
        </Text>
        <Text style={{ color: colors.muted }}>
          {isProcessing
            ? "Hold tight while we extract your metrics and generate a plan."
            : "Choose a clear InBody photo from your library to extract your results."}
        </Text>
      </View>

      <View
        style={{
          backgroundColor: isProcessing ? colors.cardAlt : colors.accent,
          borderRadius: 14,
          paddingVertical: 14,
          alignItems: "center"
        }}
      >
        <Text style={{ color: isProcessing ? colors.muted : "#081217", fontSize: 16, fontWeight: "800" }}>
          {isProcessing ? "Processing..." : "Choose Image"}
        </Text>
      </View>

      <Text style={{ color: colors.muted, fontSize: 13 }}>
        JPG and PNG photos work best. Center the full InBody sheet in the frame.
      </Text>
    </Pressable>
  );
}
