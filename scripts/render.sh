#!/usr/bin/env bash
# Remotion render helper.
#
#   ./scripts/render.sh render              -> out/doc.mp4 (silent, from content/plan.json)
#   ./scripts/render.sh still b03 40        -> out/still-b03-40.png
#   ./scripts/render.sh beats               -> out/beats/ one still per beat
#
# Wires up the bundled fonts + Chrome libs, so it also works on a bare Linux
# box with no fontconfig (Chrome would otherwise draw no text at all).
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -f fonts.conf ]; then
  export FONTCONFIG_FILE="$PWD/fonts.conf"
fi
if [ -d chrome-libs/root/usr/lib/x86_64-linux-gnu ]; then
  export LD_LIBRARY_PATH="$PWD/chrome-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

cmd="${1:-render}"
case "$cmd" in
  render)
    mkdir -p out
    exec npx remotion render src/index.ts Doc out/doc.mp4 --concurrency="${CONCURRENCY:-4}" --log=error "${@:2}"
    ;;
  still)
    beat="${2:?usage: render.sh still <beat-id> [frame]}"
    frame="${3:-0}"
    mkdir -p out
    exec npx remotion still "src/index.ts" "Beat-$beat" "out/still-$beat-$frame.png" --frame="$frame"
    ;;
  beats)
    # sample 55% into each beat: entrances have landed, camera move is visible
    mkdir -p out/beats
    pairs=$(node -e "const p=require('./content/plan.json');console.log(p.beats.map(b=>b.id+':'+Math.floor(b.frames*0.55)).join(' '))")
    for pair in $pairs; do
      id="${pair%%:*}"; frame="${pair##*:}"
      npx remotion still "src/index.ts" "Beat-$id" "out/beats/$id.png" --frame="$frame"
    done
    ;;
  *)
    echo "usage: render.sh [render|still <beat-id> [frame]|beats]" >&2
    exit 1
    ;;
esac
