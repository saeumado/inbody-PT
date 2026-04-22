import type { ProgramExercise } from "@fitcore/types";

export type ExerciseGroup = "All" | "Arms" | "Legs" | "Push" | "Pull" | "Core";

interface ExerciseMeta {
  group: Exclude<ExerciseGroup, "All">;
  substitutes: string[];
}

const exerciseMetaMap: Record<string, ExerciseMeta> = {
  "barbell curl": { group: "Arms", substitutes: ["EZ-Bar Curl", "Cable Curl", "Incline Dumbbell Curl"] },
  "hammer curl": { group: "Arms", substitutes: ["Cable Hammer Curl", "Rope Curl", "Dumbbell Curl"] },
  "tricep pushdown": { group: "Arms", substitutes: ["Overhead Cable Extension", "Skull Crusher", "Dip Machine"] },
  "lat pulldown": { group: "Pull", substitutes: ["Assisted Pull-Up", "Machine High Row", "Single-Arm Pulldown"] },
  "barbell row": { group: "Pull", substitutes: ["Chest-Supported Row", "Seated Cable Row", "T-Bar Row"] },
  "seated cable row": { group: "Pull", substitutes: ["Machine Row", "Barbell Row", "Single-Arm Dumbbell Row"] },
  "bench press": { group: "Push", substitutes: ["Dumbbell Bench Press", "Machine Chest Press", "Push-Up"] },
  "incline dumbbell press": {
    group: "Push",
    substitutes: ["Incline Barbell Press", "Machine Incline Press", "Landmine Press"]
  },
  "shoulder press": { group: "Push", substitutes: ["Machine Shoulder Press", "Arnold Press", "Landmine Press"] },
  squat: { group: "Legs", substitutes: ["Leg Press", "Hack Squat", "Goblet Squat"] },
  "romanian deadlift": { group: "Legs", substitutes: ["Stiff-Leg Deadlift", "Hip Hinge Machine", "Good Morning"] },
  lunge: { group: "Legs", substitutes: ["Split Squat", "Walking Lunge", "Step-Up"] },
  plank: { group: "Core", substitutes: ["Dead Bug", "Hollow Hold", "Cable Pallof Press"] },
  "hanging leg raise": { group: "Core", substitutes: ["Captain's Chair Leg Raise", "Reverse Crunch", "V-Up"] }
};

export function inferExerciseGroup(exercise: Pick<ProgramExercise, "name" | "primaryMuscles">): ExerciseGroup {
  const explicit = exerciseMetaMap[exercise.name.toLowerCase()];
  if (explicit) {
    return explicit.group;
  }

  const muscles = exercise.primaryMuscles.join(" ").toLowerCase();
  if (/bicep|tricep|forearm/.test(muscles)) return "Arms";
  if (/quad|hamstring|glute|calf|leg/.test(muscles)) return "Legs";
  if (/chest|shoulder|tricep/.test(muscles)) return "Push";
  if (/back|lat|rear delt|trap|bicep/.test(muscles)) return "Pull";
  if (/core|abs|oblique/.test(muscles)) return "Core";
  return "All";
}

export function getExerciseSubstitutes(exercise: Pick<ProgramExercise, "name" | "primaryMuscles">) {
  const explicit = exerciseMetaMap[exercise.name.toLowerCase()];
  if (explicit) {
    return explicit.substitutes;
  }

  const group = inferExerciseGroup(exercise);
  switch (group) {
    case "Arms":
      return ["Cable Curl", "Overhead Extension", "EZ-Bar Curl"];
    case "Legs":
      return ["Leg Press", "Split Squat", "Hack Squat"];
    case "Push":
      return ["Machine Press", "Dumbbell Press", "Landmine Press"];
    case "Pull":
      return ["Cable Row", "Machine Row", "Assisted Pull-Up"];
    case "Core":
      return ["Dead Bug", "Cable Crunch", "Pallof Press"];
    default:
      return ["Machine Variation", "Cable Variation", "Dumbbell Variation"];
  }
}
