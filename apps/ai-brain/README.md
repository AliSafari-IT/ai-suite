<div align="center">

# AI Brain

### Personal AI Knowledge Hub

Your second brain -- with AI superpowers.

</div>

---

## Overview

AI Brain is a knowledge management application that combines a markdown note editor with AI-powered summarization, auto-tagging, semantic search, cross-linking suggestions, and an interactive relationship graph. Think of it as Obsidian meets Notion, powered by OpenAI embeddings and Supabase pgvector. Every note is embedded and searchable by meaning, not just keywords. API endpoints are designed to be Chrome-extension-ready for frictionless web clipping.

<!-- ![Notes Screenshot](../../docs/screenshots/ai-brain-notes.png) -->

---

## Features

- **Markdown Editor** -- Tab-aware textarea with monospace font for comfortable note-taking
- **AI Auto-Summarization** -- Every note gets a concise AI summary on create/update
- **AI Auto-Tagging** -- 3--5 relevant tags generated automatically from content
- **Semantic Search** -- Find notes by meaning using vector similarity, not just keywords
- **Related Notes** -- Discover connections via embedding similarity (with match percentage)
- **Graph View** -- Interactive canvas visualization of note relationships
- **Tag Browser** -- Browse and filter notes by auto-generated tags
- **Chrome Extension Ready** -- All CRUD and search endpoints are REST-compatible for browser extensions

---

## Architecture

```mermaid
graph LR
    subgraph "Browser"
        NOTES["Notes List"]
        DETAIL["Note Detail"]
        SEARCH["Semantic Search"]
        GRAPH["Graph View"]
        TAGS["Tag Browser"]
    end

    subgraph "Next.js API"
        N_API["/api/notes"]
        N_ID["/api/notes/[id]"]
        N_REL["/api/notes/[id]/related"]
        S_API["/api/search"]
        SUM_API["/api/summarize"]
        T_API["/api/tags"]
    end

    subgraph "Python FastAPI"
        N_PROC["/api/notes/process"]
        N_SEARCH["/api/notes/search"]
    end

    subgraph "Supabase"
        NDB[(notes)]
        NC[(note_chunks + pgvector)]
    end

    subgraph "OpenAI"
        GPT[GPT-4o-mini]
        EMB[Embeddings]
    end

    NOTES --> N_API --> NDB
    DETAIL --> N_ID --> NDB
    DETAIL --> N_REL --> N_SEARCH --> NC
    SEARCH --> S_API --> N_SEARCH
    TAGS --> T_API --> NDB

    N_API --> N_PROC --> EMB --> NC
    N_PROC --> GPT
    N_ID --> GPT
    SUM_API --> GPT
```

---

## Folder Structure

```
apps/ai-brain/
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Root layout
│   │   ├── page.tsx                      # Home page
│   │   ├── notes/page.tsx                # Notes list + create
│   │   ├── notes/[id]/page.tsx           # Note detail (edit, summary, related, graph)
│   │   ├── search/page.tsx               # Semantic search
│   │   ├── tags/page.tsx                 # Tag browser
│   │   ├── settings/page.tsx             # AI feature toggles
│   │   └── api/
│   │       ├── notes/route.ts            # Create + list notes
│   │       ├── notes/[id]/route.ts       # Get, update, delete note
│   │       ├── notes/[id]/related/route.ts # Related notes via similarity
│   │       ├── search/route.ts           # Semantic search
│   │       ├── summarize/route.ts        # AI summarization
│   │       └── tags/route.ts             # Aggregated tag listing
│   ├── components/
│   │   ├── app-layout.tsx                # Sidebar navigation
│   │   ├── markdown-editor.tsx           # Tab-aware markdown textarea
│   │   └── note-graph.tsx                # Canvas-based relationship graph
│   ├── middleware.ts                     # Security headers, CSRF
│   └── __tests__/
│       └── api.test.ts                   # Unit tests
├── vitest.config.ts
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Pages

| Route         | Description                                                               |
| ------------- | ------------------------------------------------------------------------- |
| `/`           | Home page with CTAs to notes and search                                   |
| `/notes`      | Note listing with inline create form (title + markdown editor)            |
| `/notes/[id]` | Tabbed detail: Content (edit mode), AI Summary, Related Notes, Graph View |
| `/search`     | Semantic search with similarity percentages                               |
| `/tags`       | Tag cloud with click-to-filter note listing                               |
| `/settings`   | Toggle auto-summarize, auto-tag, auto-link                                |

---

## API Routes

| Method   | Endpoint                  | Description                                          |
| -------- | ------------------------- | ---------------------------------------------------- |
| `POST`   | `/api/notes`              | Create note (triggers AI summary + tags + embedding) |
| `GET`    | `/api/notes`              | List all notes                                       |
| `GET`    | `/api/notes/[id]`         | Get a single note                                    |
| `PATCH`  | `/api/notes/[id]`         | Update title/content (re-triggers AI summary + tags) |
| `DELETE` | `/api/notes/[id]`         | Delete note and its chunks                           |
| `GET`    | `/api/notes/[id]/related` | Find related notes via embedding similarity          |
| `POST`   | `/api/search`             | Semantic search across all notes                     |
| `POST`   | `/api/summarize`          | Summarize arbitrary text                             |
| `GET`    | `/api/tags`               | Get all tags with counts and associated notes        |

---

## Database Schema

```sql
-- Notes table
notes (
  id          uuid PRIMARY KEY,
  title       text NOT NULL,
  content     text NOT NULL,
  summary     text,                  -- AI-generated summary
  tags        text[] DEFAULT '{}',   -- AI-generated tags (GIN indexed)
  user_id     uuid REFERENCES auth.users,
  created_at  timestamptz,
  updated_at  timestamptz
)

