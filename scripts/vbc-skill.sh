#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if command -v node >/dev/null 2>&1; then
  exec node "${SCRIPT_DIR}/vbc-skill.js" "$@"
elif command -v python3 >/dev/null 2>&1; then
  exec python3 "${SCRIPT_DIR}/vbc_skill.py" "$@"
elif command -v python >/dev/null 2>&1; then
  exec python "${SCRIPT_DIR}/vbc_skill.py" "$@"
else
  echo "Error: requires node or python3/python in PATH." >&2
  exit 1
fi
