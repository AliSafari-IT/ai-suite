#!/usr/bin/env bash
set -euo pipefail

echo "Starting AI Suite in production mode..."
echo "  ai-docs:    http://localhost:3001"
echo "  ai-landing: http://localhost:3002"
echo "  ai-brain:   http://localhost:3003"
echo "  python-api: http://localhost:8000"
echo ""

docker compose -f docker-compose.yml up -d "$@"

echo ""
echo "Stack is running. Use 'docker compose logs -f' to follow logs."
