#!/usr/bin/env python3
"""Whisper word timestamps -> captions in the film's type.

Runs faster-whisper on each voiced beat, maps words back onto the global
timeline through the plan's audio cues, and writes:

  content/captions.json   machine-readable captions (used by the plan)
  public/captions.srt     portable subtitles
  public/captions.ass     styled burn-in (Inter, lower third, no box)

Install:
  pip install faster-whisper

Usage:
  python3 scripts/align_whisper.py                      # small.en, CPU int8
  python3 scripts/align_whisper.py --model base.en --language en
  python3 scripts/align_whisper.py --words-only         # skip caption files
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import plan_lib  # noqa: E402

MAX_WORDS = 8
MAX_MS = 3400
MIN_MS = 900


def ass_time(ms: int) -> str:
    ms = max(0, int(ms))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, msec = divmod(rem, 1000)
    return f"{h}:{m:02d}:{s:02d}.{msec // 10:02d}"


def srt_time(ms: int) -> str:
    ms = max(0, int(ms))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, msec = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{msec:03d}"


def chunk_words(words: list[dict]) -> list[dict]:
    """Group words into short caption cards: <=8 words, <=3.4s, break on punctuation."""
    cards: list[dict] = []
    current: list[dict] = []
    for word in words:
        if current:
            start = current[0]["start"]
            too_long = word["end"] - start > MAX_MS
            too_many = len(current) >= MAX_WORDS
            if too_long or too_many:
                cards.append({"words": current})
                current = []
        current.append(word)
        if word["text"].strip().endswith((".", "?", "!", "…")):
            cards.append({"words": current})
            current = []
    if current:
        cards.append({"words": current})
    return [c for c in cards if c["words"]]


def write_ass(captions: list[dict], path: Path, style: dict) -> None:
    font = style.get("font") or "Inter"
    size = int(style.get("size") or 44)
    margin_v = int(style.get("marginV") if style.get("marginV") is not None else 96)
    primary = style.get("primary") or "FFFFFF"
    outline_col = style.get("outlineColour") or "101010"
    outline = float(style.get("outline") or 2.4)
    uppercase = bool(style.get("uppercase", False))
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,{font},{size},&H00{primary},&H00{primary},&H00{outline_col},&H64000000,-1,0,0,0,100,100,0.4,0,1,{outline},1.2,2,110,110,{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for cap in captions:
        text = cap["text"].upper() if uppercase else cap["text"]
        lines.append(
            f"Dialogue: 0,{ass_time(cap['startMs'])},{ass_time(cap['endMs'])},Caption,,0,0,0,,{text}"
        )
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def write_srt(captions: list[dict], path: Path) -> None:
    out = []
    for i, cap in enumerate(captions, 1):
        out.append(f"{i}\n{srt_time(cap['startMs'])} --> {srt_time(cap['endMs'])}\n{cap['text']}\n")
    path.write_text("\n".join(out), encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser(description="Whisper alignment -> captions.json/.srt/.ass")
    ap.add_argument("--plan", default="content/plan.json")
    ap.add_argument("--model", default="small.en")
    ap.add_argument("--language", default="en")
    ap.add_argument("--device", default="cpu")
    ap.add_argument("--compute-type", default="int8")
    ap.add_argument("--style", default="style/style.json")
    ap.add_argument("--words-only", action="store_true")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()

    if args.check:
        try:
            import faster_whisper  # noqa: F401
            print("faster-whisper ok")
            return 0
        except Exception as exc:
            print(f"faster-whisper MISSING ({exc}) -> pip install faster-whisper")
            return 1

    plan = plan_lib.load(args.plan)
    plan_lib.validate(plan)
    cues = plan.get("audio") or []
    if not cues:
        print("no audio cues in the plan — run scripts/kokoro_tts.py first", file=sys.stderr)
        return 2

    try:
        from faster_whisper import WhisperModel
    except Exception as exc:
        print(f"faster-whisper is not installed ({exc})\n  pip install faster-whisper")
        return 2

    root = Path("public")
    model = WhisperModel(args.model, device=args.device, compute_type=args.compute_type)
    fps = plan_lib.fps(plan)

    all_words: list[dict] = []
    for cue in cues:
        wav = root / cue["src"]
        if not wav.exists():
            print(f"missing audio {wav}", file=sys.stderr)
            return 2
        segments, _info = model.transcribe(
            str(wav), language=args.language, word_timestamps=True, vad_filter=False
        )
        offset_ms = cue["startFrame"] / fps * 1000
        for segment in segments:
            for word in segment.words or []:
                text = word.word.strip()
                if not text:
                    continue
                all_words.append(
                    {
                        "start": offset_ms + word.start * 1000,
                        "end": offset_ms + word.end * 1000,
                        "text": text,
                        "beat": cue.get("beat"),
                    }
                )
        print(f"{cue.get('beat', '?'):>4}  {len(all_words)} words so far")

    if not all_words:
        print("Whisper found no speech", file=sys.stderr)
        return 2

    style = {}
    style_path = Path(args.style)
    if style_path.exists():
        style = json.loads(style_path.read_text(encoding="utf-8")).get("captions", {})

    captions: list[dict] = []
    for card in chunk_words(all_words):
        words = card["words"]
        start = int(round(words[0]["start"]))
        end = int(round(words[-1]["end"]))
        text = " ".join(w["text"] for w in words)
        captions.append({"startMs": start, "endMs": max(end, start + MIN_MS), "text": text})

    (Path("content") / "captions.json").write_text(
        json.dumps(captions, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    plan["captions"] = captions
    plan_lib.save(plan, args.plan)
    print(f"\n{len(captions)} caption cards -> content/captions.json")

    if not args.words_only:
        write_ass(captions, root / "captions.ass", style)
        write_srt(captions, root / "captions.srt")
        print("wrote public/captions.ass and public/captions.srt")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