-- Note chunks with vector embeddings
note_chunks (
  id         uuid PRIMARY KEY,
  note_id    uuid REFERENCES notes ON DELETE CASCADE,
  content    text NOT NULL,
  embedding  vector(1536),
  metadata   jsonb,
  created_at timestamptz
)
```

---

## AI Pipeline

### Note Creation Flow

```
User writes title + markdown content
    |
    v
POST /api/notes
    |
    +--> generateObject() --> { summary, tags[] }
    |       GPT-4o-mini with Zod schema
    |
    +--> Save note to Supabase (with summary + tags)
    |
    +--> Python /api/notes/process
    |       +--> Chunk content (500 tokens, 50 overlap)
    |       +--> Generate embeddings per chunk
    |       +--> Store in note_chunks table
    |
    +--> Return note ID
```

### Semantic Search Flow

```
User types natural language query
    |
    v
POST /api/search --> Python /api/notes/search
    |
    +--> Embed query text
    +--> pgvector cosine similarity search
    +--> Return top-K chunks with similarity scores
    +--> Client displays with "X% match" badges
```

### Related Notes Flow

```
GET /api/notes/[id]/related
    |
    +--> Fetch note content
    +--> Send to Python /api/notes/search (top 6)
    +--> Filter out self
    +--> Enrich with note titles from Supabase
    +--> Return related notes with similarity scores
```

---

## Graph View

The `NoteGraph` component renders an interactive canvas-based visualization:

- **Nodes** represent notes, sized proportionally to connection count.
- **Edges** represent similarity relationships, with opacity proportional to similarity strength.
- **Layout** uses circular positioning with nodes evenly distributed.
- **Interaction** -- click a node to navigate to that note's detail page.

```
 [Note A] ----0.85---- [Note B]
    |                      |
   0.72                   0.68
    |                      |
 [Note C] ----0.91---- [Note D]
```

---

## Example Workflows

### Create a Note with Auto-Insights

```
1. Navigate to /notes
2. Click "New Note"
3. Enter title: "React Server Components Deep Dive"
4. Write markdown content in the editor
5. Click "Save Note"
6. AI automatically generates:
   - Summary: "An exploration of RSC architecture..."
   - Tags: ["react", "server-components", "architecture"]
7. View the note at /notes/[id]
8. Switch to "Graph" tab to see relationships
```

### Semantic Search

```
1. Navigate to /search
2. Type: "How do React hooks manage state?"
3. Results appear with similarity percentages
4. Click a result to navigate to the full note
```

---

## Running Locally

```bash
pnpm dev:ai-brain    # http://localhost:3002
```

---

## Deployment

Deploy to **Vercel** with Root Directory set to `apps/ai-brain`.

---

## Environment Variables

| Variable                    | Required | Description                                           |
| --------------------------- | -------- | ----------------------------------------------------- |
| `SUPABASE_URL`              | Yes      | Supabase project URL                                  |
| `SUPABASE_ANON_KEY`         | Yes      | Supabase anonymous key                                |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes      | Supabase service role key                             |
| `OPENAI_API_KEY`            | Yes      | OpenAI API key                                        |
| `PYTHON_SERVICE_URL`        | Yes      | Python FastAPI URL (default: `http://localhost:8000`) |
