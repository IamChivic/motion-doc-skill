# Scene grammar — which beat gets which shot

Seven scene kinds. Each one is a distinct narrative move, not a decoration.
`scripts/analyze.py` scores a beat and picks one; an editor can override with
`"kind"` in the plan or `[[kind: ...]]` in the script.

## The order that works

```
desktop  →  ring  →  map  →  cards  →  quote  →  map / zoom  →  montage
  hook      place   evidence  source   voice     turn          close
```

A film does not need all of them. It does need the opener and the close.

---

## `desktop` — the screen world

**Use for:** the opening 6–12 s, or any beat about searching, files, code,
metadata, a song, a screen recording.

**Copy slots** (each present field becomes a hard-cut step, in this order):

| field | what it draws |
|---|---|
| `wallpaper` | asset behind everything (`portrait` default) |
| `icons` | desktop icon rows (defaults to a 10-icon editing suite) |
| `music` | player window: `{title, subtitle, tracks[]}` |
| `search` | browser start page: `{wordmark, placeholder, note}` |
| `typed` | omnibox typing: `{query, suggestions[]}` |
| `explorer` | file window, optional `toast` line |
| `player` | media player `{title}` |
| `code` | editor typing `{file, lines[]}` |
| `card` | floating result card + big label `{title, subtitle, label}` |

Steps get duration by weight (desktop 0.12, typed 0.28, explorer 0.34, code 0.30,
card 0.10…). Minimum 14 frames per step, so use 2–5 fields, not all nine.

## `ring` — a place, held

**Use for:** a hook line, a place name, a title card, the emotional centre.
**Copy:** `{text ≤ 26 chars, place?, palette?, photo?, startAngle?}`
Never more than one line of ring type on screen. It is the most expensive frame
in the film; spend it on the best six words.

## `map` — evidence at scale

**Use for:** geography, "where this happened", a network of places, a before/after.
**Copy:** `{word ≤ 18 chars, pins[{label}], recent{title, sub}, panel{status, note}, palette}`
Pins are circular photo chips with a pill label; 3–5 pins, never 8. The
`recent` card and the system panel are optional and arrive late (70–82 % of the
beat) so the map has time to be read.

## `cards` — the record

**Use for:** a document, a survey, an article, an archive find, a number that
needs a source.
**Copy:** `{kicker, title ≤ 54, native, sub, body ≤ 320, cta, issue, images[2]}`
Two printed cards cascade with a 3D tilt: the article behind, the place sheet
in front. This is the only beat with a blue affordance (the CTA pill).

## `zoom` — the turn

**Use for:** 0.8–1.2 s connectors between a map and the close, or after a
reveal. **Copy:** `{text, caption, photo}`. Fast pull-back onto a photo badge;
the next ring begins to type. Do not give it dialogue.

## `quote` — the voice

**Use for:** testimony, a lyric, a line from a letter, the thesis. Also used
inside the montage.
**Copy:** `{lines[] ≤ 5, attribution, meta, progress, highlight}`. Lines are
wrapped by the tooling, never truncated. Last line is warm `#f6e7bd`.

## `montage` — the close

**Use for:** the final 8–15 s. **Copy:** `{ring, quote[], attribution, handle,
paper, parts[], split[]}`.
Parts play in order: `ring` (mint, hook echoed) → `quote` (night) →
`social` (if a handle is supplied) → `paper` (newspaper on the dark table,
fading out). Weights: ring 0.16, quote 0.19, social 0.20, paper 0.45.
The newspaper needs `{masthead, headline ≤ 26, deck, columns[3], kicker, issue,
byline, volume, date, caption}`; columns are justified serif, so write them as
finished prose, not fragments.

---

## Choosing under uncertainty

- If the beat names a place, `map`. If it cites a document or a number, `cards`.
- If it is ≤ 10 words and imagistic, `ring`. If it is someone else's words, `quote`.
- If it is the first beat, `desktop`. If it is the last, `montage`.
- Never repeat the same kind three times in a row; insert a `zoom` or swap to
  `quote`.
- A film with 8–14 beats is a 40–90 s piece. More beats means more film, not
  more scenes per beat.
