#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact public preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to an evidence directory}"
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
export CAPTURE_URL CAPTURE_DIR RUNTIME_DIR
export CAPTURE_STRICT=1
export CAPTURE_READY_SELECTOR="canvas"

run_timed() { /usr/bin/time -p "$@"; }
time cd "$PROJECT_DIR"
run_timed mkdir -p "$CAPTURE_DIR"
# The runtime capture helper opens the exact URL, captures desktop and mobile,
# and closes the browser it created. It uses 75 only for transient browser/navigation failures.
run_timed node "$RUNTIME_DIR/scripts/default-capture.mjs"
