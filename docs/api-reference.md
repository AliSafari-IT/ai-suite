# API Reference

Complete reference for all REST endpoints across AI Suite applications.

---

## Authentication

All API routes require a valid session. The middleware validates requests using Supabase Auth tokens passed via cookies or `Authorization` headers. Server-side routes use the `SUPABASE_SERVICE_ROLE_KEY` to bypass Row Level Security.

---

## Common Response Formats

### Success

```json
{
  "data": { ... },
  "message": "optional success message"
}
```

### Error

```json
{
  "error": "Human-readable error message"
}
```

### Rate Limited

```
HTTP 429 Too Many Requests
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1707000000000
```

---

## ai-docs (Port 3000)

### POST /api/upload

Upload and process a document.

**Request:** `multipart/form-data`

| Field  | Type | Required | Description                            |
| ------ | ---- | -------- | -------------------------------------- |
| `file` | File | Yes      | PDF, DOCX, TXT, MD, or CSV (max 50 MB) |

**Response:** `200 OK`

```json
{
  "id": "uuid",
  "title": "document.pdf",
  "chunks_count": 12,
  "message": "Document processed successfully"
}
```

**Errors:**

| Status | Description           |
| ------ | --------------------- |
| 400    | No file provided      |
| 400    | Unsupported file type |
| 413    | File too large        |
| 429    | Rate limit exceeded   |
| 500    | Processing error      |

---

### GET /api/documents

List all user documents.

**Response:** `200 OK`

