import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ScanHistoryResponse, ScanUploadResponse } from "@fitcore/types";
import { api } from "../lib/api";
import { usePlanStore } from "../store/planStore";
import { useScanStore } from "../store/scanStore";

interface UseInBodyScanOptions {
  enabled?: boolean;
}

export function useInBodyScan(options?: UseInBodyScanOptions) {
  const queryClient = useQueryClient();
  const setLatestScan = useScanStore((state) => state.setLatestScan);
  const setScanHistory = useScanStore((state) => state.setScanHistory);
  const latestScan = useScanStore((state) => state.latestScan);
  const scanHistory = useScanStore((state) => state.scanHistory);
  const setPlan = usePlanStore((state) => state.setPlan);

  const historyQuery = useQuery({
    queryKey: ["scan-history"],
    enabled: options?.enabled,
    queryFn: async () => {
      const { data } = await api.get<ScanHistoryResponse>("/scan/history");
      setScanHistory(data.scans);
      setLatestScan(data.scans[0] ?? null);
      return data;
    }
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post<ScanUploadResponse>("/scan/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return data;
    },
    onSuccess: (data) => {
      setLatestScan(data.scan);
      setPlan(data.plan, data.planData);
      queryClient.invalidateQueries({ queryKey: ["scan-history"] });
      queryClient.invalidateQueries({ queryKey: ["active-plan"] });
    }
  });

  return {
    latestScan,
    scanHistory,
    previousScan: scanHistory[1] ?? null,
    historyQuery,
    uploadScan: uploadMutation.mutateAsync,
    isProcessing: uploadMutation.isPending
  };
}
