# Security Best Practices

This document describes the security measures implemented across AI Suite.

---

## Security Layers

```
┌─────────────────────────────────────────────┐
│ Layer 1: Transport Security (HTTPS/TLS)     │
├─────────────────────────────────────────────┤
│ Layer 2: Security Headers (Middleware)      │
├─────────────────────────────────────────────┤
│ Layer 3: CSRF Protection (Origin Check)     │
├─────────────────────────────────────────────┤
│ Layer 4: Authentication (Supabase Auth)     │
├─────────────────────────────────────────────┤
│ Layer 5: Rate Limiting (Sliding Window)     │
├─────────────────────────────────────────────┤
│ Layer 6: Input Sanitization (XSS Defense)   │
├─────────────────────────────────────────────┤
│ Layer 7: Row Level Security (PostgreSQL)    │
├─────────────────────────────────────────────┤
│ Layer 8: Audit Logging (Supabase Table)     │
└─────────────────────────────────────────────┘
```

---

## 1. Security Headers

Every response from all three applications includes security headers set by `middleware.ts`:

| Header                   | Value                                      | Purpose                    |
| ------------------------ | ------------------------------------------ | -------------------------- |
| `X-Content-Type-Options` | `nosniff`                                  | Prevent MIME-type sniffing |
| `X-Frame-Options`        | `DENY`                                     | Prevent clickjacking       |
| `X-XSS-Protection`       | `1; mode=block`                            | Legacy XSS filter          |
| `Referrer-Policy`        | `strict-origin-when-cross-origin`          | Control referrer leakage   |
| `Permissions-Policy`     | `camera=(), microphone=(), geolocation=()` | Disable browser APIs       |

---

## 2. CSRF Protection

All mutation endpoints (`POST`, `PUT`, `PATCH`, `DELETE`) validate the `Origin` header against the `Host` header:

```typescript
if (req.method === "POST" || req.method === "PUT" || ...) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    const originUrl = new URL(origin);
    if (originUrl.host !== host) {
      return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
    }
  }
}
```

This prevents cross-site request forgery by ensuring requests originate from the same domain.

---

## 3. Rate Limiting

AI endpoints are rate-limited using an in-memory sliding window algorithm (`@repo/utils/rate-limit.ts`):

| Endpoint        | Limit       | Window   |
| --------------- | ----------- | -------- |
| `/api/upload`   | 10 requests | 1 minute |
| `/api/query`    | 20 requests | 1 minute |
| `/api/insights` | 10 requests | 1 minute |
| `/api/generate` | 5 requests  | 1 minute |

**Implementation:**

```typescript
const limit = checkRateLimit(`insights:${ip}`, {
  windowMs: 60_000,
  maxRequests: 10,
});
if (!limit.allowed) {
  return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
}
```

Rate limit state is stored in a `Map` and resets per window. For multi-instance deployments, replace with Redis-backed rate limiting.

---

## 4. Input Sanitization

All user-provided text is sanitized before processing:

```typescript
function sanitizeInput(input: string): string {
  return input
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}
```

HTML content is additionally stripped of script tags and inline event handlers:

```typescript
function sanitizeHtml(html: string): string {
  let cleaned = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
  cleaned = cleaned.replace(/on\w+\s*=\s*"[^"]*"/gi, "");
  return cleaned;
}
```

---

## 5. File Upload Validation

Uploaded files are validated for type and size:

```typescript
const allowedExtensions = ["pdf", "docx", "txt", "md", "csv"];
const maxFileSizeMB = 50;

validateFileType(filename, allowedExtensions); // Extension whitelist
validateFileSize(sizeBytes, maxFileSizeMB); // Size cap
```

---

## 6. Row Level Security (RLS)

Every table in Supabase has RLS enabled. Policies enforce:

- **Users** can only CRUD their own rows (matched on `user_id = auth.uid()`).
- **Chunk tables** inherit access from their parent table via `EXISTS` subqueries.
- **Service role** bypasses RLS for server-side operations.

See [Database Schema](./database-schema.md) for full policy definitions.

---

## 7. Environment Variable Validation

Environment variables are validated at startup using Zod:

```typescript
const envSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  PYTHON_SERVICE_URL: z.string().url().default("http://localhost:8000"),
});
```

This prevents the application from starting with missing or malformed configuration.

---

## 8. Audit Logging

Sensitive operations are logged to the `audit_logs` table:

```typescript
await createAuditLog({
  action: "document.delete",
  user_id: userId,
  resource_type: "document",
  resource_id: documentId,
  metadata: { reason: "user_request" },
});
```

Audit logs are immutable and RLS-protected (users can only view their own logs).

---

## 9. Secret Management

- **Never** commit secrets to the repository.
- Use `.env.local` files (gitignored) for local development.
- Use Vercel environment variables for production.
- The `env.template` file documents required variables without exposing values.
- The `.gitignore` excludes all `.env*` files except templates.

---

## Security Checklist

- [x] HTTPS enforced in production (Vercel default)
- [x] Security headers on all responses
- [x] CSRF protection on mutations
- [x] Rate limiting on AI endpoints
- [x] Input sanitization (XSS prevention)
- [x] File type and size validation
- [x] RLS policies on all tables
- [x] Zod environment validation
- [x] Audit logging
- [x] No secrets in repository
