# motion-doc

Turn any script or text into a **voiced, captioned motion-graphics documentary** in one fixed visual language: faux desktop, procedural maps, circular ring type, archival cards, and a printed closing montage.

Output is always **1080 × 1080, 24 fps** with the same grammar every time — the script supplies words and beats, never the look. Picture is [Remotion](https://remotion.dev), voice is [Kokoro](https://github.com/hexgrad/kokoro), word timings are [faster-whisper](https://github.com/SYSTRAN/faster-whisper), and the mix plus burned captions are FFmpeg.

```
script.md ──analyze──▶ content/plan.json ──art direction──▶
          ──Kokoro──▶ public/audio/*.wav (sets frames) ──Remotion──▶ out/doc.mp4
          ──Whisper──▶ captions.json/.srt/.ass ──FFmpeg──▶ out/final.mp4
```

**One contract:** `content/plan.json` is the film. Everything writes to it or reads from it; nothing else holds state.

---

## Requirements

| need | install |
|---|---|
| Node 18+ | `npm install` (Remotion + bundled fonts) |
| Python 3.10+ | `pip install kokoro soundfile faster-whisper` |
| Kokoro G2P fallback | `espeak-ng` (`sudo apt-get install espeak-ng`) |
| FFmpeg | `sudo apt-get install ffmpeg`, or `pip install imageio-ffmpeg` for a bundled binary |

Only `npm install` is strictly required to render a silent film. Voice and captions degrade gracefully: without Kokoro the plan keeps its estimated timing, without Whisper captions are skipped.

Check the optional stack at any point:

```bash
python3 scripts/kokoro_tts.py --check
python3 scripts/align_whisper.py --check
python3 scripts/edit.py --check
```

---

## Quick start

```bash
npm install
python3 scripts/analyze.py --script examples/sample-script.md --title "The Waterline"
./scripts/render.sh render        # out/doc.mp4, silent
```

That is a complete film in about two minutes. To get voice and captions as well:

```bash
python3 scripts/kokoro_tts.py             # voice + real frame counts
./scripts/render.sh render                # re-render at the new lengths
python3 scripts/align_whisper.py          # captions.json / .srt / .ass
python3 scripts/edit.py                   # out/final.mp4
```

Or run all six stages in one command — useful for a quick turn, **not** for a curated film, because it overwrites `content/plan.json` with a fresh draft:

```bash
./scripts/build.sh examples/sample-script.md
./scripts/build.sh my.md --music music/bed.mp3 --captions srt
./scripts/build.sh my.md --skip-tts       # keep existing audio and timing
```

---

## The five stages

### 1. Analyze — `scripts/analyze.py`

Segments narration by spoken time (default 2.6 words/s), scores each beat against the scene grammar, extracts phrases for the copy slots, and prints a beat table of seconds and frames.

```bash
python3 scripts/analyze.py --script my-script.md --title "My Film" --out content/plan.json
python3 scripts/analyze.py --script my.md --wps 2.4 --min 4 --max 9   # pacing
python3 scripts/analyze.py --script my.md --no-paper                   # no newspaper close
```

Script conventions, all optional:

| in the script | effect |
|---|---|
| `# Heading` | section break; short headings become `ring` title cards |
| `> line` | `quote` beat, one display line per quoted line |
| `- item` | `quote` beat built from list lines |
| `[[kind: map]]` | force the next beat's scene |
| `[[pause: 1.2]]` | hold 1.2 s on the next beat |
| `"quoted phrase"` | becomes the typed search query / ring candidate |

Output is deterministic: same script in, same plan out.

### 2. Art-direct the copy — by hand, in `content/plan.json`

This is the stage that decides whether the film is good. The planner is literal; it cannot hear the line. Rewrite each beat's `copy` within these limits:

| slot | limit |
|---|---|
| `ring.text` | ≤ 26 chars, uppercase, one idea |
| `map.word` | ≤ 18 chars, a place or date |
| `map.pins` | 3–5 real names |
| `cards.title` | ≤ 54 chars |
| `cards.body` | ≤ 320 chars, quoted not paraphrased |
| `quote.lines` | ≤ 5 lines × 44 chars |
| `paper.headline` | ≤ 26 chars, caps |
| `paper.columns` | 3 × ~240 chars, finished prose (it is justified) |
| `desktop.typed.query` | ≤ 42 chars |

Never add ellipses to display type — cut words instead. If copy needs a fact the script does not contain, write `"to confirm"` in `note` rather than inventing it.

### 3. Voice — `scripts/kokoro_tts.py`

```bash
python3 scripts/kokoro_tts.py                          # all beats, af_heart
python3 scripts/kokoro_tts.py --voice bm_george --only b03 b04
python3 scripts/kokoro_tts.py --speed 1.05 --pad-ms 280
```

Each beat's `vo` line is synthesised to `public/audio/<beat>.wav`; its `frames` is then set from the real audio length plus 320 ms of air, and `plan.audio` cues are rebuilt. **Voice is the clock** — after this, do not hand-edit frames unless you also re-record.

### 4. Render — `scripts/render.sh`

```bash
./scripts/render.sh render         # out/doc.mp4, silent, from content/plan.json
./scripts/render.sh still b03 40   # one frame of one beat -> out/still-b03-40.png
./scripts/render.sh beats          # one still per beat -> out/beats/
npm run studio                     # interactive timeline at :3000
```

Every beat is also its own composition (`Beat-b03`), so single frames can be checked without rendering the whole film. `render.sh` sets `FONTCONFIG_FILE`, `LD_LIBRARY_PATH` and the bundled `local-fonts/`, so it works on a bare Linux box where Chrome would otherwise draw no text at all.

### 5. Captions — `scripts/align_whisper.py`

```bash
python3 scripts/align_whisper.py --model small.en
```

Transcribes each voiced beat with word timestamps, maps words onto the global timeline through `plan.audio`, groups them into ≤ 8-word / ≤ 3.4 s cards, and writes `content/captions.json`, `public/captions.srt` and `public/captions.ass` (styled from `style/style.json`). Whisper is used **only** for captions; it never re-times the picture.

### 6. Finish — `scripts/edit.py`

```bash
python3 scripts/edit.py --music music/bed.mp3 --music-gain -23
python3 scripts/edit.py --captions ass --fonts-dir public/fonts
python3 scripts/edit.py --captions none            # audio only
```

Mixes every voice cue at its frame offset, adds the music bed with fades, normalises to −16 LUFS / −1.5 dBTP, burns the captions, and writes `out/final.mp4` plus `out/final.json`.

---

## The plan

```jsonc
{
  "version": 1,
  "meta": { "title": "The Waterline", "fps": 24, "width": 1080, "height": 1080,
            "style": "nocturne", "script": "examples/sample-script.md" },
  "voice": { "engine": "kokoro", "voice": "af_heart", "lang": "a", "speed": 1.0 },
  "beats": [
    { "id": "b01", "kind": "desktop", "frames": 144,
      "vo": "narration for this beat",
      "copy": { "typed": { "query": "vilar de rei" } } }
  ],
  "audio":    [ { "src": "audio/b01.wav", "startFrame": 0, "beat": "b01" } ],
  "music":    { "src": "music/bed.mp3", "gainDb": -23 },
  "captions": [ { "startMs": 0, "endMs": 2400, "text": "The valley is a lake now." } ]
}
```

- `beats[].frames` is authoritative; the sum is the film length.
- `kind` is one of `desktop | ring | map | cards | zoom | montage | quote`.
- `vo` is spoken, never drawn; `copy` is drawn, never spoken.
- Validate any hand edit:

```bash
python3 -c "import sys;sys.path[:0]=['scripts'];import plan_lib;plan_lib.validate(plan_lib.load('content/plan.json'))"
```

`plan_lib` also prints a readable beat table via `plan_lib.describe(...)`.

---

## Scene grammar

Seven kinds, each a narrative move rather than a decoration. The order that works:

```
desktop  →  ring   →  map     →  cards  →  quote  →  map / zoom  →  montage
hook        place    evidence   source    voice     turn           close
```

A film does not need all seven; it does need an opener and a close. Copy slots and selection rules per kind are in **[style/SHOTS.md](style/SHOTS.md)**.

---

## Style contract

The look is not negotiable. Read **[style/MOTION.md](style/MOTION.md)** before touching a scene. In short:

1. 1080 × 1080, 24 fps, integer frames, hard cuts.
2. One spring for entrances (`damping 14, mass 0.7, stiffness 120`, 26 frames).
3. One eased camera move per beat; no shake, no speed ramps.
4. Ring type is the only circular device; it surrounds the photo badge.
5. Palette order mint → plum → chartreuse, no two maps of one colour in a row.
6. Space Grotesk display / Playfair for records / Inter for UI / Plex Mono for code.
7. No gradients on type, no shadows on light-ground display type.
8. The closing newspaper fade is the only dissolve.

Tokens live in `style/style.json`, shared by the renderer and the caption styling.

---

## Files

```
SKILL.md                    agent-facing instructions for the skill
README.md                   this file
style/style.json            tokens shared by captions + FFmpeg
style/MOTION.md             animation + type rules (the style contract)
style/SHOTS.md              scene grammar, copy slots, limits
content/plan.json           the film (art-directed example: "The Waterline")
examples/sample-script.md   a script that exercises every scene
scripts/analyze.py          script -> plan draft
scripts/plan_lib.py         load / save / validate / timing helpers
scripts/kokoro_tts.py       voice + real durations
scripts/align_whisper.py    word timings -> captions .json/.srt/.ass
scripts/edit.py             FFmpeg mix + burn
scripts/render.sh           Remotion with bundled fonts and libs
scripts/build.sh            all stages in one command
src/plan.ts                 plan types + loader
src/Doc.tsx                 beats -> scenes, audio cues
src/Root.tsx                Doc + one composition per beat
src/scenes/                 Desktop, Ring, Map, Cards, Zoom, Quote, Montage, print
src/components/             MapCanvas, Type, Photo, UI chrome
public/assets/              three replaceable images (see below)
public/audio/               generated voice WAVs
```

---

## Imagery

Three assets recur across every scene: `portrait` (the subject), `monument` (the place object) and `waterfall` (texture / landscape). They ship as placeholder SVG. To use real material, drop square-ish photos into `public/assets/` under the same names and update the extensions in `src/assets.ts`. The layouts depend on the crop, not the content. Maps are drawn in code by `MapCanvas` — supply nothing for them.

---

## Adding a scene — only if truly needed

1. Add the kind to `SceneKind` in `src/plan.ts`, a copy type, and a case in `BeatView` (`src/Doc.tsx`).
2. Build it from the existing primitives (`pop`, `RingType`, `PhotoBadge`, `MapCanvas`, the palette table) — no new easing or colour.
3. Document its copy slots and limits in `style/SHOTS.md`, and give `scripts/analyze.py` a scoring hint.
4. `npm run typecheck`, then render one still before using it.

---

## Verification

```bash
npm run typecheck
python3 -m py_compile scripts/*.py
./scripts/render.sh beats        # one still per beat, catches crashes
./scripts/render.sh render       # full silent film
python3 scripts/edit.py --check  # ffmpeg present
```

A typecheck and a render prove the film exists, not that it is good. Check the stills, listen to the mix, and say plainly whether captions were burned. See **[SKILL.md](SKILL.md)** for the full delivery checklist.

---

## Troubleshooting

| symptom | cause / fix |
|---|---|
| Chrome renders no text | no fontconfig — use `scripts/render.sh`, which sets `FONTCONFIG_FILE` |
| `libnspr4.so: cannot open` | `chrome-libs/` not on `LD_LIBRARY_PATH` — again, use `scripts/render.sh` |
| Kokoro import error | `pip install kokoro soundfile` plus `espeak-ng` |
| First Kokoro run is slow | it downloads `hexgrad/Kokoro-82M` (~330 MB), then runs local |
| Whisper finds no speech | check `public/audio/*.wav` exist and `plan.audio` is populated |
| captions not burned | libass needs a real font file: add `Inter-Bold.ttf` under `public/fonts/` and pass `--fonts-dir`, or install fonts system-wide |
| cuts feel off | re-run Kokoro; never hand-tune frames against a transcript |
| plan rejected | `plan_lib.validate` names the beat and field |
| `out/doc.mp4` is 0 bytes | the render failed — run `render.sh render` again and read its output |

---

## Status of the shipped example

`content/plan.json` is an 11-beat, 85 s art-directed film for `examples/sample-script.md` ("The Waterline"). `out/doc.mp4` is that film rendered **silent** — no Kokoro voice and no burned captions in this build, because the TTS stack is optional. The image, timing, and typography are final; the three images are placeholders.
