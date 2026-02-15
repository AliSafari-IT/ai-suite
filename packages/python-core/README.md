<div align="center">

# Python Core

### FastAPI Microservice for Embeddings, Chunking & RAG

</div>

---

## Overview

The `python-core` package is a FastAPI microservice that handles all compute-intensive AI operations for the AI Suite platform. It provides endpoints for text chunking, embedding generation, RAG (Retrieval-Augmented Generation) queries, document processing, and note processing. All three Next.js applications communicate with this service over HTTP.

---

## Endpoints

### Document Processing

| Method | Endpoint                 | Description                                 |
| ------ | ------------------------ | ------------------------------------------- |
| `POST` | `/api/documents/process` | Extract, chunk, embed, and store a document |
| `POST` | `/api/documents/query`   | RAG query across document chunks            |

### Embedding & Chunking

| Method | Endpoint                      | Description                          |
| ------ | ----------------------------- | ------------------------------------ |
| `POST` | `/api/embeddings/embed`       | Generate embedding for a single text |
| `POST` | `/api/embeddings/batch-embed` | Batch-embed multiple texts           |
| `POST` | `/api/embeddings/chunk`       | Chunk text into token-aware segments |

### Note Processing

| Method | Endpoint               | Description                            |
| ------ | ---------------------- | -------------------------------------- |
| `POST` | `/api/notes/process`   | Chunk, embed, and store a note         |
| `POST` | `/api/notes/search`    | Semantic search across note embeddings |
| `POST` | `/api/notes/summarize` | AI-powered note summarization          |

### Health

| Method | Endpoint  | Description  |
| ------ | --------- | ------------ |
| `GET`  | `/health` | Health check |

---

## Core Modules

### `core/chunking.py`

Token-aware text chunking using `tiktoken`:

- Encodes text into tokens using the `cl100k_base` tokenizer.
- Splits into configurable chunk sizes (default: 500 tokens) with overlap (default: 50 tokens).
- Returns a list of plain-text chunks.

### `core/embeddings.py`

OpenAI embedding generation:

- Uses `text-embedding-3-small` model (1536 dimensions).
- Single-text and batch-text generation.
- Returns raw float arrays suitable for pgvector insertion.

### `core/rag.py`

RAG pipeline:

- Calls `match_documents()` or `match_notes()` Supabase RPC functions.
- Assembles context from top-K matching chunks.
- Sends assembled context + user query to GPT-4o-mini.
- Returns the generated answer.

---

## Folder Structure

```
packages/python-core/
├── main.py                 # FastAPI app entrypoint with CORS
├── requirements.txt        # Python dependencies
├── core/
│   ├── __init__.py
│   ├── chunking.py         # Token-aware text chunking
│   ├── embeddings.py       # OpenAI embedding generation
│   └── rag.py              # Retrieval-Augmented Generation pipeline
└── routers/
    ├── __init__.py
    ├── documents.py         # Document processing & RAG query routes
    ├── embeddings.py        # Embedding & chunking routes
    └── notes.py             # Note processing, search, summarize routes
```

---

## Running Locally

### Standard

```bash
cd packages/python-core
python -m venv venv

# Linux / macOS
source venv/bin/activate

# Windows PowerShell
.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### From Monorepo Root

```bash
pnpm dev:python
```

Open the interactive docs at [http://localhost:8000/docs](http://localhost:8000/docs) (Swagger UI).

---

## Docker Instructions

### Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Build and Run

```bash
cd packages/python-core
docker build -t ai-suite-python .
docker run -p 8000:8000 --env-file .env ai-suite-python
```

---

## Deployment

| Platform       | Configuration                                                                       |
| -------------- | ----------------------------------------------------------------------------------- |
| **Railway**    | Root: `packages/python-core`, Start: `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| **Render**     | Docker deploy or Python native buildpack                                            |
| **AWS Lambda** | Add `mangum` adapter: `handler = Mangum(app)`                                       |
| **Fly.io**     | Dockerfile deploy with `fly launch`                                                 |

---

## Environment Variables

| Variable                    | Required | Description                                  |
| --------------------------- | -------- | -------------------------------------------- |
| `OPENAI_API_KEY`            | Yes      | OpenAI API key for embeddings and generation |
| `SUPABASE_URL`              | Yes      | Supabase project URL                         |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes      | Supabase service role key (bypasses RLS)     |

Create a `.env` file in `packages/python-core/`:

```
OPENAI_API_KEY=sk-your-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

---

## RAG Pipeline Explanation

```
         User Query
             |
             v
      +--------------+
      | Embed Query   |  text-embedding-3-small
      +--------------+
             |
             v
      +--------------+
      | Vector Search |  pgvector cosine similarity
      | (Supabase)    |  match_documents() / match_notes()
      +--------------+
             |
             v
      +--------------+
      | Assemble      |  Top-K chunks concatenated
      | Context       |  with "---" separators
      +--------------+
             |
             v
      +--------------+
      | Generate      |  GPT-4o-mini with system prompt:
      | Answer        |  "Answer based on context..."
      +--------------+
             |
             v
         AI Response
```

---

## Integration with Next.js Apps

Each Next.js app communicates with this service via the `fetchFromPython()` utility in `@repo/utils`:

```typescript
import { fetchFromPython } from "@repo/utils";

// Example: Process a document
const result = await fetchFromPython("/api/documents/process", {
  method: "POST",
  body: JSON.stringify({ text, documentId }),
});

// Example: Semantic search
const results = await fetchFromPython("/api/notes/search", {
  method: "POST",
  body: JSON.stringify({ query, top_k: 5 }),
});
```

The `PYTHON_SERVICE_URL` environment variable controls the base URL (default: `http://localhost:8000`).

---

## Dependencies

```
fastapi>=0.109.0
uvicorn>=0.27.0
openai>=1.10.0
supabase>=2.3.0
tiktoken>=0.5.0
python-multipart>=0.0.6
python-dotenv>=1.0.0
PyPDF2>=3.0.0
python-docx>=1.0.0
pydantic>=2.5.0
```
