#!/bin/zsh
# Makes all sounds of the demo: downloads public-domain speech, mixes noise under it, cleans it with the app's own
# engine and writes samples/ and samples.js. Run from Terminal: a sandbox hides Apple's voice isolation.
set -eu
SITE="$(cd "$(dirname "$0")/.." && pwd)"
APP="$(cd "$SITE/../TuneLayer" && pwd)"
WORK="$APP/.build/site-samples"
BUILT="$APP/.build/mac-lib"
mkdir -p "$WORK"

echo "== app code"
zsh "$APP/scripts/build-mac-lib.sh"
SDK=$(xcrun --sdk macosx --show-sdk-path)
SUPPORT="$SDK/System/iOSSupport"
xcrun swiftc -sdk "$SDK" -target arm64-apple-ios18.0-macabi -swift-version 5 -O \
  -Fsystem "$SUPPORT/System/Library/Frameworks" -I "$SUPPORT/usr/lib/swift" -L "$SUPPORT/usr/lib/swift" \
  -module-cache-path "$BUILT/modules" -disable-sandbox -I "$BUILT" -L "$BUILT" -lTuneLayer \
  "$SITE/tools/clean/main.swift" -o "$WORK/clean" 2>"$WORK/build.log" \
  || { grep -E "error:|ld:|Undefined" "$WORK/build.log" | sort -u | head -20; exit 1 }
[[ "${1:-}" == build ]] && exit 0

echo "== clips"
python3 "$SITE/tools/mix-clips.py" "$WORK"
echo "== cleaning"
"$WORK/clean" "$WORK" sea=clean city=clean hills=clean song=split
echo "== samples"
python3 "$SITE/tools/make-samples.py"
