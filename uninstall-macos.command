#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
npm install
npm run uninstall:mod -- "$@"
echo
read -r -p "Uninstall finished. Press Enter to close..."
