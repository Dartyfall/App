#!/usr/bin/env bash
set -euo pipefail

PORT="${PORT:-8000}"

if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT"
fi

exec python -m http.server "$PORT"
