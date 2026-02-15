#!/usr/bin/env bash
set -euo pipefail

echo "Building all AI Suite containers for production..."

docker compose -f docker-compose.yml build "$@"

echo ""
echo "Build complete. Run 'scripts/up.sh' to start the stack."
