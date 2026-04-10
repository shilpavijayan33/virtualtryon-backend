#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
PYTHON_APP_DIR="$ROOT_DIR/apps/python-tryon"
VENV_PYTHON="$PYTHON_APP_DIR/.venv/bin/python"

if [[ -f "$PYTHON_APP_DIR/.env.local" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$PYTHON_APP_DIR/.env.local"
  set +a
fi

PORT="${TRYON_SERVICE_PORT:-8000}"

if [[ -x "$VENV_PYTHON" ]]; then
  PYTHON_BIN="$VENV_PYTHON"
elif command -v python3 >/dev/null 2>&1; then
  PYTHON_BIN="python3"
else
  echo "Python 3 is required to run the try-on service." >&2
  exit 1
fi

cd "$PYTHON_APP_DIR"
exec "$PYTHON_BIN" -m uvicorn app.main:app --host 0.0.0.0 --port "$PORT" --reload
