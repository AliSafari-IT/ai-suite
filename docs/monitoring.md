# Logging & Monitoring Guide

How to observe, debug, and audit the AI Suite platform in production.

---

## Logging Strategy

### Frontend Logging (Next.js)

| Level           | Usage                                    | Example                                                    |
| --------------- | ---------------------------------------- | ---------------------------------------------------------- |
| `console.error` | API route failures, unhandled exceptions | `catch (err) { console.error("Upload failed:", err); }`    |
| `console.warn`  | Deprecations, fallback paths             | `console.warn("Missing optional config");`                 |
| Structured JSON | Production log aggregation               | `{ level: "error", route: "/api/upload", message: "..." }` |

**Note:** `console.log` is prohibited by ESLint and will produce a warning. Use `console.warn` or `console.error` instead.

### Python Logging (FastAPI)

FastAPI uses Python's built-in `logging` module:

```python
import logging
logger = logging.getLogger(__name__)

logger.info("Processing document %s", document_id)
logger.error("Embedding failed: %s", str(error))
```

Configure log level via environment variable:

```
LOG_LEVEL=INFO   # DEBUG, INFO, WARNING, ERROR, CRITICAL
```

---

## Audit Trail

### What Is Audited

| Event                 | Resource Type  | Metadata             |
| --------------------- | -------------- | -------------------- |
| Document upload       | `document`     | file_type, file_size |
| Document delete       | `document`     | title                |
| Note create           | `note`         | tags_count           |
| Note delete           | `note`         | title                |
| Landing page generate | `landing_page` | business_idea_length |
| Landing page delete   | `landing_page` | hero_title           |

### Audit Log Schema

```sql
audit_logs (
  id            uuid PRIMARY KEY,
  action        text NOT NULL,       -- e.g., "document.delete"
  user_id       uuid,                -- Who performed the action
  resource_type text NOT NULL,       -- e.g., "document"
  resource_id   text,                -- ID of the affected resource
  metadata      jsonb DEFAULT '{}',  -- Additional context
  created_at    timestamptz          -- When it happened
)
```

### Writing Audit Logs

```typescript
import { createAuditLog } from "@repo/utils";

await createAuditLog({
  action: "document.delete",
  user_id: session.user.id,
  resource_type: "document",
  resource_id: documentId,
  metadata: { title: document.title },
});
```

### Querying Audit Logs

```sql
-- All actions by a user in the last 7 days
SELECT * FROM audit_logs
WHERE user_id = 'uuid'
  AND created_at > now() - interval '7 days'
ORDER BY created_at DESC;

-- All deletes across the platform
SELECT * FROM audit_logs
WHERE action LIKE '%.delete'
ORDER BY created_at DESC
LIMIT 100;
```

---

## Rate Limit Monitoring

### Current Rate Limit Configuration

| Endpoint        | Max Requests | Window |
| --------------- | ------------ | ------ |
| `/api/upload`   | 10           | 60s    |
| `/api/query`    | 20           | 60s    |
| `/api/insights` | 10           | 60s    |
| `/api/generate` | 5            | 60s    |
| `/api/export`   | 10           | 60s    |

### Response Headers

Every rate-limited response includes:

```
X-RateLimit-Remaining: 3
X-RateLimit-Reset: 1707000060000
```

### Monitoring Rate Limit Hits

Track 429 responses in your log aggregator. High 429 rates indicate:

- A user is hitting limits (expected, inform them)
- A bot or abuse attempt (consider IP blocking)
- Limits are too restrictive (increase if legitimate usage)

---

## Health Checks

### Python FastAPI

```
GET http://localhost:8000/health
Response: { "status": "healthy" }
```

### Next.js Apps

Create a health endpoint in each app (recommended):

```typescript
// src/app/api/health/route.ts
export async function GET() {
  return Response.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version,
  });
}
```

---

## Error Tracking (Recommended)

For production deployments, integrate an error tracking service:

| Service              | Integration                                            |
| -------------------- | ------------------------------------------------------ |
| **Sentry**           | `@sentry/nextjs` for frontend, `sentry-sdk` for Python |
| **LogRocket**        | Session replay + error tracking                        |
| **Vercel Analytics** | Built-in for Vercel deployments                        |

---

## Dashboard Metrics (Recommended)

Key metrics to track in a monitoring dashboard:

### Application Health

| Metric      | Source                 | Target |
| ----------- | ---------------------- | ------ |
| Uptime      | Health checks          | 99.9%  |
| Error rate  | Log aggregation        | < 1%   |
| P95 latency | Vercel/Railway metrics | < 2s   |

### AI Usage

| Metric               | Source           | Alert             |
| -------------------- | ---------------- | ----------------- |
| OpenAI API spend     | OpenAI dashboard | > $50/day         |
| Embeddings generated | Audit logs       | Trend monitoring  |
| RAG queries          | Rate limit logs  | Spike detection   |
| Documents processed  | Audit logs       | Capacity planning |

### Database

| Metric            | Source             | Alert           |
| ----------------- | ------------------ | --------------- |
| Connection count  | Supabase dashboard | > 80% pool      |
| Query latency     | Supabase logs      | > 200ms         |
| Storage usage     | Supabase dashboard | > 80% quota     |
| Vector index size | `pg_indexes`       | Growth tracking |

---

## Alerting Strategy

| Severity     | Condition                         | Action             |
| ------------ | --------------------------------- | ------------------ |
| **Critical** | Service down (health check fails) | Page on-call       |
| **High**     | Error rate > 5% for 5 minutes     | Slack notification |
| **Medium**   | P95 latency > 5s                  | Email notification |
| **Low**      | Daily OpenAI spend > threshold    | Daily digest       |
