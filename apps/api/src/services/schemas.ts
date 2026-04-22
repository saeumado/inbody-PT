import { z } from "zod";

const segmentValueSchema = z.object({
  kg: z.number(),
  percent: z.number()
});

export const inBodyScanSchema = z.object({
  scanDate: z.string(),
  scanTime: z.string().optional(),
  biometrics: z.object({
    height: z.number(),
    age: z.number().int(),
    gender: z.enum(["male", "female"])
  }),
  composition: z.object({
    weight: z.number(),
    totalBodyWater: z.number(),
    protein: z.number(),
    minerals: z.number(),
    bodyFatMass: z.number(),
    softLeanMass: z.number(),
    fatFreeMass: z.number(),
    bodyCellMass: z.number(),
    skeletalMuscleMass: z.number(),
    percentBodyFat: z.number(),
    bmi: z.number()
  }),
  targetControl: z.object({
    targetWeight: z.number(),
    weightControl: z.number(),
    fatControl: z.number(),
    muscleControl: z.number()
  }),
  segmentalLean: z.object({
    rightArm: segmentValueSchema,
    leftArm: segmentValueSchema,
    trunk: segmentValueSchema,
    rightLeg: segmentValueSchema,
    leftLeg: segmentValueSchema
  }),
  segmentalFat: z.object({
    rightArm: segmentValueSchema,
    leftArm: segmentValueSchema,
    trunk: segmentValueSchema,
    rightLeg: segmentValueSchema,
    leftLeg: segmentValueSchema
  }),
  research: z.object({
    intracellularWater: z.number(),
    extracellularWater: z.number(),
    ecwRatio: z.number(),
    basalMetabolicRate: z.number().int(),
    waistHipRatio: z.number(),
    visceralFatArea: z.number(),
    skeletalMuscleIndex: z.number(),
    phaseAngle: z.number(),
    recommendedCalorieIntake: z.number().int()
  }),
  inbodyScore: z.number().int()
});

export const personalisedPlanSchema = z.object({
  analysis: z.object({
    summary: z.string(),
    inbodyScoreContext: z.string(),
    priorities: z.array(z.object({
      rank: z.number().int(),
      area: z.string(),
      metric: z.string(),
      reason: z.string(),
      action: z.string()
    })),
    strengths: z.array(z.string()),
    alerts: z.array(z.string())
  }),
  nutrition: z.object({
    dailyCalories: z.number().int(),
    macros: z.object({
      protein: z.number().int(),
      carbs: z.number().int(),
      fats: z.number().int()
    }),
    proteinPerKg: z.number(),
    phase: z.enum(["lean bulk", "cut", "maintenance", "recomp"]),
    hydrationLitres: z.number(),
    supplements: z.array(z.string()),
    meals: z.array(z.object({
      slot: z.enum(["breakfast", "lunch", "snack", "post_workout", "dinner"]),
      name: z.string(),
      targetCalories: z.number().int(),
      isCritical: z.boolean(),
      foods: z.array(z.object({
        item: z.string(),
        amount: z.string(),
        calories: z.number().int(),
        proteinG: z.number().int(),
        note: z.string(),
        swapOptions: z.array(z.object({
          item: z.string(),
          amount: z.string(),
          calories: z.number().int(),
          proteinG: z.number().int()
        }))
      }))
    }))
  }),
  program: z.object({
    weeklyStructure: z.array(z.object({
      day: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]),
      isRest: z.boolean(),
      sessionName: z.string(),
      focusArea: z.string(),
      estimatedMinutes: z.number().int(),
      restDaySuggestion: z.string().nullable(),
      exercises: z.array(z.object({
        name: z.string(),
        sets: z.number().int(),
        reps: z.string(),
        intensityPercent1RM: z.number().int(),
        restSeconds: z.number().int(),
        primaryMuscles: z.array(z.string()),
        formCue: z.string(),
        priorityTag: z.enum(["priority", "build", "maintain"]),
        priorityReason: z.string()
      }))
    })),
    phases: z.array(z.object({
      phase: z.number().int(),
      name: z.string(),
      weekStart: z.number().int(),
      weekEnd: z.number().int(),
      description: z.string(),
      intensityRange: z.string()
    })),
    nextScanTargets: z.object({
      targetWeightKg: z.number(),
      targetBodyFatPercent: z.number(),
      targetSmmKg: z.number(),
      notes: z.array(z.string())
    })
  })
});
