# SPEC.md — FitCore Product Specification
Version: 1.1 | Last updated: Apr 09, 2026

---

## What This App Does

FitCore is a personal training app where the primary data input is an InBody 770 scan result photo.
The user photographs their InBody printout every 2 weeks. Kimi AI reads every metric and generates
a personalised nutrition plan and training program. The user logs workouts manually after each session.

---

## Users
Single user (self-directed training). No coach or multi-user mode in v1.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native — Expo Router |
| API | Node.js + Express |
| ORM | Prisma |
| Database | PostgreSQL (hosted on Supabase) |
| Auth | Supabase Auth (email/password) — mobile signs in directly; API verifies Supabase JWT |
| AI Provider | Kimi Moonshot AI (moonshot-v1-32k for scan extraction, kimi-k2.6 for plan generation) |
| State — server | React Query |
| State — local | Zustand |
| Image upload | Multer (API) + expo-image-picker (mobile) |
| Notifications | Expo Notifications (local first, push token registered after core flows are stable) |

---

## AI Provider Contract

Two calls per scan upload. Both isolated in services/ai/:

**Call 1 — extractScan(imageBase64)**
- Model: moonshot-v1-32k (vision-capable)
- Input: base64 InBody photo
- Output: InBodyScan JSON (validated by Zod before DB write)

**Call 2 — generatePlan(scan, delta?)**
- Model: kimi-k2.6
- Input: InBodyScan JSON + optional ScanDelta
- Output: PersonalisedPlan JSON — analysis, nutrition (5 meals), program (7-day weekly + 3 phases)
- Validated by Zod before DB write
- Fail-fast: no fallback provider. Kimi errors surface as clear API errors.

---

## Database Models (Prisma)

User, InBodyScan, AiPlan, CalorieEntry, FoodPreference, WorkoutSession, SessionSet.
See apps/api/prisma/schema.prisma for full schema.
AiPlan.scanId is unique — one plan per scan. Previous plans are deactivated on new scan success.

---

## Screens (6 total)

### 1. Dashboard
- 4 KPI tiles: InBody score, weight vs target, SMM, body fat %
- Daily calorie widget: target (from InBody rec calories) vs manually entered number
- Progress chart: weight / SMM / PBF across scan history
- Focus map: segmental fat % bars per limb, colour-coded by priority
- Today's session shortcut → goes to session/entry

### 2. Scan & Analysis
- Upload InBody photo → Kimi reads → display full results
- Manual correction: tap any field to edit; flags manuallyEdited + triggers plan regeneration
- Delta comparison vs previous scan shown when available
- Photo is NOT stored — extracted data only

### 3. Nutrition Plan
- 5 meals: Breakfast, Lunch, Snack, Post-Workout (flagged critical), Dinner
- Each food item has a swap button → shows 2–3 alternatives with similar macros
- Hydration target from InBody total body water
- Reference plan only — no meal tick-off or food logging
- Updates when new scan uploaded

### 4. My Program
- Weekly calendar Mon–Sun with session cards
- Rest days include active recovery suggestions
- 10-week phase overview: Foundation (1–3), Hypertrophy (4–7), Intensity (8–10)
- Next scan targets block
- Fixed schedule — no adaptive weekly adjustment, no manual rescheduling

### 5. Exercise Pool
- Search bar + filter tabs (Arms / Legs / Push / Pull / Core / All)
- Priority tags: ⚡ Priority / Build / Maintain — from segmental scan data
- Each card: form cue, sets × reps, primary muscles
- Substitute button: 2–3 alternatives for same muscle group
- No custom exercises in v1

### 6. Workout Session Entry + Log

**6A — Session Entry**
- Pre-filled from today's program session
- Manual rows: exercise name, sets, reps completed, weight (kg)
- Add set / remove set / add exercise
- Optional notes field
- Save → writes to WorkoutSession + SessionSet tables

**6B — Workout Log**
- 4 KPI tiles: total sessions, monthly volume (kg), avg duration, current streak
- Calendar heatmap (colour by activity)
- Session list — tap to expand set-by-set
- Weekly/monthly volume charts
- Manual add-past-session with date picker
- PR auto-detection per exercise (🏆 if reps or weight beats previous best)

---

## Notifications (5 types)

| Type | Trigger |
|---|---|
| Training reminder | Each scheduled training day at 08:00 |
| Rest day | Scheduled rest days at 09:00 |
| Scan reminder | 13 days after last scan upload at 09:00 |
| Streak alert | End of training day if no session logged |
| Milestone | Every 10 sessions logged |

---

## Nutrition Calculation Rules
- Daily calories = InBody recommended calorie intake field
- Protein = 2.2g × body weight (kg)
- Post-workout meal flagged as critical timing window (within 30 min)
- Hydration target from total body water reading

---

## Program Generation Rules
- 5 training days + 2 rest days per week
- Segments with segmental fat % < 70% get 3 sessions per week (priority)
- 10-week structure across 3 phases
- Program regenerates on every new scan upload

---

## Scan Cycle
- Upload every 2 weeks
- Scan reminder notification fires on day 13
- Delta calculated vs most recent previous scan
- No photo storage — extracted JSON only

---

## What Is NOT in v1

Video tutorials, coach/multi-user mode, Apple Health sync,
adaptive weekly program, offline mode, social features,
barcode food scanner, AI chat.
