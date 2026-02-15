# Developer Onboarding Guide

Welcome to AI Suite. This guide walks you through everything you need to start contributing.

---

## Prerequisites

| Tool    | Version | Installation                          |
| ------- | ------- | ------------------------------------- |
| Node.js | >= 18   | [nodejs.org](https://nodejs.org/)     |
| pnpm    | >= 9    | `npm install -g pnpm`                 |
| Python  | >= 3.10 | [python.org](https://www.python.org/) |
| Git     | Latest  | [git-scm.com](https://git-scm.com/)   |

Optional but recommended:

| Tool         | Purpose                                   |
| ------------ | ----------------------------------------- |
| VS Code      | IDE with TypeScript + Tailwind extensions |
| Supabase CLI | Local database development                |
| Docker       | Running the Python service in a container |

---

## Initial Setup

### 1. Clone

```bash
git clone https://github.com/your-username/ai-suite.git
cd ai-suite
```

### 2. Install Dependencies

```bash
pnpm install
```

This installs dependencies for all workspaces in parallel.

### 3. Configure Environment

```bash
cp env.template .env.local
```

Edit `.env.local` with your Supabase and OpenAI credentials. Copy or symlink it to each app:

```bash
# PowerShell (Windows)
Copy-Item .env.local apps\ai-docs\.env.local
Copy-Item .env.local apps\ai-landing\.env.local
Copy-Item .env.local apps\ai-brain\.env.local
```

### 4. Set Up Database

1. Create a Supabase project at [supabase.com](https://supabase.com/).
2. Enable the pgvector extension (Database > Extensions).
3. Open the SQL Editor and run the contents of `supabase-schema.sql`.

### 5. Set Up Python Service

```bash
cd packages/python-core
python -m venv venv

# PowerShell
.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Create `packages/python-core/.env`:

```
OPENAI_API_KEY=sk-your-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-key
```

### 6. Start Everything

```bash
# Terminal 1: All Next.js apps
pnpm dev

# Terminal 2: Python service
pnpm dev:python
```

---

## Project Conventions

### Code Style

- **TypeScript strict mode** in all frontend code.
- **No `any`** types unless absolutely necessary (ESLint warns).
- **No `console.log`** in production code (use `console.warn` or `console.error`).
- **Prettier** formats automatically on pre-commit via Husky.
- **Server components** by default; use `"use client"` only when needed.

### File Naming

| Type       | Convention                   | Example               |
| ---------- | ---------------------------- | --------------------- |
| Components | kebab-case                   | `app-layout.tsx`      |
| Pages      | folder/page.tsx (App Router) | `dashboard/page.tsx`  |
| API routes | folder/route.ts              | `api/upload/route.ts` |
| Hooks      | use-\*.ts                    | `use-documents.ts`    |
| Tests      | \*.test.ts                   | `api.test.ts`         |
| Utils      | kebab-case                   | `rate-limit.ts`       |

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add document rename functionality
fix: resolve CSRF validation for localhost
docs: update RAG pipeline documentation
chore: upgrade Turborepo to 2.0
test: add rate limiting unit tests
```

---

## How to Add a New App to the Monorepo

1. **Create the app directory:**

   ```bash
   mkdir apps/ai-new-app
   cd apps/ai-new-app
   npx create-next-app@14 . --typescript --tailwind --eslint --app --src-dir
   ```

2. **Add workspace dependencies:**

   Edit `apps/ai-new-app/package.json`:

   ```json
   {
     "dependencies": {
       "@repo/ui": "workspace:*",
       "@repo/utils": "workspace:*"
     }
   }
   ```

3. **Configure Tailwind** to include shared UI styles:

   ```typescript
   // tailwind.config.ts
   content: ["./src/**/*.{ts,tsx}", "../../packages/ui/src/**/*.{ts,tsx}"];
   ```

4. **Add a dev script** in root `package.json`:

   ```json
   "dev:ai-new-app": "pnpm --filter ai-new-app dev"
   ```

5. Run `pnpm install` from the root to link workspaces.

---

## How to Add a New Python Module

1. **Create the module** in `packages/python-core/core/`:

   ```python
   # core/my_module.py
   async def my_function(data: str) -> dict:
       ...
   ```

2. **Create the router** in `packages/python-core/routers/`:

   ```python
   # routers/my_router.py
   from fastapi import APIRouter
   router = APIRouter(prefix="/api/my-module", tags=["my-module"])

   @router.post("/action")
   async def action_endpoint(request: ActionRequest):
       ...
   ```

3. **Register the router** in `main.py`:

   ```python
   from routers.my_router import router as my_router
   app.include_router(my_router)
   ```

4. **Add dependencies** to `requirements.txt`.

---

## How to Extend the AI Pipelines

### Add a New AI Feature to an Existing App

1. **Create the API route** in `src/app/api/`:

   ```typescript
   // src/app/api/my-feature/route.ts
   import { openai } from "@ai-sdk/openai";
   import { generateObject } from "ai";
   import { z } from "zod";
   import { checkRateLimit } from "@repo/utils";

   export async function POST(req: NextRequest) {
     // 1. Rate limit
     // 2. Validate input
     // 3. Call OpenAI
     // 4. Return response
   }
   ```

2. **Create the UI** -- add a page or component.

3. **Create a hook** if the feature requires client-side state management.

### Add a New Structured Output

Use `generateObject` from the Vercel AI SDK with a Zod schema:

```typescript
const { object } = await generateObject({
  model: openai("gpt-4o-mini"),
  schema: z.object({
    field1: z.string(),
    field2: z.array(z.string()),
  }),
  prompt: "Your prompt here...",
});
```

---

## How to Run Tests

### Unit Tests (Vitest)

```bash
# All apps
pnpm test

# Single app
pnpm --filter ai-docs test

# Watch mode
pnpm --filter ai-docs test:watch
```

### E2E Tests (Playwright)

```bash
# Install browsers (first time only)
npx playwright install

# Run (requires apps to be running)
pnpm test:e2e
```

### Type Checking

```bash
pnpm type-check
```

---

## How to Debug

### Next.js API Routes

1. Add `console.error` statements in the route handler.
2. Check the terminal running `pnpm dev`.
3. Use the browser DevTools Network tab to inspect request/response.

### Python FastAPI

1. Access Swagger UI at [http://localhost:8000/docs](http://localhost:8000/docs).
2. Test endpoints directly from the interactive documentation.
3. Check the terminal running `uvicorn` for error logs.

### Supabase Queries

1. Use the Supabase Dashboard SQL Editor to test queries directly.
2. Check RLS policies if queries return empty results.
3. Test with the service role key (bypasses RLS) to isolate policy issues.

---

## Recommended VS Code Extensions

| Extension                 | Purpose                           |
| ------------------------- | --------------------------------- |
| Tailwind CSS IntelliSense | Autocomplete for Tailwind classes |
| ESLint                    | Inline lint warnings              |
| Prettier                  | Auto-format on save               |
| TypeScript Importer       | Auto-import management            |
| Python                    | Python linting, IntelliSense      |
| Mermaid Preview           | Preview Mermaid diagrams in docs  |
