# FitCore

Greenfield monorepo for the FitCore mobile app and API.

## Workspaces

- `apps/mobile`: Expo Router mobile application
- `apps/api`: Express API with Prisma and Kimi Moonshot-backed scan processing
- `packages/types`: shared TypeScript types

## Getting Started

1. Enable pnpm through Corepack: `corepack prepare pnpm@10.11.1 --activate`
2. Install dependencies: `pnpm install`
3. Copy env examples:
   - `apps/api/.env.example` -> `apps/api/.env`
   - `apps/mobile/.env.example` -> `apps/mobile/.env`
4. Generate Prisma client: `pnpm --filter @fitcore/api prisma:generate`
5. Start local development:
   - API: `pnpm dev:api`
   - Mobile: `pnpm dev:mobile`

## Vertical Slice

The first implemented slice covers:

- Supabase email auth in mobile
- Protected API access with Supabase JWT verification
- InBody image upload
- Kimi extraction + plan generation with schema validation
- Scan persistence, history, manual correction, and active-plan dashboard data
