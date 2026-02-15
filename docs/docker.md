# Docker Guide

Complete Docker setup for the AI Suite monorepo.

## Table of Contents

- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Development Mode](#development-mode)
- [Production Mode](#production-mode)
- [File Structure](#file-structure)
- [Environment Variables](#environment-variables)
- [Connecting to Supabase](#connecting-to-supabase)
- [pnpm Workspaces in Docker](#pnpm-workspaces-in-docker)
- [Commands Reference](#commands-reference)
- [Troubleshooting](#troubleshooting)

---

## Architecture

```mermaid
graph TB
    subgraph "Docker Network: ai-suite"
        DOCS[ai-docs :3001]
        LAND[ai-landing :3002]
        BRAIN[ai-brain :3003]
        PY[python-api :8000]
    end

    DOCS --> PY
    LAND --> PY
    BRAIN --> PY
    PY --> SB[(Supabase)]
    DOCS --> SB
    LAND --> SB
    BRAIN --> SB
```

| Service    | Port | Technology | Description                |
| ---------- | ---- | ---------- | -------------------------- |
| ai-docs    | 3001 | Next.js 14 | Document Search & Insights |
| ai-landing | 3002 | Next.js 14 | Landing Page Generator     |
| ai-brain   | 3003 | Next.js 14 | Personal Knowledge Hub     |
| python-api | 8000 | FastAPI    | AI/ML Microservice         |

## Quick Start

```bash
# 1. Clone and enter the repo
git clone <repo-url> && cd ai-suite

# 2. Copy environment template
cp env.template .env

# 3. Fill in your API keys in .env

# 4. Start everything (development)
bash scripts/dev.sh

# 5. Or start everything (production)
bash scripts/build.sh && bash scripts/up.sh
```

## Development Mode

Development mode provides **hot reload** for all services. Source code is mounted as volumes so changes are reflected immediately.

```bash
# Start all services with hot reload
bash scripts/dev.sh

# Start specific services only
docker compose -f docker-compose.dev.yml up ai-docs python-api

# Rebuild after dependency changes
docker compose -f docker-compose.dev.yml up --build

# View logs
docker compose -f docker-compose.dev.yml logs -f ai-docs

# Stop
bash scripts/down.sh --dev
```

### How Hot Reload Works

- **Next.js apps**: Source directories (`apps/*`, `packages/*`) are bind-mounted into containers. Next.js Fast Refresh picks up changes instantly.
- **Python API**: The `packages/python-core` directory is bind-mounted. Uvicorn runs with `--reload` flag.
- **node_modules**: Stored in anonymous Docker volumes to avoid overwriting host modules and to improve performance.

## Production Mode

Production mode builds optimized, standalone containers using multi-stage Dockerfiles.

```bash
# Build all images
bash scripts/build.sh

# Start the stack (detached)
bash scripts/up.sh

# Check status
docker compose ps

# View logs
docker compose logs -f

# Stop
bash scripts/down.sh
```

### Production Optimizations

| Optimization       | Details                                                              |
| ------------------ | -------------------------------------------------------------------- |
| Multi-stage builds | Dependencies cached separately from source                           |
| Next.js standalone | Output only the files needed to run (no node_modules)                |
| Alpine base images | ~150MB vs ~900MB for full Node images                                |
| Non-root users     | Containers run as `nextjs` (uid 1001) and `appuser` (uid 1001)       |
| Health checks      | Python API has built-in health checks; Next.js services depend on it |
| Layer caching      | pnpm lockfile and requirements.txt copied first for cache efficiency |

## File Structure

```
ai-suite/
├── .dockerignore              # Root ignore for Docker builds
├── Dockerfile.dev             # Shared dev Dockerfile for Next.js apps
├── docker-compose.yml         # Production compose
├── docker-compose.dev.yml     # Development compose with hot reload
├── scripts/
│   ├── dev.sh                 # Start development stack
│   ├── build.sh               # Build production images
│   ├── up.sh                  # Start production stack
│   └── down.sh                # Stop stack (dev or prod)
├── apps/
│   ├── ai-docs/
│   │   └── Dockerfile         # Production multi-stage build
│   ├── ai-landing/
│   │   └── Dockerfile         # Production multi-stage build
│   └── ai-brain/
│       └── Dockerfile         # Production multi-stage build
└── packages/
    └── python-core/
        ├── Dockerfile         # Multi-stage (production + development targets)
        └── .dockerignore      # Python-specific ignore
```

## Environment Variables

Create a `.env` file in the repo root (copy from `env.template`):

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# OpenAI
OPENAI_API_KEY=sk-...
```

All services read from this single `.env` file. Docker Compose automatically loads it.

### Variable Mapping

| `.env` Variable                 | Container Variable                                   | Services     |
| ------------------------------- | ---------------------------------------------------- | ------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_URL`          | All          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `NEXT_PUBLIC_SUPABASE_ANON_KEY`                      | Next.js apps |
| `SUPABASE_SERVICE_ROLE_KEY`     | `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SERVICE_KEY` | All          |
| `OPENAI_API_KEY`                | `OPENAI_API_KEY`                                     | All          |

The `PYTHON_SERVICE_URL` is set automatically to `http://python-api:8000` using Docker's internal DNS.

## Connecting to Supabase

### Cloud Supabase (Recommended)

1. Create a project at [supabase.com](https://supabase.com)
2. Run the schema from `supabase-schema.sql` in the SQL editor
3. Copy your project URL and keys into `.env`

### Local Supabase (via Supabase CLI)

```bash
# Install Supabase CLI
npx supabase init
npx supabase start

# This gives you local URLs and keys
# Update .env with the local values:
# NEXT_PUBLIC_SUPABASE_URL=http://host.docker.internal:54321
# NEXT_PUBLIC_SUPABASE_ANON_KEY=<local-anon-key>
# SUPABASE_SERVICE_ROLE_KEY=<local-service-key>
```

> **Note**: Use `host.docker.internal` instead of `localhost` when connecting from Docker containers to services on the host.

## pnpm Workspaces in Docker

### How It Works

The monorepo uses pnpm workspaces. Docker builds handle this by:

1. **Copying workspace config first** — `pnpm-workspace.yaml`, `pnpm-lock.yaml`, and all `package.json` files
2. **Installing dependencies** — `pnpm install --frozen-lockfile` resolves workspace links
3. **Copying source code** — Only after deps are cached
4. **Building with filters** — `pnpm --filter <app> build` builds only the target app and its workspace dependencies

### Adding a New Workspace Package

If you add a new package to `packages/`:

1. Add its `package.json` to the `COPY` commands in each Dockerfile that needs it
2. Add volume mounts in `docker-compose.dev.yml` if needed for hot reload
3. Rebuild: `docker compose -f docker-compose.dev.yml up --build`

## Commands Reference

| Command                            | Description                                    |
| ---------------------------------- | ---------------------------------------------- |
| `bash scripts/dev.sh`              | Start all services in dev mode with hot reload |
| `bash scripts/build.sh`            | Build production Docker images                 |
| `bash scripts/up.sh`               | Start production stack (detached)              |
| `bash scripts/down.sh`             | Stop production stack                          |
| `bash scripts/down.sh --dev`       | Stop development stack                         |
| `docker compose ps`                | List running containers                        |
| `docker compose logs -f <service>` | Follow logs for a service                      |
| `docker compose exec <service> sh` | Open shell in a container                      |

### PowerShell Equivalents

```powershell
# Development
docker compose -f docker-compose.dev.yml up --build

# Production
docker compose -f docker-compose.yml build
docker compose -f docker-compose.yml up -d

# Stop
docker compose -f docker-compose.yml down
docker compose -f docker-compose.dev.yml down
```

## Troubleshooting

### Container fails to start

```bash
# Check logs
docker compose logs <service-name>

# Rebuild from scratch
docker compose down --volumes
docker compose build --no-cache
docker compose up
```

### Port conflicts

If ports 3001-3003 or 8000 are in use, either stop the conflicting process or override ports:

```bash
# In docker-compose.yml, change the host port (left side):
# ports:
#   - "4001:3001"   # Map host 4001 → container 3001
```

### pnpm install fails in Docker

```bash
# Ensure lockfile is up to date
pnpm install
git add pnpm-lock.yaml
```

### Hot reload not working

- Ensure volumes are correctly mounted in `docker-compose.dev.yml`
- On Windows/macOS, Docker Desktop file sharing must include the repo directory
- Try restarting: `docker compose -f docker-compose.dev.yml restart <service>`

### Python dependency issues

```bash
# Rebuild Python container after adding new packages
docker compose -f docker-compose.dev.yml build python-api
docker compose -f docker-compose.dev.yml up python-api
```

### Cannot connect to Supabase from containers

- Use `host.docker.internal` instead of `localhost` for local Supabase
- Ensure Supabase URL doesn't have a trailing slash
- Verify keys are correct in `.env`
