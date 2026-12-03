#!/bin/sh
# Render design/frontpage.html to entry.png (1024x1024) with headless Chrome.
# Run on the author's machine; the entry's main.ts only copies the finished PNG.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1024,1024 --screenshot="$ROOT/entry.png" "file://$ROOT/design/frontpage.html" 2>/dev/null
ls -l "$ROOT/entry.png"
