# Data Flow Documentation

This document traces the complete lifecycle of data through each application in AI Suite.

---

## 1. ai-docs -- Document Upload Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant NextJS as Next.js API
    participant Python as FastAPI
    participant OpenAI
    participant Supabase

    User->>Browser: Drop PDF file
    Browser->>NextJS: POST /api/upload (FormData)
    NextJS->>NextJS: Validate file type & size
    NextJS->>Python: POST /api/documents/process
    Python->>Python: Extract text (PyPDF2 / docx)
    Python->>Python: Chunk (500 tokens, 50 overlap)
    Python->>OpenAI: Batch embed chunks
    OpenAI-->>Python: vector[1536][]
    Python->>Supabase: INSERT documents
    Python->>Supabase: INSERT document_chunks (with embeddings)
    Python-->>NextJS: { chunks_count, document_id }
    NextJS-->>Browser: { id, chunks_count }
    Browser->>Browser: Update document list (optimistic)
```

---

## 2. ai-docs -- RAG Chat Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant NextJS as Next.js API
    participant Python as FastAPI
    participant Supabase
    participant OpenAI

    User->>Browser: Type question
    Browser->>NextJS: POST /api/query (streaming)
    NextJS->>Python: POST /api/documents/query { query }
    Python->>OpenAI: Embed query
    OpenAI-->>Python: query_vector[1536]
    Python->>Supabase: RPC match_documents(query_vector, threshold=0.7, count=5)
    Supabase-->>Python: Top-5 chunks with similarity scores
    Python->>Python: Assemble context from chunks
    Python->>OpenAI: Chat completion (context + query)
    OpenAI-->>Python: Streaming response
    Python-->>NextJS: Streamed text
    NextJS-->>Browser: SSE stream
    Browser->>Browser: Render tokens incrementally
```

---

## 3. ai-docs -- AI Insights Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant NextJS as Next.js API
    participant Supabase
    participant OpenAI

    User->>Browser: Click "Generate Insights"
    Browser->>NextJS: POST /api/insights { documentId }
    NextJS->>NextJS: checkRateLimit(10/min)
    NextJS->>Supabase: SELECT content FROM documents WHERE id=...
    Supabase-->>NextJS: document.content
    NextJS->>NextJS: Truncate to 8000 tokens
    NextJS->>OpenAI: generateObject(insightsSchema)
    OpenAI-->>NextJS: { summary, keyPoints[], sentiment, actionItems[], topics[] }
    NextJS-->>Browser: JSON response
    Browser->>Browser: Render insight cards
```

---

## 4. ai-landing -- Page Generation Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant NextJS as Next.js API
    participant OpenAI
    participant Supabase

    User->>Browser: Enter business idea
    Browser->>NextJS: POST /api/generate { businessIdea }
    NextJS->>NextJS: sanitizeInput()
    NextJS->>NextJS: checkRateLimit(5/min)
    NextJS->>OpenAI: generateObject(landingPageSchema)
    Note over OpenAI: Generates: heroTitle, heroSubtitle,<br/>features[3], pricing[3],<br/>colorPalette[5], ctaText,<br/>seoTitle, seoDescription, bodyText
    OpenAI-->>NextJS: Structured JSON
    NextJS->>Supabase: INSERT landing_pages
    Supabase-->>NextJS: { id }
    NextJS-->>Browser: { ...pageData, id }
    Browser->>Browser: Navigate to /preview?id=...
    Browser->>Browser: Render with LandingPageRenderer
```

---

## 5. ai-landing -- Export Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant NextJS as Next.js API

    User->>Browser: Click "HTML" or "Next.js"
    Browser->>NextJS: POST /api/export { ...pageData, format }
    NextJS->>NextJS: Generate HTML or React component
    NextJS-->>Browser: { code: "..." }
    Browser->>Browser: Create Blob + download file
```

---

## 6. ai-brain -- Note Creation Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant NextJS as Next.js API
    participant Python as FastAPI
    participant OpenAI
    participant Supabase

    User->>Browser: Write note (title + markdown)
    Browser->>NextJS: POST /api/notes { title, content }
    NextJS->>OpenAI: generateObject({ summary, tags[] })
    OpenAI-->>NextJS: { summary, tags: ["react", "hooks"] }
    NextJS->>Supabase: INSERT notes (with summary + tags)
    NextJS->>Python: POST /api/notes/process { text, noteId }
    Python->>Python: Chunk text
    Python->>OpenAI: Embed chunks
    OpenAI-->>Python: vectors[]
    Python->>Supabase: INSERT note_chunks
    Python-->>NextJS: { chunks_count }
    NextJS-->>Browser: { id, summary, tags }
    Browser->>Browser: Navigate to /notes/[id]
```

---

## 7. ai-brain -- Semantic Search Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant NextJS as Next.js API
    participant Python as FastAPI
    participant OpenAI
    participant Supabase

    User->>Browser: Type search query
    Browser->>NextJS: POST /api/search { query }
    NextJS->>Python: POST /api/notes/search { query, top_k: 5 }
    Python->>OpenAI: Embed query
    OpenAI-->>Python: query_vector
    Python->>Supabase: RPC match_notes(query_vector)
    Supabase-->>Python: Matching chunks with similarity
    Python-->>NextJS: { results[] }
    NextJS-->>Browser: { results[] }
    Browser->>Browser: Render with similarity badges
```

---

## 8. ai-brain -- Related Notes Flow

```mermaid
sequenceDiagram
    participant NextJS as Next.js API
    participant Python as FastAPI
    participant Supabase

    NextJS->>Supabase: SELECT content FROM notes WHERE id=...
    Supabase-->>NextJS: note.content
    NextJS->>Python: POST /api/notes/search { query: content[0:500], top_k: 6 }
    Python-->>NextJS: { results[] }
    NextJS->>NextJS: Filter out self
    NextJS->>Supabase: SELECT id, title, tags FROM notes WHERE id IN (...)
    Supabase-->>NextJS: Note details
    NextJS->>NextJS: Merge similarity + details
    NextJS-->>NextJS: Return enriched related notes
```

---

## Data Lifecycle Summary

| Stage          | ai-docs                     | ai-landing            | ai-brain                           |
| -------------- | --------------------------- | --------------------- | ---------------------------------- |
| **Input**      | File upload (binary)        | Business idea (text)  | Note (title + markdown)            |
| **Processing** | Extract, chunk, embed       | Structured generation | Summarize, tag, chunk, embed       |
| **Storage**    | documents + document_chunks | landing_pages         | notes + note_chunks                |
| **Retrieval**  | RAG (vector search + LLM)   | Direct JSON read      | Vector search + tag query          |
| **Output**     | Streaming chat + insights   | Live preview + export | Note view + graph + search results |
