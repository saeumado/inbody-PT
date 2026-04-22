export type NutritionPhase = "lean bulk" | "cut" | "maintenance" | "recomp";
export type MealSlot = "breakfast" | "lunch" | "snack" | "post_workout" | "dinner";
export type PriorityTag = "priority" | "build" | "maintain";

export interface PlanPriority {
  rank: number;
  area: string;
  metric: string;
  reason: string;
  action: string;
}

export interface FoodSwapOption {
  item: string;
  amount: string;
  calories: number;
  proteinG: number;
}

export interface MealFood {
  item: string;
  amount: string;
  calories: number;
  proteinG: number;
  note: string;
  swapOptions: FoodSwapOption[];
}

export interface NutritionMeal {
  slot: MealSlot;
  name: string;
  targetCalories: number;
  isCritical: boolean;
  foods: MealFood[];
}

export interface ProgramExercise {
  name: string;
  sets: number;
  reps: string;
  intensityPercent1RM: number;
  restSeconds: number;
  primaryMuscles: string[];
  formCue: string;
  priorityTag: PriorityTag;
  priorityReason: string;
}

export interface ProgramDay {
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  isRest: boolean;
  sessionName: string;
  focusArea: string;
  estimatedMinutes: number;
  restDaySuggestion: string | null;
  exercises: ProgramExercise[];
}

export interface ProgramPhase {
  phase: number;
  name: string;
  weekStart: number;
  weekEnd: number;
  description: string;
  intensityRange: string;
}

export interface NextScanTargets {
  targetWeightKg: number;
  targetBodyFatPercent: number;
  targetSmmKg: number;
  notes: string[];
}

export interface WeeklyProgram {
  weeklyStructure: ProgramDay[];
  phases: ProgramPhase[];
  nextScanTargets: NextScanTargets;
}

export interface PersonalisedPlan {
  analysis: {
    summary: string;
    inbodyScoreContext: string;
    priorities: PlanPriority[];
    strengths: string[];
    alerts: string[];
  };
  nutrition: {
    dailyCalories: number;
    macros: {
      protein: number;
      carbs: number;
      fats: number;
    };
    proteinPerKg: number;
    phase: NutritionPhase;
    hydrationLitres: number;
    supplements: string[];
    meals: NutritionMeal[];
  };
  program: WeeklyProgram;
}

export interface StoredAiPlan {
  id: string;
  scanId: string;
  isActive: boolean;
  createdAt: string;
  analysisJson: PersonalisedPlan["analysis"];
  nutritionJson: PersonalisedPlan["nutrition"];
  programJson: PersonalisedPlan["program"];
}
