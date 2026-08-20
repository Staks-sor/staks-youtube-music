#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

PYTHON_BIN="${PYTHON_BIN:-python3}"
VENV=".ytmusic-bridge-venv"
BROWSER="${YTMUSIC_BROWSER:-chrome}"

if ! command -v "$PYTHON_BIN" >/dev/null 2>&1; then
  echo "Python 3 not found. Install Python 3 and run this file again."
  read -r -p "Press Enter to close..."
  exit 1
fi

if [ ! -d "$VENV" ]; then
  echo "[YouTube Music] Creating local Python environment..."
  "$PYTHON_BIN" -m venv "$VENV"
fi

source "$VENV/bin/activate"

if ! python -c 'import ytmusicapi, yt_dlp, requests' >/dev/null 2>&1; then
  echo "[YouTube Music] Installing dependencies (first launch only)..."
  python -m pip install --upgrade pip
  python -m pip install -r companion/requirements.txt
fi

mkdir -p bridge-data/cache bridge-data/thumbs

echo
echo "============================================================"
echo " HackHub YouTube Music Bridge v0.6.0"
echo "============================================================"
echo "Browser: $BROWSER"
echo "Local API: http://127.0.0.1:18741"
echo "Cache: $PWD/bridge-data"
echo
echo "No global yt-dlp installation is needed."
echo "To use another browser, run for example:"
echo "  YTMUSIC_BROWSER=firefox ./start-bridge.command"
echo

BRIDGE_ARGS=(--dir "$PWD/bridge-data" --browser "$BROWSER")
if [ -n "${YTMUSIC_PARENT_PID:-}" ]; then
  BRIDGE_ARGS+=(--parent-pid "$YTMUSIC_PARENT_PID")
fi
exec python companion/bridge.py "${BRIDGE_ARGS[@]}"
