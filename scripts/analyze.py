#!/usr/bin/env python3
"""Analyze a script and draft content/plan.json.

This is the deterministic first pass: it segments the narration by spoken
time, picks a scene from the style grammar, and extracts the phrases that the
scenes need (typed query, ring line, map pins, article title...). It is meant
to be *edited*: run it, read the beat table, then improve copy in the JSON.
An LLM/editor does the taste; this does the bookkeeping and speaking-time math.

Usage:
  python3 scripts/analyze.py --script examples/sample-script.md --title "..."
  python3 scripts/analyze.py --script s.md --out content/plan.json --wps 2.5
  python3 scripts/analyze.py --script s.md --print-only

Script conventions (all optional):
  # Heading              -> section break, can become a ring/title beat
  > quoted line          -> quote scene, one line per blockquote line
  - list item            -> quote scene lines
  [[kind: map]]          -> force the next beat's scene
  [[pause: 1.2]]         -> hold that many seconds on the next beat
  "quoted phrase"        -> becomes the typed search query when present
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import plan_lib  # noqa: E402

FPS = 24

GEO_WORDS = {
    "map", "north", "south", "east", "west", "valley", "river", "coast", "border",
    "street", "road", "city", "town", "village", "mountain", "lake", "sea", "island",
    "desert", "forest", "harbour", "harbor", "peninsula", "delta", "ridge", "canyon",
}
SOURCE_WORDS = {
    "according", "record", "archive", "wikipedia", "article", "report", "study",
    "research", "founded", "built", "opened", "published", "survey", "evidence",
    "percent", "%", "data", "document", "letter", "photograph",
}
TURN_WORDS = {"but", "however", "until", "then", "suddenly", "instead", "still", "yet"}
CLOSING_WORDS = {"remember", "afterwards", "afterward", "today", "still", "legacy", "end", "last"}

STOP = {
    "the", "a", "an", "and", "or", "but", "of", "in", "on", "at", "to", "for", "from",
    "with", "by", "as", "is", "are", "was", "were", "be", "been", "it", "its", "this",
    "that", "these", "those", "we", "you", "they", "he", "she", "i", "his", "her",
    "their", "our", "not", "no", "so", "if", "when", "while", "than", "into", "over",
}

SENTENCE_END = re.compile(r"(?<=[.!?])[\s\"')\]]+")


# --------------------------------------------------------------------------- text


def strip_markup(line: str) -> str:
    line = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", line)
    line = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", line)
    line = re.sub(r"[*_~`]+", "", line)
    line = re.sub(r"<[^>]+>", "", line)
    return line.strip()


def words(text: str) -> list[str]:
    return re.findall(r"[A-Za-z0-9'’\-]+", text)


def sentences(text: str) -> list[str]:
    parts = [p.strip() for p in SENTENCE_END.split(text) if p.strip()]
    out: list[str] = []
    for part in parts:
        # very long sentences (common in documentary VO) split again on ; and ,
        if len(words(part)) > 34:
            for chunk in re.split(r"(?<=[;,])\s+", part):
                if chunk.strip():
                    out.append(chunk.strip())
        else:
            out.append(part)
    return out


def blocks(text: str) -> list[dict]:
    """Paragraph-ish blocks with their kind and any forced scene/pause."""
    text = text.replace("\r\n", "\n")
    # drop YAML front matter
    text = re.sub(r"\A---\n.*?\n---\n", "", text, flags=re.S)

    out: list[dict] = []
    forced: str | None = None
    pause = 0.0
    current: list[str] = []
    kind = "para"

    def flush() -> None:
        nonlocal current, kind, forced, pause
        if current:
            body = ("\n" if kind in ("quote", "list") else " ").join(current).strip()
            if body:
                out.append({"kind": kind, "text": body, "force": forced, "pause": pause})
        current = []
        kind = "para"
        forced = None
        pause = 0.0

    for raw in text.split("\n"):
        line = raw.rstrip()
        directive = re.findall(r"\[\[\s*(kind|pause)\s*:\s*([^\]]+)\]\]", line, flags=re.I)
        for key, value in directive:
            if key.lower() == "kind":
                forced = value.strip().lower()
            else:
                try:
                    pause = max(pause, float(value))
                except ValueError:
                    pass
        line = re.sub(r"\[\[[^\]]+\]\]", "", line).strip()

        if not line:
            flush()
            continue
        if line.startswith("#"):
            flush()
            heading = strip_markup(line.lstrip("#")).strip()
            if heading:
                out.append({"kind": "heading", "text": heading, "force": "ring", "pause": 0.7})
            continue
        if line.startswith(">"):
            if kind != "quote":
                flush()
                kind = "quote"
            current.append(strip_markup(line.lstrip(">").strip()))
            continue
        if re.match(r"^[-*+]\s+", line):
            if kind != "list":
                flush()
                kind = "list"
            current.append(strip_markup(re.sub(r"^[-*+]\s+", "", line)))
            continue
        if kind in ("quote", "list"):
            flush()
        current.append(strip_markup(line))

    flush()
    return out


def first_quote(text: str) -> str | None:
    match = re.search(r"[\"“]([^\"”]{2,70})[\"”]", text)
    return match.group(1).strip() if match else None


def caps_phrase(text: str) -> str | None:
    match = re.search(r"\b([A-Z][A-Z0-9'’\-]+(?:\s+[A-Z][A-Z0-9'’\-]+){0,3})\b", text)
    if not match:
        return None
    phrase = match.group(1).strip()
    if phrase in {"I", "A"}:
        return None
    return phrase


def proper_nouns(text: str, limit: int = 6) -> list[str]:
    """Capitalised names. A single capitalised word at the start of a sentence
    is just grammar, so it only counts mid-sentence or with 2+ words."""
    found: list[str] = []
    for match in re.finditer(r"\b([A-Z][a-zà-ÿ'’\-]+(?:\s+(?:of|the|de|la|del)?\s*[A-Z][a-zà-ÿ'’\-]+)*)", text):
        phrase = match.group(1).strip()
        phrase = re.sub(r"\s+(of|the|de|la|del)$", "", phrase)
        first = phrase.split()[0]
        if not phrase or first.lower() in STOP:
            continue
        single = len(phrase.split()) == 1
        at_sentence_start = match.start() == 0 or bool(re.search(r"[.!?\n]\s*$", text[: match.start()]))
        if single and at_sentence_start:
            continue
        if phrase not in found:
            found.append(phrase)
        if len(found) >= limit:
            break
    return found


def keywords(text: str, limit: int = 4) -> list[str]:
    """Content words in reading order, deduped — the fallback naming device."""
    out: list[str] = []
    for word in words(text):
        low = word.lower()
        if low in STOP or len(low) < 4:
            continue
        if low not in (w.lower() for w in out):
            out.append(word)
        if len(out) >= limit:
            break
    return out


def wrap(text: str, limit: int) -> list[str]:
    """Break at word boundaries only — never an ellipsis in display type."""
    lines: list[str] = []
    line = ""
    for word in text.split():
        candidate = f"{line} {word}".strip()
        if len(candidate) > limit and line:
            lines.append(line)
            line = word
        else:
            line = candidate
    if line:
        lines.append(line)
    return lines


def title_case(phrase: str) -> str:
    return " ".join(w[:1].upper() + w[1:] for w in phrase.split())


def clip(text: str, limit: int) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0].rstrip(",;:.")
    return cut + "…"


def ring_line(text: str, limit: int = 26) -> str:
    """A short display line, never truncated with an ellipsis: quoted phrase,
    all-caps phrase, else the first content words that fit."""
    quoted = first_quote(text)
    if quoted and len(quoted) <= limit:
        return quoted.upper()
    caps = caps_phrase(text)
    if caps and len(caps) <= limit:
        return caps
    content = [w for w in words(text) if w.lower() not in STOP]
    picked: list[str] = []
    for word in content:
        candidate = " ".join(picked + [word])
        if len(candidate) > limit:
            break
        picked.append(word)
    return " ".join(picked or words(text)[:2]).upper()


# ------------------------------------------------------------------------ scoring


def score(text: str) -> dict[str, float]:
    low = text.lower()
    w = words(text)
    s = {"ring": 0.0, "map": 0.0, "cards": 0.0, "quote": 0.0, "zoom": 0.0}
    if len(w) <= 10:
        s["ring"] += 2.0
    if first_quote(text):
        s["quote"] += 1.5
    if re.search(r"[?!]", text):
        s["ring"] += 0.5
    s["map"] += sum(1.1 for k in GEO_WORDS if k in low)
    s["map"] += 0.8 * len(proper_nouns(text))
    s["cards"] += sum(1.0 for k in SOURCE_WORDS if k in low)
    if re.search(r"\b(1[5-9]|20)\d{2}\b", text):
        s["cards"] += 1.4
    if re.search(r"\d", text):
        s["cards"] += 0.4
    s["quote"] += 0.6 * sum(1 for k in TURN_WORDS if f" {k} " in f" {low} ")
    return s


def pick_kind(scores: dict[str, float], previous: str | None, is_last: bool, is_first: bool) -> str:
    if is_first:
        return "desktop"
    if is_last:
        return "montage"
    ranked = sorted(scores.items(), key=lambda kv: kv[1], reverse=True)
    kind, top = ranked[0]
    if top <= 0.9:
        kind = "quote" if previous in ("desktop", "cards", "map") else "ring"
    if kind == previous and kind in ("ring", "map", "cards", "quote"):
        second = ranked[1][0]
        if ranked[1][1] > 0:
            kind = second
    if kind == previous == "quote":
        kind = "zoom"
    return kind


# ------------------------------------------------------------------------- copy


def copy_for(kind: str, text: str, title: str, beat_index: int, paper: bool) -> dict:
    w = words(text)
    query = first_quote(text) or " ".join(w[:4])
    sentences_here = sentences(text)
    suggestion_pool = [clip(s, 64) for s in sentences_here] or [clip(text, 64)]
    nouns = proper_nouns(text)

    if kind == "desktop":
        return {
            "typed": {
                "query": clip(query.lower(), 42),
                "suggestions": suggestion_pool[:4],
            },
            "music": {"title": clip(title, 34), "subtitle": "original score", "tracks": ["Opening", "Field notes", "The turn", "Coda"]},
            "card": {
                "title": clip(sentences_here[0] if sentences_here else text, 72),
                "subtitle": clip(title, 46),
                "label": caps_phrase(text) or ring_line(text, 18).title(),
            },
        }

    if kind == "ring":
        return {
            "text": ring_line(text),
            "place": nouns[0] if nouns else None,
            "palette": "mint" if beat_index % 2 == 0 else "plum",
        }

    if kind == "map":
        pins = [{"label": n[:26]} for n in nouns[:5]]
        if not pins:
            pins = [{"label": k.title()} for k in keywords(text, 4)]
        place = nouns[0] if nouns else title_case(" ".join(keywords(text, 2))) or title
        return {
            "word": ring_line(text, 18),
            "palette": "plum",
            "pins": pins,
            "recent": {"title": place[:40], "sub": (caps_phrase(text) or "field record")[:28]},
        }

    if kind == "cards":
        heading = nouns[0] if nouns and len(nouns[0]) > 3 else title_case(" ".join(keywords(text, 3)))
        if not heading:
            heading = clip(sentences_here[0] if sentences_here else title, 52)
        kicker = ("THE RECORD" if not nouns else nouns[0].upper())[:28]
        return {
            "kicker": kicker,
            "title": heading[:74],
            "native": None,
            "sub": clip(caps_phrase(text) or title, 44),
            "body": clip(text, 320),
            "cta": clip(ring_line(text, 16).title(), 20),
            "issue": "SOURCE",
        }

    if kind == "zoom":
        return {
            "text": ring_line(text, 22),
            "caption": clip(nouns[0] if nouns else title, 52),
            "palette": "chartreuse",
            "photo": "monument",
        }

    if kind == "quote":
        lines = [line for sentence in sentences_here[:3] for line in wrap(sentence, 44)][:5]
        return {"lines": lines or [text[:44]], "attribution": clip(title, 40), "progress": True}

    # montage
    quote_lines = [line for sentence in sentences(text)[-3:] for line in wrap(sentence, 44)][:5]
    montage = {
        "ring": ring_line(text, 22),
        "quote": quote_lines,
        "attribution": clip(title, 40),
    }
    if paper:
        cols = [clip(text, 240)]
        if len(sentences_here) > 1:
            cols = [clip(" ".join(sentences_here[:2]), 260), clip(" ".join(sentences_here[2:4]) or sentences_here[-1], 260)]
        while len(cols) < 3:
            cols.append(cols[-1])
        montage["paper"] = {
            "masthead": title.upper()[:30],
            "volume": "VOL. 01 NO. 01",
            "date": "MORNING EDITION",
            "kicker": (caps_phrase(text) or "THE LAST PAGE").upper(),
            "headline": ring_line(text, 26),
            "deck": clip(text, 120),
            "byline": "A MOTION DOCUMENT",
            "issue": "ISSUE 01",
            "columns": cols,
            "caption": clip(sentences_here[-1] if sentences_here else text, 90),
            "credit": "THE DOCUMENTARY EDITION",
        }
        montage["parts"] = ["ring", "quote", "paper"]
    return montage


# -------------------------------------------------------------------------- main


def main() -> int:
    ap = argparse.ArgumentParser(description="Draft content/plan.json from a script")
    ap.add_argument("--script", required=True, help="input .md/.txt narration")
    ap.add_argument("--out", default="content/plan.json")
    ap.add_argument("--title", default=None)
    ap.add_argument("--wps", type=float, default=2.6, help="speaking rate, words per second")
    ap.add_argument("--min", dest="min_s", type=float, default=3.0)
    ap.add_argument("--max", dest="max_s", type=float, default=9.0)
    ap.add_argument("--fps", type=int, default=FPS)
    ap.add_argument("--voice", default="af_heart")
    ap.add_argument("--lang", default="a", help="Kokoro lang code: a=US, b=UK")
    ap.add_argument("--no-paper", action="store_true", help="skip the newspaper closing beat")
    ap.add_argument("--print-only", action="store_true")
    args = ap.parse_args()

    src = Path(args.script)
    if not src.exists():
        print(f"no such script: {src}", file=sys.stderr)
        return 2
    text = src.read_text(encoding="utf-8")
    title = args.title or next(
        (strip_markup(l.lstrip("#")) for l in text.splitlines() if l.startswith("#")), src.stem
    )

    # 1. paragraphs -> sentence groups sized for narration
    pending: list[dict] = []
    for block in blocks(text):
        if block["kind"] in ("quote", "list"):
            pending.append({"text": block["text"], "force": block["force"] or "quote", "pause": block["pause"], "lines": block["text"].split("\n")})
            continue
        if block["kind"] == "heading" and block["force"] == "ring" and len(words(block["text"])) <= 8:
            pending.append({"text": block["text"], "force": "ring", "pause": block["pause"]})
            continue
        group: list[str] = []
        for sentence in sentences(block["text"]):
            group.append(sentence)
            spoken = len(words(" ".join(group))) / args.wps
            if spoken >= args.max_s * 0.8:
                pending.append({"text": " ".join(group), "force": block["force"], "pause": block["pause"]})
                group = []
        if group:
            pending.append({"text": " ".join(group), "force": block["force"], "pause": block["pause"]})

    if not pending:
        print("nothing to analyze", file=sys.stderr)
        return 2

    # 2. kind per beat, with first/last roles from the grammar
    beats: list[dict] = []
    previous: str | None = None
    for i, item in enumerate(pending):
        is_first, is_last = i == 0, i == len(pending) - 1
        forced = item.get("force")
        kind = forced if forced in plan_lib.SCENES else pick_kind(score(item["text"]), previous, is_last, is_first)
        if is_first:
            kind = "desktop"
        elif forced == "ring":
            kind = "ring"
        if is_last and kind in ("ring", "map"):
            kind = "montage"
        previous = kind
        beats.append({"index": i, "kind": kind, "text": item["text"], "pause": item.get("pause", 0.0), "lines": item.get("lines")})

    # 3. timing from speaking rate (Kokoro/TTS overwrites this later)
    for i, beat in enumerate(beats):
        spoken = len(words(beat["text"])) / args.wps
        hold = 0.7 if beat["kind"] in ("ring", "quote") else 0.45
        spoken += hold + beat["pause"]
        if beat["kind"] == "desktop":
            # the opener carries several hard-cut steps; give each one room
            spoken = max(spoken + 0.8, 6.0)
        if beat["kind"] == "montage":
            spoken += 2.6
        spoken = max(args.min_s, min(args.max_s, spoken))
        beat["frames"] = max(8, int(round(spoken * args.fps)))

    # 4. copy
    plan_beats = []
    for i, beat in enumerate(beats):
        kind = beat["kind"]
        copy = copy_for(kind, beat["text"], title, i, paper=not args.no_paper)
        if kind == "quote" and beat.get("lines"):
            wrapped = [line for raw_line in beat["lines"] if raw_line.strip() for line in wrap(strip_markup(raw_line), 46)]
            copy["lines"] = wrapped[:5]
        # strip nulls so the JSON stays clean
        copy = {k: v for k, v in copy.items() if v is not None}
        plan_beats.append(
            {
                "id": f"b{i + 1:02d}",
                "kind": kind,
                "frames": beat["frames"],
                "vo": clip(beat["text"], 400),
                "copy": copy,
            }
        )

    plan = {
        "version": 1,
        "meta": {
            "title": title,
            "fps": args.fps,
            "width": 1080,
            "height": 1080,
            "style": "nocturne",
            "script": str(src),
        },
        "voice": {"engine": "kokoro", "voice": args.voice, "lang": args.lang, "speed": 1.0},
        "beats": plan_beats,
    }

    plan_lib.validate(plan)
    print(plan_lib.describe(plan))
    if args.print_only:
        return 0
    plan_lib.save(plan, args.out)
    print(f"\nwrote {args.out} — now tighten the copy, then run scripts/kokoro_tts.py")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
