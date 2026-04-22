# FitCore — Claude Code Build Plan v1.1
**Status:** Ready to build  
**Updated:** Apr 08, 2026  
**Stack:** React Native (Expo) · Node.js · PostgreSQL · Claude API (Anthropic)

---

## 1. Repository Structure

```
fitcore/
├── apps/
│   ├── mobile/                          # React Native — Expo Router
│   │   ├── app/
│   │   │   ├── _layout.tsx              # Root layout — auth gate + tab nav
│   │   │   ├── (auth)/
│   │   │   │   ├── login.tsx
│   │   │   │   └── register.tsx
│   │   │   ├── (tabs)/
│   │   │   │   ├── _layout.tsx          # Bottom tab navigator (5 tabs)
│   │   │   │   ├── dashboard.tsx        # Screen 1
│   │   │   │   ├── scan.tsx             # Screen 2
│   │   │   │   ├── nutrition.tsx        # Screen 3
│   │   │   │   ├── program.tsx          # Screen 4
│   │   │   │   └── pool.tsx             # Screen 5
│   │   │   └── session/
│   │   │       ├── entry.tsx            # Screen 6A — Workout Session Entry
│   │   │       └── log.tsx              # Screen 6B — Workout Log + History
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── KpiTile.tsx
│   │   │   │   ├── ProgressChart.tsx
│   │   │   │   ├── CalorieWidget.tsx
│   │   │   │   ├── FocusMap.tsx
│   │   │   │   ├── HeatmapCalendar.tsx
│   │   │   │   └── PhaseBar.tsx
│   │   │   ├── scan/
│   │   │   │   ├── ScanUploader.tsx
│   │   │   │   ├── ScanResult.tsx
│   │   │   │   ├── DeltaComparison.tsx
│   │   │   │   └── EditableField.tsx    # Manual correction
│   │   │   ├── nutrition/
│   │   │   │   ├── MacroBar.tsx
│   │   │   │   ├── MealCard.tsx
│   │   │   │   └── FoodSwapSheet.tsx
│   │   │   ├── program/
│   │   │   │   ├── WeekCalendar.tsx
│   │   │   │   ├── DayCard.tsx
│   │   │   │   └── NextScanTargets.tsx
│   │   │   ├── pool/
│   │   │   │   ├── ExerciseCard.tsx
│   │   │   │   ├── ExerciseDetail.tsx
│   │   │   │   └── SubstituteSheet.tsx
│   │   │   └── session/
│   │   │       ├── SessionForm.tsx
│   │   │       ├── ExerciseSetRow.tsx
│   │   │       └── SessionSummary.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useInBodyScan.ts
│   │   │   ├── useActivePlan.ts
│   │   │   ├── useNutrition.ts
│   │   │   ├── useProgram.ts
│   │   │   ├── useExercisePool.ts
│   │   │   └── useWorkoutLog.ts
│   │   ├── store/
│   │   │   ├── authStore.ts             # Zustand — user session
│   │   │   ├── scanStore.ts             # Latest scan + history
│   │   │   ├── planStore.ts             # Active AI plan
│   │   │   └── sessionStore.ts          # Current workout session in progress
│   │   ├── lib/
│   │   │   ├── api.ts                   # Axios instance — base URL + auth headers
│   │   │   ├── supabase.ts
│   │   │   └── notifications.ts         # Expo Notifications setup
│   │   └── constants/
│   │       ├── theme.ts                 # Colours, fonts, spacing
│   │       └── exercises.ts             # Static exercise library
│   │
│   └── api/                             # Node.js + Express backend
│       ├── src/
│       │   ├── index.ts                 # Express app entry
│       │   ├── routes/
│       │   │   ├── auth.ts              # POST /auth/register, /auth/login
│       │   │   ├── scan.ts              # POST /scan/upload, GET /scan/history
│       │   │   ├── plan.ts              # GET /plan/active, GET /plan/:id
│       │   │   ├── nutrition.ts         # GET /nutrition, PATCH /nutrition/swap
│       │   │   ├── program.ts           # GET /program/week, GET /program/phases
│       │   │   ├── exercises.ts         # GET /exercises, GET /exercises/:id/substitutes
│       │   │   ├── session.ts           # POST /session, GET /session/log
│       │   │   └── notifications.ts     # POST /notifications/register
│       │   ├── services/
│       │   │   ├── claude/
│       │   │   │   ├── extractScan.ts   # Call 1 — vision: read InBody photo
│       │   │   │   ├── generatePlan.ts  # Call 2 — generate nutrition + program
│       │   │   │   └── prompts.ts       # All Claude prompt templates
│       │   │   ├── scanParser.ts        # Build delta between two scans
│       │   │   ├── programBuilder.ts    # Map plan JSON → database records
│       │   │   └── notificationScheduler.ts
│       │   ├── middleware/
│       │   │   ├── auth.ts              # JWT verification
│       │   │   ├── upload.ts            # Multer — image upload
│       │   │   └── errorHandler.ts
│       │   └── db/
│       │       ├── client.ts            # Prisma client
│       │       ├── schema.prisma
│       │       └── migrations/
│       └── package.json
│
├── packages/
│   └── types/                           # Shared TypeScript interfaces
│       ├── InBodyScan.ts
│       ├── PersonalisedPlan.ts
│       ├── WorkoutSession.ts
│       └── index.ts
└── package.json                         # Turborepo monorepo root
```

