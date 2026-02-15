# Architecture Documentation

## System Overview

AI Suite is a monorepo containing three AI-powered web applications, a shared component library, a shared utility package, and a Python FastAPI microservice. All applications share a common infrastructure layer built on Supabase (PostgreSQL + pgvector + Auth) and OpenAI.

---

## Architectural Principles

1. **Monorepo-first** -- All applications share code through internal packages, eliminating duplication.
2. **Server-first rendering** -- Next.js App Router with server components by default; client components only where interactivity is required.
3. **Microservice extraction** -- Compute-intensive AI operations (chunking, embedding, RAG) are isolated in a Python FastAPI service for independent scaling.
4. **Type safety** -- TypeScript strict mode in all frontend code; Pydantic models in Python.
5. **Security by default** -- RLS policies, CSRF protection, rate limiting, and input sanitization are built into the foundation.

---

## Component Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        B1[Browser - ai-docs]
        B2[Browser - ai-landing]
        B3[Browser - ai-brain]
    end

    subgraph "Application Layer"
        subgraph "Next.js 14 Apps"
            A1["ai-docs<br/>:3000"]
            A2["ai-landing<br/>:3001"]
            A3["ai-brain<br/>:3002"]
        end
        subgraph "Shared Packages"
            UI["@repo/ui"]
            UTILS["@repo/utils"]
        end
    end

    subgraph "Service Layer"
        PY["Python FastAPI<br/>:8000"]
    end

    subgraph "Data Layer"
        SUPA["Supabase PostgreSQL<br/>+ pgvector"]
        AUTH["Supabase Auth"]
        STORE["Supabase Storage"]
    end

    subgraph "External APIs"
        OAI["OpenAI API"]
    end

    B1 --> A1
    B2 --> A2
    B3 --> A3

    A1 --> UI
    A1 --> UTILS
    A2 --> UI
    A2 --> UTILS
    A3 --> UI
    A3 --> UTILS

    A1 --> PY
    A3 --> PY

    A1 --> OAI
    A2 --> OAI
    A3 --> OAI

    PY --> OAI
    PY --> SUPA

    A1 --> SUPA
    A1 --> AUTH
    A1 --> STORE
    A2 --> SUPA
    A3 --> SUPA
```

---

## Application Responsibilities

### ai-docs (Port 3000)

| Layer              | Responsibility                                                 |
| ------------------ | -------------------------------------------------------------- |
| Pages              | Dashboard, document detail, chat, settings                     |
| API Routes         | File upload, document CRUD, RAG query (streaming), AI insights |
| Python Integration | Document processing (chunk + embed), RAG query                 |

### ai-landing (Port 3001)

| Layer              | Responsibility                                |
| ------------------ | --------------------------------------------- |
| Pages              | Create, preview, saved library, settings      |
| API Routes         | AI generation, HTML/Next.js export, page CRUD |
| Python Integration | None (uses Vercel AI SDK directly)            |

### ai-brain (Port 3002)

| Layer              | Responsibility                                                               |
| ------------------ | ---------------------------------------------------------------------------- |
| Pages              | Notes CRUD, note detail (edit/summary/related/graph), search, tags, settings |
| API Routes         | Note CRUD, related notes, semantic search, summarize, tags                   |
| Python Integration | Note processing (chunk + embed), semantic search                             |

---

## Shared Package Architecture

### @repo/ui

Seventeen React components built on Tailwind CSS following the shadcn/ui pattern. All components:

- Are tree-shakable via named exports.
- Use `className` merging via `cn()` (clsx + tailwind-merge).
- Support `ref` forwarding where applicable.
- Use `"use client"` only when state or effects are needed.

### @repo/utils

Server-side utilities shared across all three apps:

| Module          | Category      | Description                                             |
| --------------- | ------------- | ------------------------------------------------------- |
| `supabase.ts`   | Data          | Client (anon) + Admin (service role) Supabase instances |
| `env.ts`        | Config        | Zod-based environment variable validation and caching   |
| `rate-limit.ts` | Security      | In-memory sliding window rate limiter                   |
| `sanitize.ts`   | Security      | HTML sanitization, file type/size validation            |
| `audit.ts`      | Observability | Audit log writer to Supabase                            |
| `fetch.ts`      | Integration   | Python service HTTP client with timeout                 |
| `helpers.ts`    | Utility       | Stream-to-string, truncation, slugify, date formatting  |
| `types.ts`      | Types         | Shared TypeScript interfaces                            |

### packages/python-core

FastAPI microservice organized into:

- **Core modules** (`core/`) -- Reusable embedding, chunking, and RAG logic.
- **Routers** (`routers/`) -- HTTP endpoint handlers that compose core modules.

---

## Technology Decisions

| Decision                         | Rationale                                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Next.js App Router**           | Server components reduce client bundle; server actions simplify mutations; streaming support for AI responses |
| **Supabase over raw PostgreSQL** | Built-in auth, real-time subscriptions, storage, and pgvector extension                                       |
| **Python FastAPI over Node.js**  | Mature ML ecosystem (tiktoken, PyPDF2), better performance for embedding operations                           |
| **pgvector over Pinecone**       | Co-located with relational data, no vendor lock-in, simpler architecture                                      |
| **Vercel AI SDK**                | First-class streaming support, structured output (generateObject), framework-agnostic                         |
| **Turborepo**                    | Efficient monorepo builds with caching, task parallelism, dependency-aware pipelines                          |
| **shadcn/ui pattern**            | Copy-paste components (no black-box library), full customization, Tailwind-native                             |

---

## Deployment Architecture

```
                    ┌──────────────────────────┐
                    │     Vercel Edge Network   │
                    │  ┌──────┬──────┬──────┐  │
                    │  │ docs │ land │ brain│  │
                    │  │ :3000│ :3001│ :3002│  │
                    │  └──┬───┴──┬───┴──┬───┘  │
                    └─────┼──────┼──────┼──────┘
                          │      │      │
                    ┌─────┴──────┴──────┴──────┐
                    │    Railway / Render       │
                    │    Python FastAPI :8000   │
                    └──────────┬───────────────┘
                               │
                    ┌──────────┴───────────────┐
                    │    Supabase Cloud         │
                    │    PostgreSQL + pgvector  │
                    │    Auth + Storage         │
                    └──────────────────────────┘
```
