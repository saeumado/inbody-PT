import { create } from "zustand";
import type { PersonalisedPlan, StoredAiPlan } from "@fitcore/types";

interface PlanState {
  activePlan: StoredAiPlan | null;
  activePlanData: PersonalisedPlan | null;
  setPlan: (plan: StoredAiPlan | null, planData: PersonalisedPlan | null) => void;
}

export const usePlanStore = create<PlanState>((set) => ({
  activePlan: null,
  activePlanData: null,
  setPlan: (activePlan, activePlanData) => set({ activePlan, activePlanData })
}));