---

## 2. Database Schema

```prisma
// apps/api/src/db/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id               String             @id @default(uuid())
  email            String             @unique
  name             String?
  pushToken        String?            // Expo push token for notifications
  createdAt        DateTime           @default(now())
  scans            InBodyScan[]
  plans            AiPlan[]
  sessions         WorkoutSession[]
  calorieEntries   CalorieEntry[]
  foodPreferences  FoodPreference[]
}

model InBodyScan {
  id              String     @id @default(uuid())
  userId          String
  user            User       @relation(fields: [userId], references: [id])
  scanDate        DateTime
  deviceModel     String     @default("InBody770")

  // Body Composition
  weight          Float
  totalBodyWater  Float
  protein         Float
  minerals        Float
  bodyFatMass     Float
  softLeanMass    Float
  fatFreeMass     Float
  bodyCellMass    Float
  smm             Float      // Skeletal Muscle Mass
  pbf             Float      // Percent Body Fat
  bmi             Float

  // Targets
  targetWeight    Float
  weightControl   Float
  fatControl      Float
  muscleControl   Float

  // Segmental Lean (% of ideal)
  leanRightArm    Float
  leanLeftArm     Float
  leanTrunk       Float
  leanRightLeg    Float
  leanLeftLeg     Float

  // Segmental Fat (% of ideal)
  fatRightArm     Float
  fatLeftArm      Float
  fatTrunk        Float
  fatRightLeg     Float
  fatLeftLeg      Float

  // Research
  intracellularWater  Float
  extracellularWater  Float
  ecwRatio            Float
  bmr                 Integer
  waistHipRatio       Float
  visceralFatArea     Float
  smi                 Float
  phaseAngle          Float
  recCalories         Integer
  inbodyScore         Integer

  // Correction flag
  manuallyEdited  Boolean    @default(false)
  editedFields    Json?      // { "weight": true, "smm": true, ... }

  rawData         Json       // Full extracted JSON from Claude
  createdAt       DateTime   @default(now())

  plan            AiPlan?
}

model AiPlan {
  id          String     @id @default(uuid())
  userId      String
  user        User       @relation(fields: [userId], references: [id])
  scanId      String     @unique
  scan        InBodyScan @relation(fields: [scanId], references: [id])
  isActive    Boolean    @default(true)

  // Plan data (full Claude output)
  analysisJson  Json     // priorities, strengths, alerts, delta summary
  nutritionJson Json     // meals, macros, hydration, supplements
  programJson   Json     // weeklyStructure, phases, nextScanTargets

  createdAt   DateTime   @default(now())
}

model CalorieEntry {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  date      DateTime @db.Date
  entered   Integer  // manually entered calories
  target    Integer  // from InBody rec calories
  createdAt DateTime @default(now())

  @@unique([userId, date])
}

model FoodPreference {
  id             String   @id @default(uuid())
  userId         String
  user           User     @relation(fields: [userId], references: [id])
  mealSlot       String   // "breakfast_item_1", "lunch_item_2", etc.
  replacedFood   String
  chosenFood     String
  createdAt      DateTime @default(now())
}

model WorkoutSession {
  id           String       @id @default(uuid())
  userId       String
  user         User         @relation(fields: [userId], references: [id])
  planId       String?      // optional — links to active AI plan
  sessionName  String
  sessionDate  DateTime     @db.Date
  startTime    DateTime?
  endTime      DateTime?
  durationMin  Integer?
  totalVolume  Float?       // kg × reps summed across all sets
  notes        String?
  isManual     Boolean      @default(false) // true = added retrospectively
  sets         SessionSet[]
  createdAt    DateTime     @default(now())
}

model SessionSet {
  id            String         @id @default(uuid())
  sessionId     String
  session       WorkoutSession @relation(fields: [sessionId], references: [id])
  exerciseName  String
  setNumber     Integer
  repsCompleted Integer
  repsTarget    Integer?
  weightKg      Float?
  isPR          Boolean        @default(false)
  createdAt     DateTime       @default(now())
}
```

