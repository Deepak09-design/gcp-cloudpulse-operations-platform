#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
(cd "$ROOT/frontend" && npm install)
(cd "$ROOT/backend" && npm install)
echo "Dependencies installed."
echo "Start frontend with: cd frontend && cp .env.example .env && npm run dev"
