#!/usr/bin/env bash
# Render AmaGolpo locally, with zero outbound browser download.
#
# Why this exists: Remotion normally downloads "Chrome Headless Shell" from
# storage.googleapis.com, and google-fonts fetch woff2 files from
# fonts.gstatic.com. Both are unreachable in this sandbox / offline CI, so the
# browser comes from the npm registry (@sparticuz/chromium) instead, and the
# fonts are self-hosted in public/fonts.
#
# Usage:
#   bash tools/local-render.sh                       # full film -> render/amagolpo-raw.mp4
#   bash tools/local-render.sh render/part.mp4       # custom output
#   CRF=20 CONCURRENCY=2 bash tools/local-render.sh  # env overrides
set -euo pipefail
cd "$(dirname "$0")/.."

OUT="${1:-render/amagolpo-raw.mp4}"
CONCURRENCY="${CONCURRENCY:-2}"
CRF="${CRF:-18}"
CHROME_DIR="node_modules/.chromium"
mkdir -p "$(dirname "$OUT")"

if [ ! -x "$CHROME_DIR/chromium" ] || [ ! -d "$CHROME_DIR/al2023/lib" ]; then
  echo "==> fetching Chromium headless shell from the npm registry"
  mkdir -p "$CHROME_DIR"
  npm i --no-save --no-audit --no-fund --ignore-scripts --loglevel=error \
    --prefix "$CHROME_DIR/setup" @sparticuz/chromium
  node - "$PWD/$CHROME_DIR" <<'NODE'
const fs = require("fs");
const z = require("zlib");
const path = require("path");
const dir = process.argv[2];
const bin = path.join(dir, "setup", "node_modules", "@sparticuz", "chromium", "bin");
fs.writeFileSync(
  path.join(dir, "chromium"),
  z.brotliDecompressSync(fs.readFileSync(path.join(bin, "chromium.br"))),
  { mode: 0o755 },
);
fs.writeFileSync(
  path.join(dir, "al2023.tar"),
  z.brotliDecompressSync(fs.readFileSync(path.join(bin, "al2023.tar.br"))),
);
NODE
  mkdir -p "$CHROME_DIR/al2023"
  tar xf "$CHROME_DIR/al2023.tar" -C "$CHROME_DIR/al2023"
  rm -rf "$CHROME_DIR/setup" "$CHROME_DIR/al2023.tar"
fi

export LD_LIBRARY_PATH="$PWD/$CHROME_DIR/al2023/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"

echo "==> browser: $CHROME_DIR/chromium ($("$CHROME_DIR/chromium" --version))"
echo "==> rendering -> $OUT (concurrency $CONCURRENCY, crf $CRF)"
exec npx remotion render remotion/index.ts AmaGolpo "$OUT" \
  --public-dir=public \
  --browser-executable="$PWD/$CHROME_DIR/chromium" \
  --concurrency="$CONCURRENCY" \
  --crf="$CRF"