---

## 3. Claude API — Two Calls Per Scan

### Call 1 — Extract InBody Data (Vision)

```typescript
// apps/api/src/services/claude/extractScan.ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function extractInBodyData(imageBase64: string): Promise<InBodyScan> {
  const response = await client.messages.create({
    model: "claude-opus-4-5",
    max_tokens: 2000,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: "image/jpeg", data: imageBase64 },
          },
          {
            type: "text",
            text: EXTRACT_PROMPT, // see prompts.ts below
          },
        ],
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  // Strip any accidental markdown fences
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean) as InBodyScan;
}
```

### Call 2 — Generate Personalised Plan

```typescript
// apps/api/src/services/claude/generatePlan.ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function generatePlan(
  scan: InBodyScan,
  delta?: ScanDelta
): Promise<PersonalisedPlan> {
  const response = await client.messages.create({
    model: "claude-opus-4-5",
    max_tokens: 4000,
    messages: [
      {
        role: "user",
        content: buildPlanPrompt(scan, delta), // see prompts.ts
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean) as PersonalisedPlan;
}
```

### Prompt Templates

```typescript
// apps/api/src/services/claude/prompts.ts

export const EXTRACT_PROMPT = `
You are reading an InBody 770 body composition result sheet.
Extract every number on the page precisely.
Return ONLY valid JSON — no explanation, no markdown, no extra text.

Schema:
{
  "scanDate": "YYYY-MM-DD",
  "scanTime": "HH:MM",
  "biometrics": { "height": number, "age": number, "gender": "male" | "female" },
  "composition": {
    "weight": number, "totalBodyWater": number, "protein": number,
    "minerals": number, "bodyFatMass": number, "softLeanMass": number,
    "fatFreeMass": number, "bodyCellMass": number,
    "skeletalMuscleMass": number, "percentBodyFat": number, "bmi": number
  },
  "targetControl": {
    "targetWeight": number, "weightControl": number,
    "fatControl": number, "muscleControl": number
  },
  "segmentalLean": {
    "rightArm":  { "kg": number, "percent": number },
    "leftArm":   { "kg": number, "percent": number },
    "trunk":     { "kg": number, "percent": number },
    "rightLeg":  { "kg": number, "percent": number },
    "leftLeg":   { "kg": number, "percent": number }
  },
  "segmentalFat": {
    "rightArm":  { "kg": number, "percent": number },
    "leftArm":   { "kg": number, "percent": number },
    "trunk":     { "kg": number, "percent": number },
    "rightLeg":  { "kg": number, "percent": number },
    "leftLeg":   { "kg": number, "percent": number }
  },
  "research": {
    "intracellularWater": number, "extracellularWater": number,
    "ecwRatio": number, "basalMetabolicRate": number,
    "waistHipRatio": number, "visceralFatArea": number,
    "skeletalMuscleIndex": number, "phaseAngle": number,
    "recommendedCalorieIntake": number
  },
  "inbodyScore": number
}
`;

export function buildPlanPrompt(scan: InBodyScan, delta?: ScanDelta): string {
  return `
You are an expert personal trainer and sports nutritionist.
Generate a complete personalised plan based on this InBody 770 scan.

SCAN DATA:
${JSON.stringify(scan, null, 2)}

${delta ? `PROGRESS SINCE LAST SCAN (${delta.daysBetween} days ago):
${JSON.stringify(delta, null, 2)}` : "First scan — establish baseline plan."}

Rules:
- Prioritise training volume on segments with lowest segmental fat % vs ideal
- Protein = 2.2g × body weight kg
- Use InBody recommended calorie intake for calorie target
- Program must be 5 days/week with 2 rest days
- Weekly schedule: Arms get 3 sessions if segmental fat < 70%
- Nutrition: 5 meals — Breakfast, Lunch, Snack, Post-Workout, Dinner
- Post-Workout meal: flag as critical timing window (within 30 min)
- Rest days: include active recovery suggestions
- Return ONLY valid JSON, no extra text, no markdown.

