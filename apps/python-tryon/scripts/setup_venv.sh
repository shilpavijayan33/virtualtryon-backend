#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
PYTHON_APP_DIR="$ROOT_DIR/apps/python-tryon"
VENV_DIR="$PYTHON_APP_DIR/.venv"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required to create the virtual environment." >&2
  exit 1
fi

python3 -m venv "$VENV_DIR"
"$VENV_DIR/bin/python" -m pip install --upgrade pip
"$VENV_DIR/bin/python" -m pip install -r "$PYTHON_APP_DIR/requirements.txt"

echo "Python virtual environment is ready at $VENV_DIR"
