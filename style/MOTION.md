# Motion language — "nocturne"

This is the part that must not drift between films. A new script changes words,
pictures and durations; it never invents new movement. If a beat needs something
this document has no rule for, reuse the closest rule rather than adding one.

## 1. The grid

- **1080 × 1080, 24 fps.** Every duration is an integer number of frames.
- Cuts land on the frame grid; a beat is 2.5–9 s. Nothing is timed "by eye".
- Timing comes from the **voice**: Kokoro's real audio length sets
  `beat.frames`. Whisper never re-times the picture — it only produces captions.
  (A transcript drifts; a synthesised file does not.)

## 2. Cutting

Hard cuts, always. Inside a beat the desktop steps cut on their own boundaries;
between beats the frame simply changes. The only permitted dissolves are:

- the last 20 % of the closing newspaper, fading to black;
- nothing else.

A cross-dissolve reads as "slideshow". Hard cuts read as motion design.

## 3. Entrances

Everything enters with the same spring:

```
spring({ damping: 14, mass: 0.7, stiffness: 120, durationInFrames: 26 })
```

- elements rise **12–34 px** and scale from **0.94** into place;
- cards also counter-rotate: the settle removes a −4° tilt;
- text lines stagger by **5 frames** per line;
- rules, chips, pins and pills enter 20+ frames after their parent, never with it.

Nothing enters linearly, and nothing enters from off-canvas except windows
(they slide 90–140 px) and the Control Center panel (300 px from the right).

## 4. Camera

The camera is a slow move, once per beat, always eased:

| move | where | value |
|---|---|---|
| push in | ring, map, cards, montage ring | 1.00 → 1.18 over the beat |
| pull out | map evidence, zoom | 1.30 → 1.02 over the beat |
| horizontal drift | desktop opener, zoom | 20–70 px, same direction as the cut |
| newspaper drift | closing paper | 0 → −26 px, zoom 1.00 → 0.96 |

No camera shake, no punch-ins, no speed ramps.

## 5. The ring

The circular line of type is the signature device, used for hooks, place names
and the closing line.

- Characters are placed individually on a circle and typed on with a
  `progress` sweep over ~80 % of the beat, starting from a per-scene angle
  (−108° mint opener, −56° closing).
- The whole ring rotates **6–18°** across a beat, slowly, in the opposite
  direction to the camera move.
- Size: 58 px at radius 262, 64 px at 238, 46 px at 190. Long strings drop one
  step in size rather than overflowing.
- It always surrounds the **recurring subject** — the circular photo badge with
  a white ring and a soft ground shadow.

## 6. Palettes

Three grounds, in a fixed rotation. A film cycles them; it never uses two maps
of the same colour back to back.

| ground | colour | used for |
|---|---|---|
| mint | `#d7f7e2` | hook / place / closing ring |
| plum | `#2b0f2e` | evidence map, pins |
| chartreuse | `#dcedbc` | source cards, connector zoom |
| night | `#0a0b0e` | quote cards, social, newspaper table |

Type is near-black on the light grounds (`#101619`, `#141a12`), off-white on
night. Lime `#7be05a` is the only saturated accent on the map.

## 7. Type hierarchy

- Display: **Space Grotesk 700**, tracking −0.02 to −0.04 em. Big map word
  128–170 px; UI labels 14–17 px.
- Serif: **Playfair Display 900** for recorded material (article, zine,
  newspaper, quote) and 700 for quotes. Quotes 50–74 px, line height 1.12.
- UI: **Inter 400–600** for every chrome, chip and caption.
- Mono: **IBM Plex Mono** for code and timecodes only.

Rule of thumb: a display line is one idea, ≤ 26 characters. A quote line is
≤ 44 characters. If copy does not fit, cut the copy — never shrink below the
sizes above by more than one step.

## 8. Texture

- Light grounds: no grain; paper cards get a printed texture and a 40/80 px
  shadow.
- Night grounds: vignette at 0.5–0.6 strength.
- The newspaper table is a warm radial gradient plus a vertical paper-grain
  pattern at 0.55 opacity; the paper itself is `#efeee4` with a faint ruling.

## 9. What is forbidden

- linear interpolation for entrances, or `spring` with visible wobble;
- more than one accent colour per frame;
- gradients on type (other than the archival wordmark);
- drop shadows on light-ground display type;
- zooming text independently of the beat;
- any transition that is not a hard cut, except the closing fade.