Schema:
{
  "analysis": {
    "summary": string,
    "inbodyScoreContext": string,
    "priorities": [
      { "rank": number, "area": string, "metric": string,
        "reason": string, "action": string }
    ],
    "strengths": string[],
    "alerts": string[]
  },
  "nutrition": {
    "dailyCalories": number,
    "macros": { "protein": number, "carbs": number, "fats": number },
    "proteinPerKg": number,
    "phase": "lean bulk" | "cut" | "maintenance" | "recomp",
    "hydrationLitres": number,
    "supplements": string[],
    "meals": [
      {
        "slot": "breakfast" | "lunch" | "snack" | "post_workout" | "dinner",
        "name": string,
        "targetCalories": number,
        "isCritical": boolean,
        "foods": [
          {
            "item": string, "amount": string, "calories": number,
            "proteinG": number, "note": string,
            "swapOptions": [
              { "item": string, "amount": string, "calories": number, "proteinG": number }
            ]
          }
        ]
      }
    ]
  },
  "program": {
    "weeklyStructure": [
      {
        "day": "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday",
        "isRest": boolean,
        "sessionName": string,
        "focusArea": string,
        "estimatedMinutes": number,
        "restDaySuggestion": string | null,
        "exercises": [
          {
            "name": string, "sets": number, "reps": string,
            "intensityPercent1RM": number, "restSeconds": number,
            "primaryMuscles": string[],
            "formCue": string,
            "priorityTag": "priority" | "build" | "maintain",
            "priorityReason": string
          }
        ]
      }
    ],
    "phases": [
      {
        "phase": number, "name": string,
        "weekStart": number, "weekEnd": number,
        "description": string, "intensityRange": string
      }
    ],
    "nextScanTargets": {
      "weight": number, "smm": number, "pbf": number,
      "armSegmentalFat": number, "legSegmentalFat": number,
      "timelineWeeks": number
    }
  }
}
`;
}
```

---

## 4. API Routes

```typescript
// apps/api/src/routes/scan.ts

import { Router } from "express";
import multer from "multer";
import { extractInBodyData } from "@/services/claude/extractScan";
import { generatePlan } from "@/services/claude/generatePlan";
import { buildDelta } from "@/services/scanParser";
import { db } from "@/db/client";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// POST /scan/upload
router.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const userId = req.user.id;
    const imageBase64 = req.file!.buffer.toString("base64");

    // 1. Claude reads the InBody photo
    const extracted = await extractInBodyData(imageBase64);

    // 2. Get previous scan for delta
    const previousScan = await db.inBodyScan.findFirst({
      where: { userId },
      orderBy: { scanDate: "desc" },
    });

    const delta = previousScan ? buildDelta(extracted, previousScan) : null;

    // 3. Claude generates full plan
    const plan = await generatePlan(extracted, delta ?? undefined);

    // 4. Save scan
    const savedScan = await db.inBodyScan.create({
      data: {
        userId,
        scanDate: new Date(extracted.scanDate),
        weight: extracted.composition.weight,
        totalBodyWater: extracted.composition.totalBodyWater,
        protein: extracted.composition.protein,
        minerals: extracted.composition.minerals,
        bodyFatMass: extracted.composition.bodyFatMass,
        softLeanMass: extracted.composition.softLeanMass,
        fatFreeMass: extracted.composition.fatFreeMass,
        bodyCellMass: extracted.composition.bodyCellMass,
        smm: extracted.composition.skeletalMuscleMass,
        pbf: extracted.composition.percentBodyFat,
        bmi: extracted.composition.bmi,
        targetWeight: extracted.targetControl.targetWeight,
        weightControl: extracted.targetControl.weightControl,
        fatControl: extracted.targetControl.fatControl,
        muscleControl: extracted.targetControl.muscleControl,
        leanRightArm: extracted.segmentalLean.rightArm.percent,
        leanLeftArm: extracted.segmentalLean.leftArm.percent,
        leanTrunk: extracted.segmentalLean.trunk.percent,
        leanRightLeg: extracted.segmentalLean.rightLeg.percent,
        leanLeftLeg: extracted.segmentalLean.leftLeg.percent,
        fatRightArm: extracted.segmentalFat.rightArm.percent,
        fatLeftArm: extracted.segmentalFat.leftArm.percent,
        fatTrunk: extracted.segmentalFat.trunk.percent,
        fatRightLeg: extracted.segmentalFat.rightLeg.percent,
        fatLeftLeg: extracted.segmentalFat.leftLeg.percent,
        intracellularWater: extracted.research.intracellularWater,
        extracellularWater: extracted.research.extracellularWater,
        ecwRatio: extracted.research.ecwRatio,
        bmr: extracted.research.basalMetabolicRate,
        waistHipRatio: extracted.research.waistHipRatio,
        visceralFatArea: extracted.research.visceralFatArea,
        smi: extracted.research.skeletalMuscleIndex,
        phaseAngle: extracted.research.phaseAngle,
        recCalories: extracted.research.recommendedCalorieIntake,
        inbodyScore: extracted.inbodyScore,
        rawData: extracted,
      },
    });

    // 5. Deactivate old plan, create new
    await db.aiPlan.updateMany({ where: { userId, isActive: true }, data: { isActive: false } });
    const savedPlan = await db.aiPlan.create({
      data: {
        userId,
        scanId: savedScan.id,
        analysisJson: plan.analysis,
        nutritionJson: plan.nutrition,
        programJson: plan.program,
        isActive: true,
      },
    });

    // 6. Schedule 2-week scan reminder notification
    await scheduleScanReminder(userId, 14);

    res.json({ scan: savedScan, plan: savedPlan, delta });
  } catch (err: any) {
    res.status(500).json({ error: "Scan processing failed", detail: err.message });
  }
});

// PATCH /scan/:id/correct — manual field correction
router.patch("/:id/correct", async (req, res) => {
  const { corrections } = req.body; // { "weight": 71.5, "smm": 34.9 }
  const scan = await db.inBodyScan.update({
    where: { id: req.params.id, userId: req.user.id },
    data: {
      ...corrections,
      manuallyEdited: true,
      editedFields: corrections,
    },
  });
  // Re-trigger plan generation with corrected data
  // (async background job — return immediately)
  triggerPlanRegeneration(req.user.id, scan.id);
  res.json({ scan });
});

// GET /scan/history
router.get("/history", async (req, res) => {
  const scans = await db.inBodyScan.findMany({
    where: { userId: req.user.id },
    orderBy: { scanDate: "desc" },
    take: 30,
  });
  res.json(scans);
});

export default router;
```

