<div align="center">

# AI Suite

### A Production-Grade AI Application Platform

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase)](https://supabase.com/)
[![Turborepo](https://img.shields.io/badge/Turborepo-2.0-EF4444?logo=turborepo)](https://turbo.build/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Three enterprise-quality AI applications in a single pnpm monorepo -- document intelligence, landing page generation, and a personal knowledge hub -- powered by OpenAI, Supabase pgvector, and a shared Python RAG microservice.

[Getting Started](#getting-started) | [Architecture](#architecture) | [Applications](#applications) | [Documentation](./docs/) | [Contributing](#contributing)

</div>

---

## Applications

| App                                  | Port   | Description                | Key Features                                           |
| ------------------------------------ | ------ | -------------------------- | ------------------------------------------------------ |
| **[ai-docs](./apps/ai-docs/)**       | `3000` | Document Search & Insights | Upload, chunk, embed, chat (RAG), AI insights          |
| **[ai-landing](./apps/ai-landing/)** | `3001` | Landing Page Generator     | AI copy, color palettes, pricing, HTML/Next.js export  |
| **[ai-brain](./apps/ai-brain/)**     | `3002` | Personal Knowledge Hub     | Markdown notes, auto-tags, semantic search, graph view |

<!-- Screenshots -->
<!-- ![Dashboard](docs/screenshots/ai-docs-dashboard.png) -->
<!-- ![Landing Generator](docs/screenshots/ai-landing-create.png) -->
<!-- ![Knowledge Graph](docs/screenshots/ai-brain-graph.png) -->

---

## Architecture

```
ai-suite/
├── apps/
│   ├── ai-docs/               # Next.js 14 -- Document intelligence
│   │   ├── src/app/           # App Router pages & API routes
│   │   ├── src/components/    # App-specific React components
│   │   ├── src/hooks/         # Custom React hooks
│   │   └── src/__tests__/     # Vitest unit tests
│   ├── ai-landing/            # Next.js 14 -- Landing page generator
│   │   ├── src/app/           # App Router pages & API routes
│   │   └── src/components/    # Renderer, layout
│   └── ai-brain/              # Next.js 14 -- Knowledge hub
│       ├── src/app/           # App Router pages & API routes
│       └── src/components/    # Graph view, markdown editor
├── packages/
│   ├── ui/                    # @repo/ui   -- Shared component library (17 components)
│   ├── utils/                 # @repo/utils -- Supabase, env validation, security
│   └── python-core/           # FastAPI microservice -- RAG, embeddings, chunking
├── e2e/                       # Playwright end-to-end tests
├── docs/                      # Architecture & developer documentation
├── supabase-schema.sql        # Database schema with RLS policies
├── turbo.json                 # Turborepo pipeline configuration
└── pnpm-workspace.yaml        # Monorepo workspace definition
```

### High-Level System Diagram

```mermaid
graph TB
    subgraph "Frontend -- Next.js 14"
        DOCS[ai-docs :3000]
        LAND[ai-landing :3001]
        BRAIN[ai-brain :3002]
    end

    subgraph "Shared Packages"
        UI["@repo/ui<br/>17 shadcn components"]
        UTILS["@repo/utils<br/>Supabase, env, security"]
    end

    subgraph "Backend -- Python"
        FASTAPI["FastAPI :8000<br/>Embeddings, RAG, Chunking"]
    end

    subgraph "Infrastructure"
        SUPA["Supabase<br/>PostgreSQL + pgvector + Auth"]
        OPENAI["OpenAI API<br/>GPT-4o-mini + Embeddings"]
    end

    DOCS --> UI
    DOCS --> UTILS
    LAND --> UI
    LAND --> UTILS
    BRAIN --> UI
    BRAIN --> UTILS

    DOCS --> FASTAPI
    BRAIN --> FASTAPI

    DOCS --> OPENAI
    LAND --> OPENAI
    BRAIN --> OPENAI

    FASTAPI --> SUPA
    FASTAPI --> OPENAI
    DOCS --> SUPA
    LAND --> SUPA
    BRAIN --> SUPA
```

---

## Tech Stack

| Layer          | Technology                                         |
| -------------- | -------------------------------------------------- |
| **Framework**  | Next.js 14 (App Router, Server Actions)            |
| **Language**   | TypeScript 5.3 (strict mode)                       |
| **Styling**    | Tailwind CSS 3.3 + shadcn/ui components            |
| **AI SDK**     | Vercel AI SDK 3.4 (streaming, structured output)   |
| **LLM**        | OpenAI GPT-4o-mini                                 |
| **Embeddings** | OpenAI text-embedding-3-small (1536 dimensions)    |
| **Database**   | Supabase PostgreSQL + pgvector                     |
| **Auth**       | Supabase Auth + NextAuth.js                        |
| **Backend**    | Python FastAPI (RAG pipeline, document processing) |
| **Monorepo**   | Turborepo 2.0 + pnpm 9 workspaces                  |
| **Testing**    | Vitest (unit) + Playwright (E2E)                   |
| **Quality**    | ESLint + Prettier + Husky + lint-staged            |

---

## Getting Started

### Prerequisites

| Requirement      | Version                    |
| ---------------- | -------------------------- |
| Node.js          | >= 18.0.0                  |
| pnpm             | >= 9.0.0                   |
| Python           | >= 3.10                    |
| Supabase project | pgvector extension enabled |
| OpenAI API key   | --                         |

### 1. Clone and Install

```bash
git clone https://github.com/your-username/ai-suite.git
cd ai-suite
pnpm install
```

### 2. Configure Environment Variables

```bash
cp env.template .env.local
```

Edit `.env.local`:

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
OPENAI_API_KEY=sk-your-openai-key
PYTHON_SERVICE_URL=http://localhost:8000
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
```

Copy `.env.local` into each app directory, or symlink them.

### 3. Set Up the Database

Run the full SQL script in your Supabase SQL Editor:

```bash
# File: supabase-schema.sql
# Contains: tables, RLS policies, vector search functions, indexes
```

### 4. Set Up the Python Service

```bash
cd packages/python-core
python -m venv venv

# Linux / macOS
source venv/bin/activate

# Windows
venv\Scripts\activate

pip install -r requirements.txt
```

Create `packages/python-core/.env`:

```
OPENAI_API_KEY=sk-your-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 5. Run Everything

```bash
# All three Next.js apps (via Turborepo)
pnpm dev

# Python microservice (separate terminal)
pnpm dev:python
```

### Run Individual Apps

```bash
pnpm dev:ai-docs       # http://localhost:3000
pnpm dev:ai-landing    # http://localhost:3001
pnpm dev:ai-brain      # http://localhost:3002
```

---

## Testing

```bash
# Unit tests (Vitest)
pnpm test

# End-to-end tests (Playwright)
pnpm test:e2e

# Type checking
pnpm type-check

# Lint
pnpm lint

# Format
pnpm format
pnpm format:check
```

---

## Building for Production

```bash
pnpm build
```

This runs `turbo build` across all workspaces, respecting dependency order.

---

## Deployment

### Next.js Apps (Vercel)

Each app deploys independently:

1. Connect the repository to Vercel.
2. Set **Root Directory** to `apps/ai-docs` (or `ai-landing`, `ai-brain`).
3. Set **Build Command** to `cd ../.. && pnpm build --filter=ai-docs`.
4. Set **Output Directory** to `apps/ai-docs/.next`.
5. Add all environment variables in the Vercel dashboard.

### Python Microservice

| Platform       | Method                                                                                                          |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| **Railway**    | Connect repo, set root to `packages/python-core`, start command: `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| **Render**     | Docker or native Python buildpack                                                                               |
| **AWS Lambda** | Add `mangum` adapter, deploy via SAM/CDK                                                                        |
| **Docker**     | See `packages/python-core/README.md`                                                                            |

### CI/CD Pipeline (GitHub Actions)

```yaml
# Recommended workflow stages:
# 1. Install dependencies (pnpm install)
# 2. Lint & type-check (pnpm lint && pnpm type-check)
# 3. Unit tests (pnpm test)
# 4. Build all apps (pnpm build)
# 5. E2E tests (pnpm test:e2e)
# 6. Deploy to Vercel (automatic on push to main)
```

---

## Project Documentation

Detailed documentation is available in the [`/docs`](./docs/) folder:

| Document                                     | Description                                      |
| -------------------------------------------- | ------------------------------------------------ |
| [Architecture](./docs/architecture.md)       | System design, component relationships, diagrams |
| [Data Flow](./docs/data-flow.md)             | Request lifecycle, data pipelines, streaming     |
| [RAG Pipeline](./docs/rag-pipeline.md)       | Retrieval-Augmented Generation deep dive         |
| [API Reference](./docs/api-reference.md)     | All endpoints across all apps                    |
| [Database Schema](./docs/database-schema.md) | Tables, RLS policies, vector indexes             |
| [Security](./docs/security.md)               | Auth, CSRF, rate limiting, RLS, sanitization     |
| [Performance](./docs/performance.md)         | Optimization strategies, caching, indexing       |
| [Troubleshooting](./docs/troubleshooting.md) | Common issues and solutions                      |
| [Developer Onboarding](./docs/onboarding.md) | Setup, conventions, how to extend                |
| [Monitoring](./docs/monitoring.md)           | Logging, audit trail, observability              |

---

## Shared Packages

### `@repo/ui` -- Component Library

Seventeen production-ready React components built on Tailwind CSS:

`Button` `Card` `Input` `Textarea` `Badge` `Avatar` `SidebarLayout` `Dialog` `Tabs` `Skeleton` `Toast` `Select` `Label` `Separator` `ScrollArea` `Switch` `DropdownMenu`

### `@repo/utils` -- Shared Utilities

| Module          | Purpose                                                 |
| --------------- | ------------------------------------------------------- |
| `supabase.ts`   | Supabase client (anon + admin)                          |
| `env.ts`        | Zod-based environment variable validation               |
| `rate-limit.ts` | In-memory sliding window rate limiter                   |
| `sanitize.ts`   | HTML/input sanitization, file validation                |
| `audit.ts`      | Audit log writer                                        |
| `fetch.ts`      | Python service client, timeout wrapper                  |
| `helpers.ts`    | Stream utils, text truncation, slugify, date formatting |
| `types.ts`      | Shared TypeScript interfaces                            |

### `packages/python-core` -- FastAPI Microservice

| Module                  | Purpose                                      |
| ----------------------- | -------------------------------------------- |
| `core/embeddings.py`    | OpenAI embedding generation (single + batch) |
| `core/chunking.py`      | Token-aware text chunking with overlap       |
| `core/rag.py`           | RAG pipeline (search + generate)             |
| `routers/documents.py`  | Document processing & RAG query              |
| `routers/embeddings.py` | Embedding & chunking API                     |
| `routers/notes.py`      | Note processing, search, summarization       |

---

## Contributing

1. **Fork** the repository.
2. **Create a branch**: `git checkout -b feature/your-feature`.
3. **Make changes** following existing code conventions.
4. **Run checks**: `pnpm lint && pnpm type-check && pnpm test`.
5. **Commit** using [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, etc.
6. **Open a Pull Request** targeting `main`.

### Code Style

- TypeScript strict mode everywhere.
- Prettier formats on save (via Husky pre-commit hook).
- ESLint enforces no `console.log` (use `console.warn` / `console.error`).
- Prefer server components; use `"use client"` only when required.

---

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
