# Performance Optimization Guide

Strategies for keeping AI Suite fast and cost-efficient in production.

---

## Frontend Performance

### Server Components by Default

All pages use React Server Components unless interactivity is required. This eliminates unnecessary JavaScript from the client bundle.

**Guideline:** Only add `"use client"` when you need:

- `useState`, `useEffect`, or other React hooks
- Event handlers (`onClick`, `onChange`)
- Browser-only APIs (`localStorage`, `window`)

### Loading States and Skeletons

Every data-fetching page includes skeleton loaders to prevent layout shift:

- `DocumentsSkeleton` -- Placeholder cards while documents load
- `InsightsSkeleton` -- Placeholder text lines while insights generate
- `Skeleton` component -- Reusable pulsing rectangle

### Optimistic UI

Document operations (rename, delete) update the local state immediately before the server confirms, reducing perceived latency.

### Code Splitting

- Each route is a separate page chunk (Next.js App Router default).
- Heavy components (graph view, markdown editor) only load on their routes.
- Shared UI components are tree-shaken via named exports.

---

## Database Performance

### Vector Index Strategy

pgvector `ivfflat` indexes are used for approximate nearest neighbor search:

```sql
CREATE INDEX idx_document_chunks_embedding
ON document_chunks USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

| Parameter | Value   | Guidance                                                   |
| --------- | ------- | ---------------------------------------------------------- |
| `lists`   | 100     | Set to `sqrt(total_rows)` for optimal recall/speed balance |
| Algorithm | IVFFlat | Good for datasets < 1M rows; for larger, consider HNSW     |

**When to rebuild:** After bulk insertions, reindex to maintain quality:

```sql
REINDEX INDEX idx_document_chunks_embedding;
```

### GIN Index for Tags

Tags are stored as `text[]` arrays with a GIN index for containment queries:

```sql
CREATE INDEX idx_notes_tags ON notes USING gin(tags);
```

This enables fast queries like `WHERE tags @> ARRAY['react']`.

### Btree Indexes

Standard btree indexes on `user_id` columns ensure fast user-scoped queries and RLS policy evaluation.

---

## AI Cost Optimization

### Embedding Costs

| Operation              | Cost      |
| ---------------------- | --------- |
| 1 document (10 chunks) | ~$0.0002  |
| 1 search query         | ~$0.00002 |
| 1000 documents         | ~$0.20    |

**Strategies:**

- Use `text-embedding-3-small` (not `3-large`) for 10x cost savings with minimal quality loss.
- Batch embeddings instead of individual API calls.
- Cache embeddings; never re-embed unchanged content.

### LLM Costs

| Operation        | Cost            |
| ---------------- | --------------- |
| 1 RAG response   | ~$0.002--$0.01  |
| 1 insight report | ~$0.005--$0.02  |
| 1 landing page   | ~$0.003--$0.015 |

**Strategies:**

- Use `gpt-4o-mini` (default) -- 15x cheaper than `gpt-4o` with sufficient quality.
- Truncate document content to 8000 tokens for insights.
- Limit context to top-5 chunks for RAG.

### Rate Limiting as Cost Control

Rate limits protect both the user experience and the budget:

| Endpoint        | Limit  | Effective max monthly cost |
| --------------- | ------ | -------------------------- |
| `/api/generate` | 5/min  | ~$6.50/user/month          |
| `/api/insights` | 10/min | ~$8.60/user/month          |
| `/api/query`    | 20/min | ~$8.60/user/month          |

---

## Python Service Performance

### Chunking Optimization

- `tiktoken` encoding is cached after first load (~100ms initialization, then sub-ms per call).
- Overlap ensures no context is lost at chunk boundaries.

### Async Processing

FastAPI routes use `async def` for I/O-bound operations (OpenAI API calls, Supabase queries), allowing the service to handle concurrent requests efficiently.

### Connection Pooling

Supabase client is initialized once and reused across requests. For high-traffic deployments, consider adding explicit connection pooling via PgBouncer.

---

## Caching Strategies

### What to Cache

| Data               | TTL       | Strategy                 |
| ------------------ | --------- | ------------------------ |
| Document list      | 30s       | `stale-while-revalidate` |
| Generated insights | Permanent | Store alongside document |
| Embeddings         | Permanent | Stored in pgvector       |
| Landing pages      | Permanent | Stored in Supabase       |
| Rate limit state   | 60s       | In-memory Map            |

### What NOT to Cache

- RAG responses (vary by context and question)
- Real-time document content (may be updated)

---

## Monitoring Metrics

Track these metrics to identify performance bottlenecks:

| Metric               | Target  | Alert Threshold |
| -------------------- | ------- | --------------- |
| API latency (p95)    | < 500ms | > 2s            |
| RAG response time    | < 3s    | > 10s           |
| Embedding batch time | < 2s    | > 5s            |
| Vector search time   | < 100ms | > 500ms         |
| Database query time  | < 50ms  | > 200ms         |
| Error rate           | < 1%    | > 5%            |