```typescript
// apps/api/src/routes/session.ts

import { Router } from "express";
import { db } from "@/db/client";

const router = Router();

// POST /session — save completed workout session
router.post("/", async (req, res) => {
  const userId = req.user.id;
  const { sessionName, sessionDate, startTime, endTime, durationMin, notes, exercises, isManual } = req.body;

  // Calculate total volume: sum of (weightKg × repsCompleted) per set
  let totalVolume = 0;
  const allSets: any[] = [];

  for (const ex of exercises) {
    for (const set of ex.sets) {
      const vol = (set.weightKg || 0) * (set.repsCompleted || 0);
      totalVolume += vol;
      allSets.push({
        exerciseName: ex.name,
        setNumber: set.setNumber,
        repsCompleted: set.repsCompleted,
        repsTarget: set.repsTarget,
        weightKg: set.weightKg,
      });
    }
  }

  // Detect PRs — compare against previous best for each exercise
  const prChecked = await detectPRs(userId, allSets);

  const session = await db.workoutSession.create({
    data: {
      userId,
      sessionName,
      sessionDate: new Date(sessionDate),
      startTime: startTime ? new Date(startTime) : null,
      endTime: endTime ? new Date(endTime) : null,
      durationMin,
      totalVolume,
      notes,
      isManual: isManual || false,
      sets: { create: prChecked },
    },
    include: { sets: true },
  });

  res.json(session);
});

// GET /session/log — full workout history
router.get("/log", async (req, res) => {
  const { limit = 20, offset = 0 } = req.query;
  const sessions = await db.workoutSession.findMany({
    where: { userId: req.user.id },
    orderBy: { sessionDate: "desc" },
    take: Number(limit),
    skip: Number(offset),
    include: { sets: true },
  });

  // Compute summary stats
  const allSessions = await db.workoutSession.findMany({ where: { userId: req.user.id } });
  const totalVolume = allSessions.reduce((sum, s) => sum + (s.totalVolume || 0), 0);
  const avgDuration = allSessions.reduce((sum, s) => sum + (s.durationMin || 0), 0) / allSessions.length;
  const streak = computeStreak(allSessions);

  res.json({
    sessions,
    stats: {
      totalSessions: allSessions.length,
      totalVolumeAllTime: totalVolume,
      avgDurationMin: Math.round(avgDuration),
      currentStreak: streak.current,
      bestStreak: streak.best,
    },
  });
});

export default router;
```

---

## 5. Mobile — Key Screens

### Screen 1 — Dashboard

