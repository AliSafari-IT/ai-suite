# Deployment Guide

This guide covers deploying all components of the AI Suite monorepo.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Architecture Overview](#architecture-overview)
- [GitHub Actions Workflows](#github-actions-workflows)
- [Setting Up Secrets](#setting-up-secrets)
- [Next.js Apps (Vercel)](#nextjs-apps-vercel)
- [Python Service (Fly.io)](#python-service-flyio)
- [Supabase](#supabase)
- [Branch Protection Rules](#branch-protection-rules)
- [Rollback Strategy](#rollback-strategy)
- [Environment Configuration](#environment-configuration)

---

## Prerequisites

- GitHub repository with Actions enabled
- [Vercel](https://vercel.com) account (for Next.js apps)
- [Fly.io](https://fly.io) account (for Python service)
- [Supabase](https://supabase.com) project
- OpenAI API key

## Architecture Overview

```mermaid
graph TB
    subgraph "GitHub"
        PR[Pull Request] --> CI[ci.yml]
        PR --> PV[preview.yml]
        Push[Push to main] --> DN[deploy-next.yml]
        Push --> DP[deploy-python.yml]
    end

    subgraph "CI Pipeline"
        CI --> Lint[Lint & Type Check]
        CI --> Test[Unit Tests]
        CI --> PyTest[Python Tests]
        CI --> Build[Build]
        CI --> E2E[E2E Tests]
    end

    subgraph "Deployment"
        DN --> V1[Vercel: ai-docs]
        DN --> V2[Vercel: ai-landing]
        DN --> V3[Vercel: ai-brain]
        DP --> Docker[Docker Build]
        Docker --> GHCR[GitHub Container Registry]
        GHCR --> Fly[Fly.io]
    end

    subgraph "Preview"
        PV --> PV1[Preview: ai-docs]
        PV --> PV2[Preview: ai-landing]
        PV --> PV3[Preview: ai-brain]
    end
```

## GitHub Actions Workflows

### 1. CI (`ci.yml`)

**Trigger:** Pull requests and pushes to `main`

| Job              | Description                      | Dependencies     |
| ---------------- | -------------------------------- | ---------------- |
| `lint-typecheck` | ESLint + TypeScript checks       | None             |
| `test`           | Unit tests (Node 18 & 20 matrix) | None             |
| `test-python`    | Python lint + type check + tests | None             |
| `build`          | Turborepo build all apps         | `lint-typecheck` |
| `e2e`            | Playwright end-to-end tests      | `build`          |
| `status-check`   | Aggregated pass/fail gate        | All jobs         |

### 2. Deploy Next.js (`deploy-next.yml`)

**Trigger:** Push to `main` or manual dispatch

- Detects which apps changed via git diff
- Only deploys apps with file changes (or shared packages)
- Supports manual deployment of specific apps
- Supports staging and production environments

### 3. Deploy Python (`deploy-python.yml`)

**Trigger:** Push to `main` (only when `packages/python-core/**` changes)

- Runs Python tests first
- Builds Docker image with multi-stage build
- Pushes to GitHub Container Registry (GHCR)
- Deploys to Fly.io
- Runs health check after deployment

### 4. Preview (`preview.yml`)

**Trigger:** Pull request opened/updated

- Creates preview deployments for all three apps
- Posts/updates a comment on the PR with preview URLs

## Setting Up Secrets

Navigate to your GitHub repository: **Settings > Secrets and variables > Actions**

### Required Secrets

| Secret                         | Description                      | Source                                                  |
| ------------------------------ | -------------------------------- | ------------------------------------------------------- |
| `VERCEL_TOKEN`                 | Vercel API token                 | [Vercel Dashboard](https://vercel.com/account/tokens)   |
| `VERCEL_ORG_ID`                | Vercel organization/user ID      | `.vercel/project.json` after `vercel link`              |
| `VERCEL_AI_DOCS_PROJECT_ID`    | Vercel project ID for ai-docs    | `vercel link` in apps/ai-docs                           |
| `VERCEL_AI_LANDING_PROJECT_ID` | Vercel project ID for ai-landing | `vercel link` in apps/ai-landing                        |
| `VERCEL_AI_BRAIN_PROJECT_ID`   | Vercel project ID for ai-brain   | `vercel link` in apps/ai-brain                          |
| `FLY_API_TOKEN`                | Fly.io API token                 | `fly tokens create deploy`                              |
| `SUPABASE_URL`                 | Supabase project URL             | Supabase Dashboard > Settings > API                     |
| `SUPABASE_ANON_KEY`            | Supabase anon/public key         | Supabase Dashboard > Settings > API                     |
| `SUPABASE_SERVICE_KEY`         | Supabase service role key        | Supabase Dashboard > Settings > API                     |
| `OPENAI_API_KEY`               | OpenAI API key                   | [OpenAI Platform](https://platform.openai.com/api-keys) |

### Optional Secrets (for Turborepo Remote Cache)

| Secret        | Description               |
| ------------- | ------------------------- |
| `TURBO_TOKEN` | Vercel remote cache token |
| `TURBO_TEAM`  | Vercel team slug          |

### Setup Steps

```bash
# 1. Install Vercel CLI
pnpm add -g vercel

# 2. Link each app (run in each app directory)
cd apps/ai-docs && vercel link
cd apps/ai-landing && vercel link
cd apps/ai-brain && vercel link

# 3. Get Vercel org/project IDs from .vercel/project.json

# 4. Install Fly CLI
# Windows: iwr https://fly.io/install.ps1 -useb | iex
# macOS: brew install flyctl

# 5. Create Fly app
cd packages/python-core
fly launch --no-deploy

# 6. Set Fly secrets
fly secrets set SUPABASE_URL=<url>
fly secrets set SUPABASE_SERVICE_KEY=<key>
fly secrets set OPENAI_API_KEY=<key>

# 7. Get Fly deploy token
fly tokens create deploy
```

## Next.js Apps (Vercel)

### Initial Setup

1. Create a Vercel project for each app
2. Link the project to your GitHub repo
3. Set the root directory to the app path (e.g., `apps/ai-docs`)
4. Configure environment variables in Vercel Dashboard

### Environment Variables (per app in Vercel)

```
NEXT_PUBLIC_SUPABASE_URL=<supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-key>
OPENAI_API_KEY=<openai-key>
PYTHON_SERVICE_URL=https://ai-suite-python.fly.dev
```

### Custom Domains

Configure in Vercel Dashboard: **Project > Settings > Domains**

## Python Service (Fly.io)

### Initial Setup

```bash
cd packages/python-core

# Create app
fly launch --name ai-suite-python --region iad --no-deploy

# Set secrets
fly secrets set SUPABASE_URL=<url>
fly secrets set SUPABASE_SERVICE_KEY=<key>
fly secrets set OPENAI_API_KEY=<key>

# Deploy
fly deploy
```

### Scaling

```bash
# Scale to 2 machines
fly scale count 2

# Increase memory
fly scale memory 1024

# Use dedicated CPU
fly scale vm shared-cpu-2x
```

### Docker (Alternative Hosting)

```bash
cd packages/python-core

# Build image
docker build -t ai-suite-python .

# Run locally
docker run -p 8000:8000 \
  -e SUPABASE_URL=<url> \
  -e SUPABASE_SERVICE_KEY=<key> \
  -e OPENAI_API_KEY=<key> \
  ai-suite-python

# Push to any registry
docker tag ai-suite-python ghcr.io/<owner>/ai-suite/python-core:latest
docker push ghcr.io/<owner>/ai-suite/python-core:latest
```

## Supabase

### Migrations

Place SQL migration files in `supabase/migrations/`:

```bash
# Apply migrations locally
supabase db push

# Generate migration from diff
supabase db diff --use-migra -f <migration-name>
```

### Production Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Run the schema from `supabase-schema.sql`
3. Enable the `vector` extension
4. Configure RLS policies (included in schema)
5. Set up storage buckets for document uploads

## Branch Protection Rules

Configure in **Settings > Branches > Add branch protection rule**:

| Rule                              | Value                                          |
| --------------------------------- | ---------------------------------------------- |
| Branch name pattern               | `main`                                         |
| Require pull request reviews      | Yes (1 reviewer)                               |
| Require status checks to pass     | Yes                                            |
| Required status checks            | `CI Status`, `lint-typecheck`, `test`, `build` |
| Require branches to be up to date | Yes                                            |
| Include administrators            | Yes                                            |
| Allow force pushes                | No                                             |
| Allow deletions                   | No                                             |

## Rollback Strategy

### Next.js (Vercel)

```bash
# List recent deployments
vercel ls --app ai-docs

# Promote a previous deployment to production
vercel promote <deployment-url> --yes
```

### Python Service (Fly.io)

```bash
# List releases
fly releases --config packages/python-core/fly.toml

# Rollback to previous release
fly deploy --image <previous-image-ref> --config packages/python-core/fly.toml
```

### Database (Supabase)

- Always create backups before migrations
- Use reversible migrations with `up` and `down` scripts
- Point-in-time recovery available on Supabase Pro plan

## Environment Configuration

### Development

```bash
# Copy template and fill values
cp env.template .env.local
```

### Staging

- Use separate Supabase project
- Use Vercel preview environment
- Use Fly.io staging app: `fly launch --name ai-suite-python-staging`

### Production

- All secrets stored in GitHub Actions / Vercel / Fly.io
- Never commit secrets to repository
- Rotate keys quarterly
- Use separate Supabase project with production-tier plan

## Monitoring

### Vercel

- Built-in analytics at [vercel.com/analytics](https://vercel.com/analytics)
- Web Vitals tracking
- Function execution logs

### Fly.io

```bash
# View logs
fly logs --config packages/python-core/fly.toml

# Monitor metrics
fly dashboard
```

### Supabase

- Dashboard metrics for database, auth, storage
- Enable query performance insights
- Set up alerts for connection pool exhaustion
