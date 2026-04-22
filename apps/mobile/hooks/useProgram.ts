import type { ProgramDay } from "@fitcore/types";
import { useActivePlan } from "./useActivePlan";
import { usePlanStore } from "../store/planStore";

export function useProgram() {
  const query = useActivePlan();
  const activePlanData = usePlanStore((state) => state.activePlanData);
  const program = activePlanData?.program ?? null;

  const todayName = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date()) as ProgramDay["day"];
  const todaySession = program?.weeklyStructure.find((entry) => entry.day === todayName) ?? null;

  return {
    ...query,
    data: program ? { program } : undefined,
    program,
    todaySession
  };
}