```typescript
// apps/mobile/app/(tabs)/dashboard.tsx
import { ScrollView, View, Text } from "react-native";
import { useScanStore } from "@/store/scanStore";
import { usePlanStore } from "@/store/planStore";
import { KpiTile } from "@/components/ui/KpiTile";
import { ProgressChart } from "@/components/ui/ProgressChart";
import { CalorieWidget } from "@/components/ui/CalorieWidget";
import { FocusMap } from "@/components/ui/FocusMap";
import { TodaySession } from "@/components/program/DayCard";

export default function Dashboard() {
  const { latestScan, scanHistory } = useScanStore();
  const { activePlan } = usePlanStore();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.greeting}>Hey Rey 👋</Text>
      <Text style={styles.sub}>
        Last scan {latestScan?.scanDate} · Target weight {latestScan?.targetWeight} kg
      </Text>

      {/* 4 KPI Tiles */}
      <View style={styles.kpiGrid}>
        <KpiTile label="InBody Score" value={`${latestScan?.inbodyScore}/100`} color="primary" />
        <KpiTile label="Weight" value={`${latestScan?.weight} kg`} sub={`→ ${latestScan?.targetWeight} kg`} />
        <KpiTile label="Muscle Mass" value={`${latestScan?.smm} kg`} sub={`+${latestScan?.muscleControl} kg needed`} />
        <KpiTile label="Body Fat" value={`${latestScan?.pbf}%`} color="success" />
      </View>

      {/* Daily Calorie Widget */}
      <CalorieWidget
        target={latestScan?.recCalories}
        date={new Date()}
      />

      {/* Progress Chart — weight, SMM, PBF over scan history */}
      <ProgressChart
        data={scanHistory}
        metrics={["weight", "smm", "pbf"]}
      />

      {/* Focus Map — segmental bars */}
      <FocusMap scan={latestScan} />

      {/* Today's session shortcut */}
      <TodaySession
        plan={activePlan}
        onPress={() => router.push("/session/entry")}
      />
    </ScrollView>
  );
}
```

### Screen 2 — Scan Upload & Analysis

```typescript
// apps/mobile/app/(tabs)/scan.tsx

export default function ScanScreen() {
  const { uploadScan, isProcessing, latestScan, previousScan } = useInBodyScan();

  const handlePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.92, base64: false });
    if (!result.canceled) {
      const formData = new FormData();
      formData.append("image", { uri: result.assets[0].uri, type: "image/jpeg", name: "scan.jpg" } as any);
      await uploadScan(formData);
    }
  };

  return (
    <ScrollView>
      {/* Upload trigger */}
      <Pressable onPress={handlePhoto} style={styles.uploadZone}>
        {isProcessing
          ? <ProcessingState />   // spinner + "AI is reading your scan..."
          : <UploadPrompt />      // camera icon + instruction
        }
      </Pressable>

      {latestScan && (
        <>
          {/* Delta comparison if previous scan exists */}
          {previousScan && <DeltaComparison current={latestScan} previous={previousScan} />}

          {/* Full scan result with editable fields */}
          <ScanResult scan={latestScan} onCorrect={(field, value) => correctField(latestScan.id, field, value)} />

          {/* AI analysis block */}
          <AnalysisBlock plan={activePlan} />
        </>
      )}
    </ScrollView>
  );
}
```

### Screen 6A — Workout Session Entry

```typescript
// apps/mobile/app/session/entry.tsx

export default function SessionEntry() {
  const { todaySession } = useProgram();
  const [exercises, setExercises] = useState<ExerciseEntry[]>(
    todaySession?.exercises.map(e => ({
      name: e.name,
      sets: [{ setNumber: 1, repsCompleted: 0, repsTarget: e.reps, weightKg: 0 }]
    })) || []
  );

  const addSet = (exerciseIndex: number) => {
    const updated = [...exercises];
    const prev = updated[exerciseIndex].sets;
    updated[exerciseIndex].sets.push({
      setNumber: prev.length + 1,
      repsCompleted: 0,
      repsTarget: prev[0].repsTarget,
      weightKg: prev[prev.length - 1].weightKg, // copy last weight
    });
    setExercises(updated);
  };

  const saveSession = async () => {
    await submitSession({
      sessionName: todaySession?.sessionName || "Manual Session",
      sessionDate: new Date().toISOString(),
      durationMin,
      notes,
      exercises,
    });
    router.push("/session/log");
  };

  return (
    <ScrollView>
      <Text style={styles.title}>{todaySession?.sessionName || "Log Workout"}</Text>

      {exercises.map((ex, i) => (
        <View key={i} style={styles.exerciseBlock}>
          <Text style={styles.exerciseName}>{ex.name}</Text>
          {ex.sets.map((set, j) => (
            <ExerciseSetRow
              key={j}
              set={set}
              onChange={(field, val) => updateSet(i, j, field, val)}
            />
          ))}
          <Pressable onPress={() => addSet(i)}>
            <Text style={styles.addSet}>+ Add Set</Text>
          </Pressable>
        </View>
      ))}

      <Pressable onPress={() => addExercise()}>
        <Text style={styles.addExercise}>+ Add Exercise</Text>
      </Pressable>

      <TextInput
        placeholder="Session notes (optional)"
        value={notes}
        onChangeText={setNotes}
        style={styles.notes}
        multiline
      />

      <Pressable onPress={saveSession} style={styles.saveBtn}>
        <Text style={styles.saveBtnText}>Save Workout →</Text>
      </Pressable>
    </ScrollView>
  );
}
```

