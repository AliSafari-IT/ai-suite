.PHONY: dev up down build logs ps clean restart health

# ─── Development ──────────────────────────────────────────
dev: ## Start all services in development mode with hot reload
	docker compose -f docker-compose.dev.yml up --build

dev-detach: ## Start dev stack in background
	docker compose -f docker-compose.dev.yml up --build -d

# ─── Production ───────────────────────────────────────────
build: ## Build all production images
	docker compose -f docker-compose.yml build

up: ## Start production stack (detached)
	docker compose -f docker-compose.yml up -d

down: ## Stop production stack
	docker compose -f docker-compose.yml down

down-dev: ## Stop development stack
	docker compose -f docker-compose.dev.yml down

# ─── Individual Services ─────────────────────────────────
dev-docs: ## Start only ai-docs + python-api in dev mode
	docker compose -f docker-compose.dev.yml up --build ai-docs python-api

dev-landing: ## Start only ai-landing + python-api in dev mode
	docker compose -f docker-compose.dev.yml up --build ai-landing python-api

dev-brain: ## Start only ai-brain + python-api in dev mode
	docker compose -f docker-compose.dev.yml up --build ai-brain python-api

dev-python: ## Start only python-api in dev mode
	docker compose -f docker-compose.dev.yml up --build python-api

# ─── Logs & Status ────────────────────────────────────────
logs: ## Follow logs for all services
	docker compose logs -f

logs-docs: ## Follow ai-docs logs
	docker compose logs -f ai-docs

logs-landing: ## Follow ai-landing logs
	docker compose logs -f ai-landing

logs-brain: ## Follow ai-brain logs
	docker compose logs -f ai-brain

logs-python: ## Follow python-api logs
	docker compose logs -f python-api

ps: ## List running containers
	docker compose ps

health: ## Check python-api health endpoint
	@curl -sf http://localhost:8000/health && echo " OK" || echo " FAIL"

# ─── Maintenance ──────────────────────────────────────────
restart: ## Restart all production services
	docker compose -f docker-compose.yml restart

rebuild: ## Rebuild and restart production stack (no cache)
	docker compose -f docker-compose.yml build --no-cache
	docker compose -f docker-compose.yml up -d

clean: ## Stop everything and remove volumes, images, orphans
	docker compose -f docker-compose.yml down --volumes --remove-orphans
	docker compose -f docker-compose.dev.yml down --volumes --remove-orphans

prune: ## Remove all dangling images and build cache
	docker image prune -f
	docker builder prune -f

# ─── Shell Access ─────────────────────────────────────────
shell-docs: ## Open shell in ai-docs container
	docker compose exec ai-docs sh

shell-landing: ## Open shell in ai-landing container
	docker compose exec ai-landing sh

shell-brain: ## Open shell in ai-brain container
	docker compose exec ai-brain sh

shell-python: ## Open shell in python-api container
	docker compose exec python-api sh

# ─── Help ─────────────────────────────────────────────────
help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-16s\033[0m %s\n", $$1, $$2}'

.DEFAULT_GOAL := help
