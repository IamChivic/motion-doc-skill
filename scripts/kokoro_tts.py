#!/usr/bin/env python3
"""Voice every beat with Kokoro, then set the plan's real durations.

Kokoro is local, so the plan's word-count estimate is replaced by the actual
spoken length. That is the only place timing comes from: scenes never guess.

Install:
  pip install kokoro soundfile
  # Debian/Ubuntu also need the phonemiser backend:
  sudo apt-get install espeak-ng

Usage:
  python3 scripts/kokoro_tts.py                      # voice every beat with vo
  python3 scripts/kokoro_tts.py --voice am_onyx      # different voice
  python3 scripts/kokoro_tts.py --only b03 b04       # re-record two beats
  python3 scripts/kokoro_tts.py --check              # diagnose the install
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import plan_lib  # noqa: E402

SAMPLE_RATE = 24000
PAD_MS = 320
MIN_FRAMES = 30


def check() -> bool:
    ok = True
    try:
        import kokoro  # noqa: F401
        print("kokoro        ok")
    except Exception as exc:  # pragma: no cover - depends on the machine
        ok = False
        print(f"kokoro        MISSING ({exc.__class__.__name__}) -> pip install kokoro soundfile")
    try:
        import soundfile  # noqa: F401
        print("soundfile     ok")
    except Exception:
        ok = False
        print("soundfile     MISSING -> pip install soundfile")
    import shutil

    espeak = shutil.which("espeak-ng") or shutil.which("espeak")
    print(f"espeak-ng     {espeak or 'MISSING -> apt-get install espeak-ng (Kokoro fallback G2P)'}")
    return ok


def to_numpy(audio):
    """Kokoro returns a torch tensor in current versions, ndarray in older ones."""
    if hasattr(audio, "detach"):
        audio = audio.detach().cpu().numpy()
    return audio


def synth(pipeline, text: str, voice: str, speed: float):
    import numpy as np

    chunks = []
    for result in pipeline(text, voice=voice, speed=speed, split_pattern=r"\n+"):
        audio = to_numpy(result.audio)
        if audio is not None and len(audio):
            chunks.append(audio)
    if not chunks:
        return None
    return np.concatenate(chunks)


def main() -> int:
    ap = argparse.ArgumentParser(description="Kokoro voiceover -> plan audio + real frame counts")
    ap.add_argument("--plan", default="content/plan.json")
    ap.add_argument("--out", default="audio", help="directory under public/ (default: audio)")
    ap.add_argument("--voice", default=None, help="e.g. af_heart, am_onyx, bf_emma")
    ap.add_argument("--lang", default=None, help="Kokoro lang code: a=US English, b=UK English")
    ap.add_argument("--speed", type=float, default=None)
    ap.add_argument("--only", nargs="*", default=None, help="beat ids to (re)record")
    ap.add_argument("--pad-ms", type=int, default=PAD_MS, help="breath after each line")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--check", action="store_true", help="only report whether the TTS stack is installed")
    args = ap.parse_args()

    if args.check:
        return 0 if check() else 1
    if args.dry_run:
        check()

    plan = plan_lib.load(args.plan)
    plan_lib.validate(plan)
    fps = plan_lib.fps(plan)
    voice_cfg = plan.get("voice") or {}
    voice = args.voice or voice_cfg.get("voice") or "af_heart"
    lang = args.lang or voice_cfg.get("lang") or "a"
    speed = args.speed or float(voice_cfg.get("speed") or 1.0)

    targets = [b for b in plan["beats"] if b.get("vo")]
    if args.only:
        wanted = set(args.only)
        targets = [b for b in targets if b["id"] in wanted]
    if not targets:
        print("no beats with `vo` text — nothing to voice", file=sys.stderr)
        return 2

    if args.dry_run:
        for beat in targets:
            print(f"{beat['id']}  {len(beat['vo'].split()):3d} words  {beat['vo'][:70]}")
        return 0

    try:
        from kokoro import KPipeline
        import soundfile as sf
    except Exception as exc:  # pragma: no cover
        print(f"Kokoro is not installed ({exc}).\n  pip install kokoro soundfile\n  apt-get install espeak-ng")
        return 2

    out_dir = Path("public") / args.out
    out_dir.mkdir(parents=True, exist_ok=True)
    pipeline = KPipeline(lang_code=lang)

    for beat in targets:
        wav = out_dir / f"{beat['id']}.wav"
        audio = synth(pipeline, beat["vo"].strip(), voice, speed)
        if audio is None:
            print(f"{beat['id']}: Kokoro produced no audio", file=sys.stderr)
            return 2
        sf.write(wav, audio, SAMPLE_RATE)
        spoken_frames = int(round((len(audio) / SAMPLE_RATE) * fps))
        frames = max(MIN_FRAMES, spoken_frames + int(round(args.pad_ms / 1000 * fps)))
        beat["frames"] = frames
        print(f"{beat['id']}  {len(audio) / SAMPLE_RATE:5.2f}s  -> {frames:4d}f  {wav}")

    # rebuild cues from the new durations, in order, starting at each beat start
    cues = []
    start = 0
    for beat in plan["beats"]:
        if beat.get("vo"):
            cues.append(
                {
                    "src": str(Path(args.out) / f"{beat['id']}.wav"),
                    "startFrame": start,
                    "frames": beat["frames"],
                    "beat": beat["id"],
                }
            )
        start += beat["frames"]
    plan["audio"] = cues
    plan.setdefault("voice", {})["engine"] = "kokoro"
    plan["voice"]["voice"] = voice
    plan["voice"]["lang"] = lang
    plan["voice"]["speed"] = speed

    plan_lib.validate(plan)
    plan_lib.save(plan, args.plan)
    print(f"\n{len(cues)} cues · {plan_lib.total_frames(plan) / fps:.2f}s total · wrote {args.plan}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
