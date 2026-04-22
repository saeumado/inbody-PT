import { Alert, ScrollView, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useInBodyScan } from "../../hooks/useInBodyScan";
import { colors, spacing } from "../../constants/theme";
import { ScanUploader } from "../../components/scan/ScanUploader";
import { DeltaComparison } from "../../components/scan/DeltaComparison";
import { ScanResult } from "../../components/scan/ScanResult";

export default function ScanScreen() {
  const queryClient = useQueryClient();
  const { latestScan, previousScan, uploadScan, isProcessing, historyQuery } = useInBodyScan();

  const correctionMutation = useMutation({
    mutationFn: async ({ field, value }: { field: string; value: string }) => {
      if (!latestScan?.id) return null;
      const numericValue = Number(value);
      const { data } = await api.patch(`/scan/${latestScan.id}/correct`, {
        corrections: { [field]: Number.isNaN(numericValue) ? value : numericValue }
      });
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["scan-history"] }),
        queryClient.invalidateQueries({ queryKey: ["active-plan"] })
      ]);
    }
  });

  const handlePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Photo access is required to upload a scan.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.92
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    const formData = new FormData();
    formData.append("image", {
      uri: asset.uri,
      type: asset.mimeType ?? "image/jpeg",
      name: asset.fileName ?? "scan.jpg"
    } as never);

    await uploadScan(formData);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
      <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Scan</Text>
      <Text style={{ color: colors.muted }}>
        Upload an InBody image to extract metrics and generate a fresh training plan.
      </Text>

      <ScanUploader onPress={handlePhoto} isProcessing={isProcessing} />

      {previousScan && latestScan ? <DeltaComparison current={latestScan} previous={previousScan} /> : null}

      {latestScan ? (
        <ScanResult scan={latestScan} onCorrect={(field, value) => correctionMutation.mutate({ field, value })} />
      ) : null}

      <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>History</Text>
        {historyQuery.data?.scans.map((scan) => (
          <Text key={scan.id ?? scan.scanDate} style={{ color: colors.muted, marginTop: 8 }}>
            {scan.scanDate}: {scan.composition.weight} kg · score {scan.inbodyScore}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}
