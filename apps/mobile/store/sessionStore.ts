import { create } from "zustand";
import type { ExerciseEntry } from "@fitcore/types";

interface SessionState {
  draftExercises: ExerciseEntry[];
  notes: string;
  setDraftExercises: (items: ExerciseEntry[]) => void;
  setNotes: (notes: string) => void;
  reset: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  draftExercises: [],
  notes: "",
  setDraftExercises: (draftExercises) => set({ draftExercises }),
  setNotes: (notes) => set({ notes }),
  reset: () => set({ draftExercises: [], notes: "" })
}));