```json
{
  "documents": [
    {
      "id": "uuid",
      "title": "document.pdf",
      "file_type": "pdf",
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

### GET /api/documents/[id]

Get a single document with its chunks.

**Response:** `200 OK`

```json
{
  "document": {
    "id": "uuid",
    "title": "document.pdf",
    "content": "Full extracted text...",
    "file_type": "pdf",
    "created_at": "2024-01-15T10:30:00Z"
  },
  "chunks": [
    {
      "id": "uuid",
      "content": "Chunk text...",
      "metadata": {}
    }
  ]
}
```

---

### PATCH /api/documents/[id]

Rename a document.

**Request:** `application/json`

```json
{
  "title": "New Document Title"
}
```

**Response:** `200 OK`

```json
{
  "document": { "id": "uuid", "title": "New Document Title", ... }
}
```

---

### DELETE /api/documents/[id]

Delete a document and all associated chunks.

**Response:** `200 OK`

```json
{
  "success": true
}
```

---

### POST /api/query

Chat with documents using RAG. Returns a streaming response.

**Request:** `application/json`

```json
{
  "messages": [{ "role": "user", "content": "What are the key findings?" }]
}
```

**Response:** `text/event-stream` (Server-Sent Events)

The response uses the Vercel AI SDK streaming format compatible with the `useChat` hook.

---

### POST /api/insights

Generate AI insights for a document.

**Request:** `application/json`

```json
{
  "documentId": "uuid"
}
```

**Response:** `200 OK`

```json
{
  "summary": "A concise document summary...",
  "keyPoints": ["Point 1", "Point 2", "Point 3"],
  "sentiment": "positive",
  "sentimentExplanation": "The document has an optimistic tone...",
  "actionItems": ["Review section 3", "Update figures"],
  "topics": ["machine-learning", "data-analysis"]
}
```

---

## ai-landing (Port 3001)

### POST /api/generate

Generate a complete landing page from a business idea.

**Rate Limit:** 5 requests per minute.

**Request:** `application/json`

```json
{
  "businessIdea": "An AI-powered fitness app..."
}
```

**Response:** `200 OK`

```json
{
  "id": "uuid",
  "heroTitle": "Transform Your Fitness Journey",
  "heroSubtitle": "AI-powered workouts tailored to you",
  "features": [
    { "title": "Smart Plans", "description": "..." },
    { "title": "Progress Tracking", "description": "..." },
    { "title": "Nutrition Guide", "description": "..." }
  ],
  "pricing": [
    { "name": "Free", "price": "$0/mo", "features": ["..."] },
    { "name": "Pro", "price": "$9/mo", "features": ["..."] },
    { "name": "Team", "price": "$29/mo", "features": ["..."] }
  ],
  "colorPalette": ["#1a1a2e", "#16213e", "#0f3460", "#e94560", "#f5f5f5"],
  "ctaText": "Start Free Trial",
  "seoTitle": "FitAI - AI Fitness App",
  "seoDescription": "Transform your fitness with AI...",
  "bodyText": "Join thousands of users..."
}
```

---

### POST /api/export

Export a landing page as HTML or Next.js.

**Request:** `application/json`

```json
{
  "heroTitle": "...",
  "features": [...],
  "format": "html"
}
```

**Response:** `200 OK`

```json
{
  "code": "<!DOCTYPE html>..."
}
```

---

### GET /api/pages

List all saved landing pages.

**Response:** `200 OK`

```json
{
  "pages": [
    {
      "id": "uuid",
      "business_idea": "...",
      "hero_title": "...",
      "color_palette": ["#1a1a2e", ...],
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

### GET /api/pages?id=X

Get a specific saved page with full data.

### POST /api/pages

Save a page to the library. Body is the full page JSON.

### DELETE /api/pages?id=X

Delete a saved page.

---

## ai-brain (Port 3002)

### POST /api/notes

Create a note with AI-generated summary and tags.

**Request:** `application/json`

```json
{
  "title": "React Server Components",
  "content": "# Overview\n\nReact Server Components allow..."
}
```

**Response:** `200 OK`

```json
{
  "id": "uuid",
  "summary": "An overview of React Server Components...",
  "tags": ["react", "server-components", "architecture"]
}
```

---

### GET /api/notes

List all notes.

**Response:** `200 OK`

```json
{
  "notes": [
    {
      "id": "uuid",
      "title": "React Server Components",
      "content": "...",
      "summary": "...",
      "tags": ["react", "server-components"],
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

### GET /api/notes/[id]

Get a single note.

### PATCH /api/notes/[id]

Update a note (re-triggers AI summary and tags).

**Request:** `application/json`

```json
{
  "title": "Updated Title",
  "content": "Updated content..."
}
```

### DELETE /api/notes/[id]

Delete a note and its chunks.

---

### GET /api/notes/[id]/related

Get related notes via embedding similarity.

**Response:** `200 OK`

```json
{
  "related": [
    {
      "note_id": "uuid",
      "title": "Related Note Title",
      "tags": ["react"],
      "similarity": 0.87,
      "content": "Preview text..."
    }
  ]
}
```

---

### POST /api/search

Semantic search across all notes.

**Request:** `application/json`

```json
{
  "query": "How do React hooks manage state?"
}
```

**Response:** `200 OK`

```json
{
  "results": [
    {
      "note_id": "uuid",
      "content": "Matching chunk text...",
      "similarity": 0.92
    }
  ]
}
```

---

### POST /api/summarize

Summarize arbitrary text.

**Request:** `application/json`

```json
{
  "text": "Long text to summarize..."
}
```

**Response:** `200 OK`

```json
{
  "summary": "Concise summary..."
}
```

---

### GET /api/tags

Get all tags with counts and associated notes.

**Response:** `200 OK`

```json
{
  "tags": [
    {
      "name": "react",
      "count": 5,
      "notes": [{ "id": "uuid", "title": "React Hooks Guide" }]
    }
  ]
}
```

---

## Python FastAPI (Port 8000)

### GET /health

Health check.

**Response:** `200 OK`

```json
{ "status": "healthy" }
```

### POST /api/documents/process

Process, chunk, embed, and store a document.

### POST /api/documents/query

RAG query against document embeddings.

### POST /api/embeddings/embed

Generate a single text embedding.

### POST /api/embeddings/batch-embed

Batch-embed multiple texts.

### POST /api/embeddings/chunk

Chunk text into segments.

### POST /api/notes/process

Process, chunk, embed, and store a note.

### POST /api/notes/search

Semantic search across note embeddings.

### POST /api/notes/summarize

AI-powered text summarization.

Full FastAPI documentation available at [http://localhost:8000/docs](http://localhost:8000/docs) (Swagger UI).
