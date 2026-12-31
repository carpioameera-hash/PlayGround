#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)}"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:?OPENCODE_WEB_DIR must point to worker metadata}"

run_timed() { /usr/bin/time -p "$@"; }
time cd "$PROJECT_DIR"
run_timed mkdir -p "$PROJECT_DIR/dist" "$OPENCODE_WEB_DIR"
if [[ ! -f "$PROJECT_DIR/public/index.html" ]]; then
  echo "Missing static game entry: $PROJECT_DIR/public/index.html" >&2
  exit 1
fi
# The game has no package-manager dependencies; Three.js is loaded by its source HTML.
# Refresh the project's deployable static build from the in-project source directory.
run_timed cp -a "$PROJECT_DIR/public/." "$PROJECT_DIR/dist/"
run_timed node -e 'const fs=require("node:fs"); fs.writeFileSync(process.argv[1], JSON.stringify({project:process.argv[2],directory:process.argv[3]}))' \
  "$OPENCODE_WEB_DIR/deployment-output.json" "$PROJECT_DIR" "$PROJECT_DIR/dist"

# Python's standard-library static server is the only runtime dependency.
run_timed python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$PROJECT_DIR/dist"
