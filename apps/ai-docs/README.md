<div align="center">

# AI Docs

### Document Search & Insights Platform

Upload documents. Extract knowledge. Chat with your files.

</div>

---

## Overview

AI Docs is an enterprise-grade document intelligence platform that allows users to upload files (PDF, DOCX, TXT, Markdown, CSV), automatically extract and chunk their text, generate vector embeddings, and then interact with the content through a conversational RAG interface. It also provides one-click AI-powered insights including summaries, key points, sentiment analysis, and action item extraction.

<!-- ![Dashboard Screenshot](../../docs/screenshots/ai-docs-dashboard.png) -->

---

## Features

- **Multi-format Upload** -- Drag-and-drop support for PDF, DOCX, TXT, MD, CSV
- **Automatic Processing** -- Server-side text extraction, token-aware chunking, vector embedding
- **RAG Chat** -- Conversational interface with streaming responses grounded in your documents
- **AI Insights** -- One-click generation of summaries, key points, sentiment, action items, and topics
- **Document Management** -- Upload, rename, delete, and preview documents from a unified dashboard
- **Chunk Inspector** -- View individual text chunks to understand how documents are indexed

---

## Architecture

```mermaid
graph LR
    subgraph "Browser"
        UI[React UI]
    end

    subgraph "Next.js API Routes"
        UPLOAD[POST /api/upload]
        QUERY[POST /api/query]
        INSIGHTS[POST /api/insights]
        DOCS_API[/api/documents/...]
    end

    subgraph "Python FastAPI"
        CHUNK[/chunk]
        EMBED[/embed]
        RAG[/rag/query]
    end

    subgraph "Supabase"
        DB[(documents)]
        CHUNKS[(document_chunks<br/>+ pgvector)]
    end

    subgraph "OpenAI"
        GPT[GPT-4o-mini]
        EMB[text-embedding-3-small]
    end

    UI --> UPLOAD --> CHUNK --> EMBED --> CHUNKS
    UPLOAD --> DB
    UI --> QUERY --> RAG --> CHUNKS
    RAG --> GPT
    UI --> INSIGHTS --> GPT
    UI --> DOCS_API --> DB
```

---

## Folder Structure

```
apps/ai-docs/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout with fonts & styles
│   │   ├── page.tsx                # Home / landing page
│   │   ├── dashboard/page.tsx      # Document management dashboard
│   │   ├── documents/[id]/page.tsx # Document detail (content, chunks, insights)
│   │   ├── chat/page.tsx           # RAG chat interface
│   │   ├── settings/page.tsx       # App configuration
│   │   └── api/
│   │       ├── upload/route.ts     # File upload & processing
│   │       ├── documents/route.ts  # List documents
│   │       ├── documents/[id]/route.ts # Get, rename, delete document
│   │       ├── query/route.ts      # RAG query (streaming)
│   │       └── insights/route.ts   # AI insights generation
│   ├── components/
│   │   ├── app-layout.tsx          # Sidebar navigation layout
│   │   └── skeletons.tsx           # Loading skeleton components
│   ├── hooks/
│   │   ├── use-documents.ts        # Document CRUD hook
│   │   └── use-ai-insights.ts      # AI insights hook
│   ├── middleware.ts               # Security headers, CSRF protection
│   └── __tests__/
│       ├── setup.ts                # Vitest setup
│       ├── api.test.ts             # API route tests
│       ├── utils.test.ts           # Utility function tests
│       └── security.test.ts        # Security & rate limiting tests
├── vitest.config.ts
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Pages

| Route             | Component                 | Description                                           |
| ----------------- | ------------------------- | ----------------------------------------------------- |
| `/`               | `page.tsx`                | Landing page with navigation to dashboard             |
| `/dashboard`      | `dashboard/page.tsx`      | Upload zone, document list with rename/delete/preview |
| `/documents/[id]` | `documents/[id]/page.tsx` | Tabbed view: content, chunks, AI insights             |
| `/chat`           | `chat/page.tsx`           | Streaming RAG chat powered by Vercel AI SDK           |
| `/settings`       | `settings/page.tsx`       | Python URL, chunk size, model configuration           |

---

## API Routes

| Method   | Endpoint              | Auth | Rate Limit | Description                                      |
| -------- | --------------------- | ---- | ---------- | ------------------------------------------------ |
| `POST`   | `/api/upload`         | Yes  | 10/min     | Upload a file, extract text, chunk, embed, store |
| `GET`    | `/api/documents`      | Yes  | --         | List all user documents                          |
| `GET`    | `/api/documents/[id]` | Yes  | --         | Fetch document detail with chunks                |
| `PATCH`  | `/api/documents/[id]` | Yes  | --         | Rename a document                                |
| `DELETE` | `/api/documents/[id]` | Yes  | --         | Delete a document and its chunks                 |
| `POST`   | `/api/query`          | Yes  | 20/min     | RAG query with streaming response                |
| `POST`   | `/api/insights`       | Yes  | 10/min     | Generate AI insights (summary, sentiment, etc.)  |

---

## Database Schema

```sql
-- Documents table
documents (
  id          uuid PRIMARY KEY,
  title       text NOT NULL,
  content     text,
  file_type   text,
  user_id     uuid REFERENCES auth.users,
  created_at  timestamptz,
  updated_at  timestamptz
)

