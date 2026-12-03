#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

out="dist-firefox"
zip_name="bunkai-firefox.zip"

rm -rf "$out" "$zip_name"
mkdir -p "$out"

rsync -a \
    --exclude ".git" \
    --exclude ".gitignore" \
    --exclude ".nojekyll" \
    --exclude "experiments" \
    --exclude "site" \
    --exclude "data/raw" \
    --exclude "dist-firefox" \
    --exclude "*.zip" \
    --exclude "README.md" \
    --exclude "build-firefox.sh" \
    --exclude "manifest.json" \
    --exclude "manifest.firefox.json" \
    --exclude "background.js" \
    --exclude "offscreen.html" \
    --exclude "offscreen.js" \
    --exclude "translate.js" \
    ./ "$out/"

cp manifest.firefox.json "$out/manifest.json"

(cd "$out" && zip -rq "../$zip_name" .)

echo "built $zip_name from $out/"
