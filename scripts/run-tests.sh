#!/usr/bin/env bash
# Run PostgreSQL + MongoDB (Docker), migrate/seed, and backend integration tests.
# Usage: from repo root, ./scripts/run-tests.sh

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required to start PostgreSQL and MongoDB."
  echo "Install Docker (or docker.io) and ensure you can run: docker compose version"
  exit 1
fi

export COMPOSE_FILE="${COMPOSE_FILE:-$ROOT/docker-compose.yml}"

echo "==> Starting databases..."
docker compose up -d postgres mongodb

echo "==> Waiting for PostgreSQL..."
for i in $(seq 1 60); do
  if docker compose exec -T postgres pg_isready -U postgres -d ecommerce_db >/dev/null 2>&1; then
    echo "    PostgreSQL is ready."
    break
  fi
  if [ "$i" -eq 60 ]; then
    echo "    Timed out waiting for PostgreSQL."
    exit 1
  fi
  sleep 1
done

echo "==> Waiting for MongoDB..."
for i in $(seq 1 60); do
  if docker compose exec -T mongodb mongosh --quiet --eval "db.runCommand({ ping: 1 })" >/dev/null 2>&1; then
    echo "    MongoDB is ready."
    break
  fi
  if [ "$i" -eq 60 ]; then
    echo "    Timed out waiting for MongoDB."
    exit 1
  fi
  sleep 1
done

if [ ! -f "$ROOT/backend/.env" ]; then
  echo "==> Creating backend/.env from .env.example (localhost)"
  sed -e 's/^PG_HOST=.*/PG_HOST=localhost/' \
      -e 's|^MONGO_URI=.*|MONGO_URI=mongodb://127.0.0.1:27017/ecommerce|' \
    "$ROOT/backend/.env.example" >"$ROOT/backend/.env"
fi

echo "==> Installing backend deps (if needed)"
cd "$ROOT/backend"
npm install --silent

echo "==> Database setup (tables + seed)"
node src/config/dbSetup.js

echo "==> Running Jest"
npm test

echo "==> Done. Optional: docker compose up  # full stack on :3000 / :5000"