---

## 6. Push Notifications

```typescript
// apps/mobile/lib/notifications.ts
import * as Notifications from "expo-notifications";

export const NOTIFICATION_TYPES = {
  TRAINING_REMINDER:  "training_reminder",
  REST_DAY:           "rest_day",
  SCAN_REMINDER:      "scan_reminder",
  STREAK_ALERT:       "streak_alert",
  MILESTONE:          "milestone",
} as const;

// Schedule all weekly training notifications from the active program
export async function scheduleWeeklyNotifications(program: WeeklyProgram) {
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const day of program.weeklyStructure) {
    const weekday = dayNameToWeekday(day.day); // 1=Mon, 7=Sun

    if (!day.isRest) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Time to train 💪",
          body: `Today: ${day.sessionName} — ${day.focusArea} · Est. ${day.estimatedMinutes} min`,
          data: { type: NOTIFICATION_TYPES.TRAINING_REMINDER },
        },
        trigger: { weekday, hour: 8, minute: 0, repeats: true },
      });
    } else {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Rest day 🧘",
          body: day.restDaySuggestion || "Light walk or stretching recommended.",
          data: { type: NOTIFICATION_TYPES.REST_DAY },
        },
        trigger: { weekday, hour: 9, minute: 0, repeats: true },
      });
    }
  }
}

// Schedule scan reminder 2 weeks after upload
export async function scheduleScanReminder() {
  const triggerDate = new Date();
  triggerDate.setDate(triggerDate.getDate() + 13);
  triggerDate.setHours(9, 0, 0, 0);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Time for your InBody scan 📋",
      body: "It's been 2 weeks. Photograph your result and update your plan.",
      data: { type: NOTIFICATION_TYPES.SCAN_REMINDER },
    },
    trigger: { date: triggerDate },
  });
}
```

---

## 7. Shared TypeScript Types

```typescript
// packages/types/InBodyScan.ts

export interface InBodyScan {
  id: string;
  scanDate: string;
  biometrics: { height: number; age: number; gender: "male" | "female" };
  composition: {
    weight: number; totalBodyWater: number; protein: number;
    minerals: number; bodyFatMass: number; softLeanMass: number;
    fatFreeMass: number; bodyCellMass: number;
    skeletalMuscleMass: number; percentBodyFat: number; bmi: number;
  };
  targetControl: {
    targetWeight: number; weightControl: number;
    fatControl: number; muscleControl: number;
  };
  segmentalLean: SegmentalData;
  segmentalFat: SegmentalData;
  research: {
    intracellularWater: number; extracellularWater: number;
    ecwRatio: number; basalMetabolicRate: number;
    waistHipRatio: number; visceralFatArea: number;
    skeletalMuscleIndex: number; phaseAngle: number;
    recommendedCalorieIntake: number;
  };
  inbodyScore: number;
  manuallyEdited?: boolean;
  editedFields?: Record<string, boolean>;
}

export interface SegmentalData {
  rightArm: { kg: number; percent: number };
  leftArm:  { kg: number; percent: number };
  trunk:    { kg: number; percent: number };
  rightLeg: { kg: number; percent: number };
  leftLeg:  { kg: number; percent: number };
}

export interface ScanDelta {
  daysBetween: number;
  weightDelta: number;
  smmDelta: number;
  bfmDelta: number;
  pbfDelta: number;
  scoreDelta: number;
  segmentalChanges: {
    rightArm: { leanDelta: number; fatDelta: number };
    leftArm:  { leanDelta: number; fatDelta: number };
    trunk:    { leanDelta: number; fatDelta: number };
    rightLeg: { leanDelta: number; fatDelta: number };
    leftLeg:  { leanDelta: number; fatDelta: number };
  };
}
```

```typescript
// packages/types/WorkoutSession.ts

export interface WorkoutSession {
  id: string;
  sessionName: string;
  sessionDate: string;
  startTime?: string;
  endTime?: string;
  durationMin?: number;
  totalVolume?: number;
  notes?: string;
  isManual: boolean;
  sets: SessionSet[];
}

export interface SessionSet {
  exerciseName: string;
  setNumber: number;
  repsCompleted: number;
  repsTarget?: number;
  weightKg?: number;
  isPR: boolean;
}

export interface ExerciseEntry {
  name: string;
  sets: {
    setNumber: number;
    repsCompleted: number;
    repsTarget?: number;
    weightKg?: number;
  }[];
}
```

