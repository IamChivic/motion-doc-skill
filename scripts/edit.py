#!/usr/bin/env python3
"""FFmpeg finishing pass: voiceover + music bed + burned captions.

Takes the silent Remotion render and the plan's audio cues, mixes them with
loudness normalisation, burns captions.ass, and writes out/final.mp4.

Usage:
  python3 scripts/edit.py                          # out/doc.mp4 -> out/final.mp4
  python3 scripts/edit.py --captions none          # audio only
  python3 scripts/edit.py --music music/bed.mp3 --music-gain -24
  python3 scripts/edit.py --check                  # locate ffmpeg
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import plan_lib  # noqa: E402


def ffmpeg_bin() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        print(
            "ffmpeg not found.\n  install ffmpeg (apt/brew) or: pip install imageio-ffmpeg",
            file=sys.stderr,
        )
        raise SystemExit(2)


def main() -> int:
    ap = argparse.ArgumentParser(description="Mix voice, music and captions onto the Remotion render")
    ap.add_argument("--plan", default="content/plan.json")
    ap.add_argument("--video", default="out/doc.mp4")
    ap.add_argument("--out", default="out/final.mp4")
    ap.add_argument("--captions", choices=("ass", "srt", "none"), default="ass")
    ap.add_argument("--captions-file", default=None)
    ap.add_argument("--fonts-dir", default="public/fonts", help="TTF/OTF folder for burned captions")
    ap.add_argument("--music", default=None, help="music bed (looped/trimmed to the film)")
    ap.add_argument("--music-gain", type=float, default=-23.0, help="dB under the voice")
    ap.add_argument("--no-vo", action="store_true", help="ignore the plan's voice cues")
    ap.add_argument("--crf", type=int, default=18)
    ap.add_argument("--preset", default="medium")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()

    ffmpeg = ffmpeg_bin()
    if args.check:
        print(ffmpeg)
        return 0

    video = Path(args.video)
    if not video.exists():
        print(f"no render at {video} — run scripts/render.sh first", file=sys.stderr)
        return 2
    plan = plan_lib.load(args.plan)
    fps = plan_lib.fps(plan)
    total_s = plan_lib.total_frames(plan) / fps

    cues = [] if args.no_vo else (plan.get("audio") or [])
    for cue in cues:
        if not (Path("public") / cue["src"]).exists():
            print(f"missing voice file public/{cue['src']} — run scripts/kokoro_tts.py", file=sys.stderr)
            return 2

    inputs = ["-i", str(video)]
    input_count = 1
    filters: list[str] = []
    mix_labels: list[str] = []

    for i, cue in enumerate(cues):
        inputs += ["-i", str(Path("public") / cue["src"])]
        idx = input_count
        input_count += 1
        delay = int(round(cue["startFrame"] / fps * 1000))
        filters.append(f"[{idx}:a]aresample=48000,adelay={delay}:all=1,volume=1.0[vo{i}]")
        mix_labels.append(f"[vo{i}]")

    if args.music:
        inputs += ["-i", args.music]
        idx = input_count
        input_count += 1
        filters.append(
            f"[{idx}:a]aresample=48000,volume={args.music_gain}dB,atrim=0:{total_s:.3f},"
            f"afade=t=in:st=0:d=1.2,afade=t=out:st={max(0.0, total_s - 2.0):.3f}:d=2[bed]"
        )
        mix_labels.append("[bed]")

    filter_complex = None
    audio_map = None
    if mix_labels:
        if len(mix_labels) == 1:
            filters.append(f"{mix_labels[0]}loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[aout]")
        else:
            filters.append(
                "".join(mix_labels)
                + f"amix=inputs={len(mix_labels)}:normalize=0:duration=longest,"
                + "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[aout]"
            )
        filter_complex = ";".join(filters)
        audio_map = "[aout]"

    vf = None
    if args.captions != "none":
        caption_file = Path(args.captions_file or f"public/captions.{args.captions}")
        if not caption_file.exists():
            print(f"no captions at {caption_file} — run scripts/align_whisper.py", file=sys.stderr)
            return 2
        # quote the filename for the filter parser
        fonts = Path(args.fonts_dir)
        vf = f"subtitles={caption_file.as_posix()}" + (f":fontsdir={fonts.as_posix()}" if fonts.is_dir() else "")

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = [ffmpeg, "-y", *inputs, "-map", "0:v:0"]
    if audio_map:
        cmd += ["-map", audio_map]
    if filter_complex:
        cmd += ["-filter_complex", filter_complex]
    if vf:
        cmd += ["-vf", vf]
    cmd += [
        "-c:v", "libx264",
        "-crf", str(args.crf),
        "-preset", args.preset,
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
    ]
    if audio_map:
        cmd += ["-c:a", "aac", "-b:a", "192k", "-ar", "48000"]
    # the picture is the master clock: audio never decides the film's length
    cmd += ["-t", f"{total_s:.3f}", str(out)]

    print(" ".join(cmd))
    # libass needs fontconfig to resolve caption fonts; reuse the bundled
    # config when the machine has none (same fallback render.sh uses)
    import os

    env = os.environ.copy()
    if Path("fonts.conf").exists():
        env.setdefault("FONTCONFIG_FILE", str(Path("fonts.conf").resolve()))
    subprocess.run(cmd, check=True, env=env)

    size_mb = out.stat().st_size / 1_048_576
    meta = {"file": str(out), "seconds": round(total_s, 3), "mb": round(size_mb, 2),
            "voice_cues": len(cues), "music": bool(args.music), "captions": args.captions}
    (Path("out") / "final.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    print(f"\n{out}  {total_s:.2f}s  {size_mb:.1f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
