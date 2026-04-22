import { useQuery } from "@tanstack/react-query";
import type { ActivePlanResponse } from "@fitcore/types";
import { api } from "../lib/api";
import { usePlanStore } from "../store/planStore";
import { useScanStore } from "../store/scanStore";

interface UseActivePlanOptions {
  enabled?: boolean;
}

export function useActivePlan(options?: UseActivePlanOptions) {
  const setPlan = usePlanStore((state) => state.setPlan);
  const setLatestScan = useScanStore((state) => state.setLatestScan);

  return useQuery({
    queryKey: ["active-plan"],
    enabled: options?.enabled,
    queryFn: async () => {
      const { data } = await api.get<ActivePlanResponse>("/plan/active");
      setPlan(data.plan, data.planData);
      setLatestScan(data.latestScan);
      return data;
    }
  });
}