---

## 8. Environment Variables

```bash
# apps/api/.env
ANTHROPIC_API_KEY=sk-ant-...
DATABASE_URL=postgresql://user:pass@localhost:5432/fitcore
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=...
JWT_SECRET=...
PORT=3000

# apps/mobile/.env
EXPO_PUBLIC_API_URL=http://localhost:3000        # dev
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## 9. Dependencies

```json
{
  "mobile": {
    "expo": "~52.0.0",
    "expo-router": "~4.0.0",
    "expo-image-picker": "~15.0.0",
    "expo-notifications": "~0.28.0",
    "nativewind": "^4.0.0",
    "zustand": "^5.0.0",
    "@tanstack/react-query": "^5.0.0",
    "@supabase/supabase-js": "^2.0.0",
    "react-native-gifted-charts": "^1.4.0",
    "axios": "^1.6.0"
  },
  "api": {
    "@anthropic-ai/sdk": "^0.32.0",
    "express": "^4.18.0",
    "@prisma/client": "^5.0.0",
    "prisma": "^5.0.0",
    "multer": "^1.4.5",
    "zod": "^3.22.0",
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3"
  }
}
```

---

## 10. Build Phases

### Phase 1 — Foundation (Week 1–2)
- [ ] Monorepo setup (Turborepo)
- [ ] Expo project with Expo Router tabs
- [ ] Supabase auth (email login)
- [ ] Express API boilerplate + JWT middleware
- [ ] PostgreSQL + Prisma schema + migrations
- [ ] Shared types package

### Phase 2 — Scan Core (Week 3–4)
- [ ] Scan upload endpoint with Multer
- [ ] Claude Call 1: extract InBody data from photo
- [ ] Save scan to database
- [ ] Display raw scan results on mobile (Screen 2)
- [ ] Manual correction (EditableField component)
- [ ] Scan history list

### Phase 3 — AI Plan Generation (Week 5–6)
- [ ] Claude Call 2: generate personalised plan
- [ ] Delta comparison logic (scanParser.ts)
- [ ] Save plan to database
- [ ] Dashboard screen — KPIs, focus map (Screen 1)
- [ ] Progress chart component
- [ ] Calorie widget (target vs. manual entry)

### Phase 4 — Nutrition + Program (Week 7–8)
- [ ] Nutrition plan screen with 5 meals (Screen 3)
- [ ] Food swap bottom sheet
- [ ] Program screen — weekly calendar + phases (Screen 4)
- [ ] Rest day suggestion content
- [ ] Exercise pool screen — search + filter + substitutes (Screen 5)

### Phase 5 — Workout Session Entry + Log (Week 9–10)
- [ ] Session entry form — exercises, sets, reps, weight (Screen 6A)
- [ ] Save session to database
- [ ] PR detection logic
- [ ] Workout log history view (Screen 6B)
- [ ] Calendar heatmap component
- [ ] Weekly/monthly volume charts
- [ ] Manual add-past-session flow

### Phase 6 — Notifications + Polish (Week 11–12)
- [ ] Expo push notification setup
- [ ] Schedule training day notifications from program
- [ ] 2-week scan reminder scheduler
- [ ] Streak alert notification
- [ ] Milestone notifications (every 10 sessions)
- [ ] Error handling + loading states throughout
- [ ] TestFlight (iOS) + Google Play internal test (Android)


---

## 11. Implementation Notes

- Claude’s vision API accepts images by base64, URL, or Files API `file_id`, and Anthropic recommends putting images before text in the prompt for best results; using the Files API is better if you will reuse images across turns because it avoids resending the full image bytes every time. [web:23][page:2]
- Expo notifications support scheduled local notifications and push tokens, but push notifications require a real device and a development build or release build for full testing; Expo Go does not support Android push notifications from SDK 53 onward. [web:28][page:1]
- Prisma relations in this plan use standard foreign-key backed one-to-many and one-to-one model relationships, which matches Prisma’s documented relation model. [web:32]

## 12. Build Order for Claude Code

Use Claude Code in this order so implementation stays stable and testable:

1. Create the monorepo, Expo app, Express API, Prisma schema, and shared types.
2. Implement auth, API client wiring, and basic tab navigation.
3. Build scan upload end-to-end: mobile upload → backend parse → DB save → scan history screen.
4. Add manual correction flow and plan regeneration job.
5. Build the Dashboard from persisted scan + plan data.
6. Add Nutrition, Program, and Exercise Pool screens.
7. Add Workout Session Entry + Log with PR detection and charts.
8. Add notifications last, because they depend on the final program structure and device setup. [page:1][web:23][web:32]
