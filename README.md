# DivyaPath AI

DivyaPath AI is a full-stack spiritual platform focused on temple discovery, pilgrimage planning, mantra learning, and AI-assisted devotional experiences.

The repository is organized as a pnpm monorepo with:

- a React + Vite frontend
- an Express API server
- a PostgreSQL + Drizzle database package
- generated API client and schema packages from OpenAPI

## Features

- Temple discovery with search, filtering, and detail pages
- Pilgrimage planning and tracking
- Mantra library with Sanskrit text, transliteration, meaning, and benefits
- AI spiritual assistant with streaming chat responses
- AI devotional story generation
- AI spiritual art generation
- User profile dashboard
- Admin stats dashboard

## Tech stack

- Node.js 24
- TypeScript 5.9
- pnpm workspaces
- React 19
- Vite
- TanStack Query
- wouter
- Express 5
- PostgreSQL
- Drizzle ORM
- OpenAPI + Orval code generation
- NVIDIA-hosted inference endpoints for text and image generation

## Repository layout

```text
artifacts/
  api-server/       Express backend
  divyapath/        React frontend
  mockup-sandbox/   UI sandbox

lib/
  api-client-react/ Generated React Query API hooks
  api-spec/         OpenAPI source
  api-zod/          Generated Zod schemas
  db/               Drizzle schema and DB client
  integrations-*/   Shared AI/audio integration helpers

scripts/
  utility workspace scripts
```

## Main applications

- Frontend: `artifacts/divyapath`
- API server: `artifacts/api-server`
- Database schema: `lib/db`

## Requirements

- Node.js 24+
- pnpm 11+ via Corepack or a global pnpm install
- PostgreSQL database

## Environment variables

Create a `.env` file at the repository root. A starter template is provided in `.env.example`.

Required:

```env
PORT=8080
DATABASE_URL=postgresql://user:password@host:5432/divyapath
SESSION_SECRET=replace-with-a-long-secret

NVIDIA_API_KEY=replace-with-your-text-api-key
NVIDIA_TEXT_MODEL=meta/llama-3.1-8b-instruct
NVIDIA_IMAGE_API_KEY=replace-with-your-image-api-key
```

Notes:

- `NVIDIA_API_KEY` is used for chat and story generation through NVIDIA's OpenAI-compatible chat endpoint.
- `NVIDIA_IMAGE_API_KEY` is used for image generation.
- If `NVIDIA_API_KEY` is not set, the backend still supports `OPENAI_API_KEY` as a fallback for text generation.

## Install

If `pnpm` is not installed globally, use Corepack:

```bash
corepack enable
corepack pnpm install
```

If `pnpm` is already installed:

```bash
pnpm install
```

## Run locally

Start the API server:

```bash
corepack pnpm --filter @workspace/api-server run dev
```

Start the frontend:

```bash
corepack pnpm --filter @workspace/divyapath run dev
```

Default development ports:

- API server: `http://localhost:8080`
- Frontend: `http://localhost:19642`

## Build

Run workspace typecheck:

```bash
corepack pnpm run typecheck
```

Build everything:

```bash
corepack pnpm run build
```

## Database

Push schema changes in development:

```bash
corepack pnpm --filter @workspace/db run push
```

## API contract and code generation

The OpenAPI source of truth is:

- `lib/api-spec/openapi.yaml`

Regenerate typed schemas and hooks after changing the API spec:

```bash
corepack pnpm --filter @workspace/api-spec run codegen
```

Generated outputs:

- `lib/api-client-react/src/generated`
- `lib/api-zod/src/generated`

## Key implementation details

- Auth uses JWT bearer tokens stored in the browser under `divyapath_token`
- The AI chat stream uses SSE
- Chat and story generation use the NVIDIA text endpoint
- Art generation uses the NVIDIA image endpoint
- Database models are defined in `lib/db/src/schema`

## Important paths

- Frontend router: `artifacts/divyapath/src/AppRouter.tsx`
- API app: `artifacts/api-server/src/app.ts`
- API routes: `artifacts/api-server/src/routes`
- AI provider abstraction: `artifacts/api-server/src/lib/ai-provider.ts`
- DB schema: `lib/db/src/schema`

## Current status

This repository has real end-to-end implementation for the main product modules, but some features are still partial or placeholder-level:

- admin management views are incomplete
- chanting/voice features are not fully implemented in the main product flow
- some UI flows are lighter than the original product vision

## License

MIT
