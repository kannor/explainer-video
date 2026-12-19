#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="${EXPLAINER_ROOT:-$(cd "$SCRIPT_DIR/../../.." && pwd)}"

if [ $# -lt 2 ]; then
  echo "Usage: $0 <style-or-html> <output.mp4> [16:9|9:16]"
  echo "Renders without synthesized narration."
  exit 1
fi

if [ ! -f "$REPO_ROOT/core/build-film.mjs" ] || [ ! -d "$REPO_ROOT/styles" ] ||
   [ ! -d "$REPO_ROOT/node_modules/three" ] || [ ! -d "$REPO_ROOT/node_modules/playwright-core" ]; then
  echo "Local engine missing or incomplete. Follow the README's manual setup and set EXPLAINER_ROOT." >&2
  exit 1
fi

TARGET="$1"
OUT_MP4="$2"
ASPECT="${3:-16:9}"

node -- "$REPO_ROOT/core/build-film.mjs" "$TARGET" --aspect "$ASPECT" --out "$OUT_MP4" --no-voice