-- Document chunks with vector embeddings
document_chunks (
  id           uuid PRIMARY KEY,
  document_id  uuid REFERENCES documents ON DELETE CASCADE,
  content      text NOT NULL,
  embedding    vector(1536),
  metadata     jsonb,
  created_at   timestamptz
)
```

---

## AI Pipeline

### Upload Flow

1. **Receive file** -- Validate type and size (max 50 MB).
2. **Extract text** -- Send to Python `/api/documents/process` endpoint.
3. **Chunk** -- Split text into 500-token segments with 50-token overlap.
4. **Embed** -- Generate `text-embedding-3-small` vectors for each chunk.
5. **Store** -- Insert document metadata + chunks with embeddings into Supabase.

### Query Flow (RAG)

1. **Embed query** -- Convert user question to a 1536-dimension vector.
2. **Search** -- Run cosine similarity search against `document_chunks` via pgvector.
3. **Build context** -- Assemble top-5 matching chunks into a prompt.
4. **Generate** -- Stream GPT-4o-mini response grounded in retrieved context.

### Insights Flow

1. **Load content** -- Fetch document text (truncated to 8 000 tokens).
2. **Structured output** -- Call `generateObject` with a Zod schema for summary, key points, sentiment, action items, and topics.
3. **Display** -- Render insights in tabbed cards.

---

## Example Workflows

### Upload and Chat

```
1. Navigate to /dashboard
2. Drag-and-drop a PDF file into the upload zone
3. Wait for processing (chunking + embedding)
4. Navigate to /chat
5. Ask: "What are the main findings in my document?"
6. Receive a streaming AI response grounded in your file
```

### Generate Insights

```
1. Navigate to /dashboard
2. Click a document to open /documents/[id]
3. Click "Generate Insights"
4. View: Summary, Key Points, Sentiment, Action Items, Topics
```

---

## Running Locally

```bash
# From monorepo root
pnpm dev:ai-docs

# Or directly
cd apps/ai-docs
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment

Deploy to **Vercel**:

1. Set Root Directory to `apps/ai-docs`.
2. Build Command: `cd ../.. && pnpm build --filter=ai-docs`.
3. Output Directory: `apps/ai-docs/.next`.
4. Add all environment variables in the Vercel dashboard.

---

## Environment Variables

| Variable                    | Required | Description                                           |
| --------------------------- | -------- | ----------------------------------------------------- |
| `SUPABASE_URL`              | Yes      | Supabase project URL                                  |
| `SUPABASE_ANON_KEY`         | Yes      | Supabase anonymous key                                |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes      | Supabase service role key                             |
| `OPENAI_API_KEY`            | Yes      | OpenAI API key                                        |
| `PYTHON_SERVICE_URL`        | Yes      | Python FastAPI URL (default: `http://localhost:8000`) |
| `NEXTAUTH_SECRET`           | Yes      | NextAuth session encryption secret                    |
| `NEXTAUTH_URL`              | Yes      | App base URL                                          |

---

## Testing

```bash
pnpm test          # Vitest unit tests
pnpm test:watch    # Vitest in watch mode
pnpm type-check    # TypeScript type checking
pnpm lint          # ESLint
```
