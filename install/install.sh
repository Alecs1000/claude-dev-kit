#!/usr/bin/env sh
# Thin wrapper for macOS / Linux: checks Node 20+ and runs install.mjs with the same arguments.
set -eu
DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
if ! command -v node >/dev/null 2>&1; then
  echo "Errore: Node.js 20+ non trovato nel PATH. Installalo da https://nodejs.org e riprova." >&2
  exit 1
fi
MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$MAJOR" -lt 20 ]; then
  echo "Errore: serve Node.js 20 o superiore (trovato $(node -v))." >&2
  exit 1
fi
exec node "$DIR/install.mjs" "$@"
