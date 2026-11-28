#!/usr/bin/env bash
# One script in, one finished film out.
#
#   ./scripts/build.sh examples/sample-script.md
#   ./scripts/build.sh my.md --skip-tts          # keep existing timing/audio
#   ./scripts/build.sh my.md --music music/bed.mp3 --captions srt
#
# Stages: analyze -> Kokoro -> Remotion -> Whisper -> FFmpeg
set -euo pipefail
cd "$(dirname "$0")/.."

SCRIPT="${1:-}"
if [ -z "$SCRIPT" ]; then
  echo "usage: build.sh <script.md|txt> [--skip-tts] [--skip-align] [--music file] [--captions ass|srt|none]" >&2
  exit 1
fi
shift

SKIP_TTS=0
SKIP_ALIGN=0
MUSIC=""
CAPTIONS="ass"
while [ $# -gt 0 ]; do
  case "$1" in
    --skip-tts) SKIP_TTS=1; shift ;;
    --skip-align) SKIP_ALIGN=1; shift ;;
    --music) MUSIC="$2"; shift 2 ;;
    --captions) CAPTIONS="$2"; shift 2 ;;
    *) echo "unknown flag: $1" >&2; exit 1 ;;
  esac
done

TITLE=$(grep -m1 '^# ' "$SCRIPT" | sed 's/^# *//' || true)
TITLE=${TITLE:-$(basename "$SCRIPT" .md)}

echo "== 1/5 analyze  ($SCRIPT)"
echo "   note: this writes a fresh draft over content/plan.json."
echo "   For a curated film run the stages yourself (see SKILL.md)."
python3 scripts/analyze.py --script "$SCRIPT" --title "$TITLE" --out content/plan.json

if [ "$SKIP_TTS" -eq 0 ]; then
  echo "== 2/5 voice   (Kokoro)"
  if python3 scripts/kokoro_tts.py --check >/dev/null 2>&1; then
    python3 scripts/kokoro_tts.py
  else
    echo "   Kokoro not installed — rendering with estimated timing."
    echo "   pip install kokoro soundfile && apt-get install espeak-ng"
  fi
else
  echo "== 2/5 voice   skipped"
fi

echo "== 3/5 render  (Remotion)"
./scripts/render.sh render

if [ "$SKIP_TTS" -eq 0 ] && [ "$SKIP_ALIGN" -eq 0 ]; then
  echo "== 4/5 align   (Whisper)"
  if python3 scripts/align_whisper.py --check >/dev/null 2>&1; then
    python3 scripts/align_whisper.py
  else
    echo "   Whisper not installed — skipping captions."
    echo "   pip install faster-whisper"
    CAPTIONS="none"
  fi
else
  echo "== 4/5 align   skipped"
fi

echo "== 5/5 edit    (FFmpeg)"
EDIT_ARGS=(--captions "$CAPTIONS")
if [ -n "$MUSIC" ]; then EDIT_ARGS+=(--music "$MUSIC"); fi
python3 scripts/edit.py "${EDIT_ARGS[@]}"

echo
echo "done -> out/final.mp4"
