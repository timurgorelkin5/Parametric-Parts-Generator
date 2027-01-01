#!/bin/sh
# Compose the original desktop tree plus Android-only UI changes into a
# separate checkout. The root desktop source is never edited.
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
BASE=${1:-"$ROOT/.."}
OUT=${2:-"$ROOT/build/mobile-frontend"}
if [ -e "$OUT" ]; then
 echo "Output must be a new directory: $OUT" >&2
 exit 1
fi
mkdir -p "$OUT"
for f in package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json vite.config.ts index.html; do cp "$BASE/$f" "$OUT/$f"; done
cp -a "$BASE/src" "$OUT/src"
cp -a "$BASE/tests" "$OUT/tests"
cp -a "$ROOT/frontend-overlay"/. "$OUT"/
(
 cd "$OUT"
 pnpm install --frozen-lockfile
 pnpm run build
)
printf 'Mobile bundle prepared: %s/dist\n' "$(CDPATH= cd -- "$OUT" && pwd)"
