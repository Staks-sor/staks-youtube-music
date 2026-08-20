#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Node.js 18+ is required: https://nodejs.org/"
  read -r -p "Press Enter to close..."
  exit 1
fi
npm install
npm run build
npm run install:mod -- "$@"
echo
read -r -p "Installation finished. Press Enter to close..."
