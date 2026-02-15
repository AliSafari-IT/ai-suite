#!/usr/bin/env bash
set -euo pipefail

echo "Stopping AI Suite..."

if [ "${1:-}" = "--dev" ]; then
  docker compose -f docker-compose.dev.yml down "$@"
else
  docker compose -f docker-compose.yml down "$@"
fi

echo "Stack stopped."
