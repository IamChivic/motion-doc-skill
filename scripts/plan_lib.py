"""Shared plan load/save/validate helpers. Stdlib only, so it runs anywhere.

A plan is the contract between the analysis, the voiceover, the renderer and
the FFmpeg edit. Keeping validation here means every stage fails loudly with
the same message instead of producing a broken film.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

SCENES = ("desktop", "ring", "map", "cards", "zoom", "montage", "quote")
PALETTES = ("mint", "plum", "chartreuse")
DEFAULT_FPS = 24


def load(path: str | Path) -> dict:
    with open(path, "r", encoding="utf-8") as fh:
        return json.load(fh)


def save(plan: dict, path: str | Path) -> None:
    out = Path(path)
    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(plan, fh, indent=2, ensure_ascii=False)
        fh.write("\n")


def fps(plan: dict) -> int:
    return int(plan.get("meta", {}).get("fps") or DEFAULT_FPS)


def seconds(plan: dict, beat: dict) -> float:
    return beat["frames"] / fps(plan)


def total_frames(plan: dict) -> int:
    return sum(int(b.get("frames", 0)) for b in plan.get("beats", []))


def beat_start(plan: dict, index: int) -> int:
    return sum(int(b["frames"]) for b in plan["beats"][:index])


def fail(message: str) -> None:
    print(f"plan error: {message}", file=sys.stderr)
    raise SystemExit(2)


def validate(plan: dict) -> None:
    """Structural checks. Copy is art-directed by hand, so only shape is enforced."""
    if plan.get("version") != 1:
        fail("version must be 1")
    meta = plan.get("meta") or {}
    if not meta.get("title"):
        fail("meta.title is required")
    beats = plan.get("beats")
    if not isinstance(beats, list) or not beats:
        fail("beats must be a non-empty list")

    seen = set()
    for i, beat in enumerate(beats):
        where = f"beats[{i}]"
        if beat.get("kind") not in SCENES:
            fail(f"{where}.kind must be one of {', '.join(SCENES)}")
        if not beat.get("id"):
            fail(f"{where}.id is required")
        if beat["id"] in seen:
            fail(f"{where}.id '{beat['id']}' is duplicated")
        seen.add(beat["id"])
        frames = beat.get("frames")
        if not isinstance(frames, int) or frames <= 0:
            fail(f"{where}.frames must be a positive integer")
        copy = beat.get("copy")
        if not isinstance(copy, dict):
            fail(f"{where}.copy must be an object")

        kind = beat["kind"]
        if kind == "desktop" and not any(
            k in copy for k in ("typed", "search", "explorer", "player", "code", "music", "card")
        ):
            fail(f"{where} (desktop) needs at least one step: typed/search/explorer/player/code/music/card")
        if kind == "ring" and not copy.get("text"):
            fail(f"{where} (ring) needs copy.text")
        if kind == "map" and not (copy.get("pins") or copy.get("word") or copy.get("recent")):
            fail(f"{where} (map) needs copy.pins, copy.word or copy.recent")
        if kind == "cards" and not (copy.get("title") and copy.get("body")):
            fail(f"{where} (cards) needs copy.title and copy.body")
        if kind == "zoom" and not copy.get("text"):
            fail(f"{where} (zoom) needs copy.text")
        if kind == "quote" and not copy.get("lines"):
            fail(f"{where} (quote) needs copy.lines")
        if kind == "montage":
            if not copy.get("ring"):
                fail(f"{where} (montage) needs copy.ring")
            if copy.get("paper") and not (copy["paper"].get("masthead") and copy["paper"].get("headline")):
                fail(f"{where} (montage) paper needs masthead and headline")
            if copy.get("parts"):
                for part in copy["parts"]:
                    if part not in ("ring", "quote", "social", "paper"):
                        fail(f"{where} (montage) unknown part '{part}'")

        palette = copy.get("palette")
        if palette and palette not in PALETTES:
            fail(f"{where}.copy.palette must be one of {', '.join(PALETTES)}")

    ids = {b["id"] for b in beats}
    for cue in plan.get("audio") or []:
        if not cue.get("src"):
            fail("audio cue needs src")
        if cue.get("beat") and cue["beat"] not in ids:
            fail(f"audio cue refers to unknown beat '{cue['beat']}'")
        if not isinstance(cue.get("startFrame"), int) or cue["startFrame"] < 0:
            fail("audio cue needs a non-negative startFrame")


def describe(plan: dict) -> str:
    rows = []
    start = 0
    for i, beat in enumerate(plan["beats"], 1):
        s = start / fps(plan)
        e = (start + beat["frames"]) / fps(plan)
        rows.append(f"{i:02d}  {s:6.2f}-{e:6.2f}s  {beat['kind']:<8} {beat['frames']:>4}f  {beat['id']}")
        start += beat["frames"]
    total = total_frames(plan) / fps(plan)
    return "\n".join(rows) + f"\n    total {total:.2f}s / {total_frames(plan)} frames @ {fps(plan)}fps"
