import { Text, View } from "react-native";
import type { InBodyScan } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";
import { EditableField } from "./EditableField";

export function ScanResult({
  scan,
  onCorrect
}: {
  scan: InBodyScan;
  onCorrect: (field: string, value: string) => void;
}) {
  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700", marginBottom: 12 }}>Scan Result</Text>
      <EditableField label="Weight (kg)" value={scan.composition.weight} onSave={(value) => onCorrect("weight", value)} />
      <EditableField label="Skeletal Muscle Mass (kg)" value={scan.composition.skeletalMuscleMass} onSave={(value) => onCorrect("smm", value)} />
      <EditableField label="Percent Body Fat (%)" value={scan.composition.percentBodyFat} onSave={(value) => onCorrect("pbf", value)} />
    </View>
  );
}
