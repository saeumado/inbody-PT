# AGENTS.md

## Working style

### Plan before implementation
- For any non-trivial task, write a short plan before editing code.
- If the task becomes unclear or the plan stops making sense, pause and revise the plan.
- Prefer explicit plans over improvising.

### Favor simple solutions
- Choose the simplest approach that fully solves the problem.
- Minimize surface area and avoid unnecessary abstractions.
- Do not over-engineer.

### Fix nearby low-risk issues
- If you encounter a small, clearly related bug while working, fix it when the risk is low.
- Stay focused on the requested task and avoid unrelated refactors.

### Subagents
- Use subagents only when explicitly requested or when the task clearly benefits from parallel, scoped investigation.
- Keep each subagent narrowly scoped.
- Summarize findings clearly instead of returning noisy intermediate output.

## Execution rules

### Verify before declaring success
- Do not mark work complete until it has been verified.
- Run the most relevant checks before finishing:
  corepack pnpm -r typecheck
  corepack pnpm --filter @fitcore/api lint
  corepack pnpm --filter @fitcore/mobile lint
- Briefly report what was run and the result.

### Review standard
- Keep behavior aligned with the existing codebase unless the task requires a change.
- Prefer small, correct changes over broad risky edits.
- Before finishing, ask whether a strong reviewer would accept the change.

### AI provider rules
- Kimi Moonshot AI is the only LLM provider in v1.
- Never add a fallback to OpenAI or any other provider.
- All AI calls go through services/ai/client.ts only.
- If Kimi fails, return a clear provider-aware API error — do not swallow it.

### Schema and types
- All AI model output must be validated with Zod before any database write.
- Shared TypeScript types live in packages/types — do not duplicate them in apps.
- Do not change route response shapes without updating packages/types first.

## Project commands

### Setup
Install all dependencies from the monorepo root:
  corepack pnpm install

### Local development
Start the API (keep running in its own terminal):
  corepack pnpm --filter @fitcore/api dev

Start the mobile app (separate terminal):
  corepack pnpm --filter @fitcore/mobile start

Run database migration:
  corepack pnpm --filter @fitcore/api prisma migrate dev --name <migration-name>

Regenerate Prisma client after schema changes:
  corepack pnpm --filter @fitcore/api prisma:generate

### Quality checks
TypeScript check across all packages:
  corepack pnpm -r typecheck

Lint API:
  corepack pnpm --filter @fitcore/api lint

Lint mobile:
  corepack pnpm --filter @fitcore/mobile lint

## Repository map

fitcore/
├── apps/
│   ├── api/                        Express API — routes, services, Prisma
│   │   ├── src/
│   │   │   ├── routes/             scan.ts, plan.ts, session.ts, nutrition.ts, exercises.ts
│   │   │   ├── services/
│   │   │   │   ├── ai/             client.ts, extractScan.ts, generatePlan.ts, error.ts
│   │   │   │   ├── scanParser.ts   delta calculation between two scans
│   │   │   │   └── planRegenerator.ts
│   │   │   ├── middleware/         auth.ts (Supabase JWT), upload.ts (multer), errorHandler.ts
│   │   │   ├── env.ts              all env vars validated here — MOONSHOT_*, SUPABASE_*, DATABASE_URL
│   │   │   └── index.ts            Express app entry
│   │   └── prisma/
│   │       └── schema.prisma       7 models: User, InBodyScan, AiPlan, CalorieEntry,
│   │                               FoodPreference, WorkoutSession, SessionSet
│   └── mobile/                     Expo Router app
│       └── app/
│           ├── (auth)/             login.tsx, register.tsx
│           ├── (tabs)/             dashboard.tsx, scan.tsx, nutrition.tsx,
│           │                       program.tsx, pool.tsx
│           └── session/            entry.tsx, log.tsx
└── packages/
    └── types/                      Shared TS interfaces — source of truth for all data shapes

## Definition of done
- The requested problem is solved.
- The change is minimal and consistent with the codebase.
- corepack pnpm -r typecheck passes with no errors.
- Any important assumptions or limitations are stated clearly.
- AI provider is Kimi only — no OpenAI references remain.
