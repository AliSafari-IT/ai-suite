# Troubleshooting Guide

Common issues and their solutions when working with AI Suite.

---

## Installation Issues

### `pnpm install` fails with workspace errors

**Symptom:** Package resolution fails with "workspace:\* not found."

**Solution:**

1. Ensure you are using pnpm 9+: `pnpm --version`.
2. Delete `node_modules` and `pnpm-lock.yaml`: `rm -rf node_modules pnpm-lock.yaml`.
3. Re-run: `pnpm install`.

### TypeScript compilation errors in shared packages

**Symptom:** `@repo/ui` or `@repo/utils` not resolving.

**Solution:**

1. Ensure the `exports` field in the package's `package.json` points to the source:
   ```json
   { "exports": { ".": "./src/index.ts" } }
   ```
2. Ensure the consuming app's `tsconfig.json` has `compilerOptions.paths` or the package is listed in `dependencies`.

---

## Runtime Issues

### "Environment validation failed" on startup

**Symptom:** Application crashes with missing env vars.

**Solution:**

1. Copy `env.template` to `.env.local` in the project root.
2. Fill in all required values.
3. If running an individual app, ensure the `.env.local` is accessible from the app's directory (or copy it there).

### "CSRF validation failed" (403)

**Symptom:** API requests from the browser return 403.

**Solution:**

- Ensure the app is accessed via the correct URL (not IP address when the Host header differs).
- For local development, access via `http://localhost:XXXX`, not `http://127.0.0.1:XXXX`.

### Rate limit exceeded (429)

**Symptom:** AI endpoints return 429 during heavy usage.

**Solution:**

- Wait for the rate limit window to reset (60 seconds).
- For development, temporarily increase limits in the route files.
- The `X-RateLimit-Reset` header indicates when the window resets.

---

## Python Service Issues

### Python service refuses to connect

**Symptom:** "FetchError: Connection refused" from Next.js apps.

**Solution:**

1. Ensure the Python service is running: `uvicorn main:app --reload --port 8000`.
2. Check `PYTHON_SERVICE_URL` in `.env.local` matches the running service URL.
3. Check CORS settings in `main.py` allow the frontend origin.

### "ModuleNotFoundError" in Python

**Symptom:** Import errors when starting the FastAPI service.

**Solution:**

1. Activate the virtual environment: `source venv/bin/activate` (or `.\venv\Scripts\Activate.ps1` on Windows).
2. Install dependencies: `pip install -r requirements.txt`.

### Embedding generation fails

**Symptom:** "OpenAI API error" or empty embeddings.

**Solution:**

1. Verify `OPENAI_API_KEY` is set in `packages/python-core/.env`.
2. Check your OpenAI account has billing enabled and sufficient credits.
3. Verify the API key has access to the `text-embedding-3-small` model.

---

## Supabase Issues

### RLS blocking all queries

**Symptom:** All database queries return empty results.

**Solution:**

- For server-side routes, ensure you use `getSupabaseAdmin()` (service role key) which bypasses RLS.
- For client-side queries, ensure the user is authenticated and `user_id` matches the logged-in user.
- Verify the service role key is correct in your environment variables.

### pgvector extension not available

**Symptom:** `ERROR: type "vector" does not exist`.

**Solution:**

1. In Supabase Dashboard, go to Database > Extensions.
2. Enable the `vector` extension.
3. Re-run the `supabase-schema.sql` script.

### Vector search returning no results

**Symptom:** Similarity search always returns empty.

**Solution:**

1. Verify embeddings are stored: `SELECT count(*) FROM document_chunks WHERE embedding IS NOT NULL`.
2. Lower the match threshold (default 0.7 may be too strict): try 0.5.
3. Ensure the query is being embedded with the same model as the chunks.

---

## Build Issues

### `turbo build` fails

**Symptom:** Build errors in one or more apps.

**Solution:**

1. Run `pnpm type-check` to identify TypeScript errors.
2. Run `pnpm lint` to find linting issues.
3. Build individual apps to isolate: `pnpm --filter ai-docs build`.

### Playwright tests fail

**Symptom:** E2E tests can't connect or find elements.

**Solution:**

1. Ensure the apps are running (E2E tests require running servers).
2. Install Playwright browsers: `npx playwright install`.
3. Verify port numbers match `playwright.config.ts`.

---

## Performance Issues

### Slow document upload

**Cause:** Large files take time to extract, chunk, and embed.

**Mitigation:**

- Consider streaming the upload progress.
- Chunk and embed in background (async job queue).
- Cache common embeddings.

### Slow RAG responses

**Cause:** Vector search + LLM generation adds latency.

**Mitigation:**

- Reduce `match_count` to retrieve fewer chunks.
- Use streaming responses (already implemented).
- Consider caching frequent queries.
