# StudySync AI

An AI-powered learning consistency coach. Tell Coach Nova what you want to master — it builds a personalized 5-day study plan, tracks your progress, and adapts when life gets in the way.

## What it does

- **Planner Agent** — generates a structured 5-day study plan from a single goal
- **Tracker Agent** — tracks completed days, streaks, and overall progress
- **Recovery Agent** — adjusts the plan when you miss a day, reducing difficulty and adding encouragement
- **Coach Nova** — delivers real-time motivational messages as you progress

## Stack

| Layer | Tech |
|---|---|
| Monorepo | pnpm workspaces |
| Frontend | React 19 + Vite + Tailwind CSS v4 + shadcn/ui |
| Backend | Express 5 + TypeScript |
| Database | PostgreSQL + Drizzle ORM |
| AI | OpenAI API |
| Validation | Zod (generated from OpenAPI spec via Orval) |
| Auth | Local credentials + OIDC (optional) |

## Project structure

```
.
├── artifacts/
│   ├── api-server/        # Express 5 API — study plans, auth, motivation
│   └── studysync-ai/      # React frontend — Coach Nova UI
├── lib/
│   ├── api-spec/          # OpenAPI 3.1 spec + Orval codegen config
│   ├── api-client-react/  # Generated React Query hooks
│   ├── api-zod/           # Generated Zod schemas
│   ├── db/                # Drizzle ORM schema + DB client
│   └── integrations-openai-ai-server/  # OpenAI client wrapper
├── scripts/               # Utility scripts
├── docker-compose.yml     # Full local stack (db + api + web)
└── .env.example           # Environment variable reference
```

## Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL 15+ (or use Docker)
- OpenAI API key

## Quick start (Docker)

```bash
cp .env.example .env
# fill in OPENAI_API_KEY and SESSION_SECRET in .env
docker compose up
```

Frontend: http://localhost:5173  
API: http://localhost:3000

## Local dev (without Docker)

```bash
# 1. Install deps
pnpm install

# 2. Copy and fill env
cp .env.example .env

# 3. Push DB schema
pnpm --filter @workspace/db run push

# 4. Start API (terminal 1)
pnpm --filter @workspace/api-server run dev

# 5. Start frontend (terminal 2)
pnpm --filter @workspace/studysync-ai run dev
```

Frontend proxies `/api/*` to `localhost:3000` automatically via Vite.

## Build

```bash
pnpm run build
```

API output: `artifacts/api-server/dist/index.mjs`  
Frontend output: `artifacts/studysync-ai/dist/public/`

## Environment variables

See `.env.example` for the full list. Key ones:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `OPENAI_API_KEY` | OpenAI API key |
| `SESSION_SECRET` | Secret for signing session cookies |
| `OIDC_ISSUER` | OIDC provider URL (optional, for SSO) |
| `OIDC_CLIENT_ID` | OIDC client ID (optional) |
| `OIDC_CLIENT_SECRET` | OIDC client secret (optional) |
| `PORT` | Server port (default: 3000 for API, 5173 for frontend) |

## API

Base path: `/api`

| Method | Path | Description |
|---|---|---|
| GET | `/api/healthz` | Health check |
| POST | `/api/study/generate` | Generate a 5-day study plan |
| POST | `/api/study/adjust` | Adjust plan after a missed day |
| POST | `/api/study/motivate` | Get a motivational message |
| POST | `/api/auth/login` | Local credential login |
| POST | `/api/auth/register` | Register new account |
| GET | `/api/auth/user` | Get current authenticated user |
| GET | `/api/login` | Begin OIDC login (optional SSO) |
| GET | `/api/logout` | Logout |

Full spec: [`lib/api-spec/openapi.yaml`](lib/api-spec/openapi.yaml)

## Codegen

After modifying the OpenAPI spec, regenerate client + Zod schemas:

```bash
pnpm --filter @workspace/api-spec run codegen
```

## Typecheck

```bash
# Always run from root — resolves cross-package references correctly
pnpm run typecheck
```
