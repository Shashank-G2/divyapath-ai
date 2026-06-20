# DivyaPath AI

A full-stack Hindu temple discovery, pilgrimage planning, mantra library, and AI spiritual assistant platform for Indian devotees.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at /api)
- `pnpm --filter @workspace/divyapath run dev` — run the frontend (port 19642, proxied at /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `OPENAI_API_KEY` — OpenAI API key for AI features
- Required env: `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite + wouter routing + TanStack Query + shadcn/ui
- API: Express 5, JWT auth (jsonwebtoken + bcryptjs)
- DB: PostgreSQL + Drizzle ORM
- AI: OpenAI GPT-4o-mini (chat + story gen) + DALL-E 3 (art gen), SSE streaming for chat
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/api-client-react/src/generated/` — generated React Query hooks (from codegen)
- `lib/api-zod/src/generated/` — generated Zod schemas (from codegen)
- `lib/db/src/schema/` — Drizzle ORM schema files
- `artifacts/api-server/src/routes/` — all Express route handlers
- `artifacts/api-server/src/middlewares/auth.ts` — JWT auth middleware
- `artifacts/divyapath/src/pages/` — frontend pages (wouter routes)
- `artifacts/divyapath/src/index.css` — design tokens (saffron/gold/ivory theme)

## Architecture decisions

- JWT tokens stored in `localStorage` under key `divyapath_token`; included as Bearer in all API calls
- AI chat uses SSE streaming (raw fetch + ReadableStream, bypasses generated hooks) via `/api/openai/conversations/:id/messages`
- Story generation uses GPT-4o-mini; Art generation uses DALL-E 3
- Daily mantra rotates by day-of-year from mantras marked `is_daily=true`
- All API routes are under `/api` prefix (handled by the reverse proxy)

## Product

- **Temple Discovery** — Browse, search, filter 12+ famous Indian temples with details, ratings, and reviews
- **Pilgrimage Planner** — Create and track spiritual journeys (PLANNED/ONGOING/COMPLETED)
- **Mantra Library** — Searchable library of sacred mantras with Sanskrit, transliteration, meaning, benefits
- **AI Spiritual Chat (Gurudev)** — Streaming GPT-4o-mini chat with knowledge of Vedas, Gita, Puranas
- **Story Generator** — AI-generated devotional stories by deity and theme
- **Divine Art Generator** — DALL-E 3 art in Madhubani, Tanjore, Warli, Miniature styles
- **Profile Dashboard** — User stats, favorites, journey history
- **Night Prayer Mode** — Dark mode with deep navy/gold theme

## User preferences

- Use saffron (#FF6B00) as primary color, gold (#FFD700) as accent, ivory (#FFF8E7) backgrounds
- Sanskrit text should render with "Noto Sans Devanagari" font
- Do not use emojis in the UI; use Om ॐ and lotus symbols instead

## Gotchas

- After DB schema changes, always run `pnpm --filter @workspace/db run push`
- After OpenAPI spec changes, always run `pnpm --filter @workspace/api-spec run codegen`
- The conversations/messages tables use UUID PKs (not serial); they were recreated from scratch
- `useListArtworks`, `useListPilgrimages`, `useListStories` hooks take NO params arg — only options

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
