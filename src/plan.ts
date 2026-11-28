/**
 * The whole video is data. `content/plan.json` is the only thing a new script
 * has to produce; everything below is the fixed grammar the style renders it
 * with.
 *
 * `scripts/analyze.py` writes a first draft, an editor/agent tightens the
 * copy, `scripts/kokoro_tts.py` sets real durations, and this file types it
 * for the Remotion side.
 */

export type PaletteName = "mint" | "plum" | "chartreuse";
export type AssetKey = "portrait" | "monument" | "waterfall";
export type SceneKind = "desktop" | "ring" | "map" | "cards" | "zoom" | "montage" | "quote";

export type Icon = { label: string; short: string; color: string; textColor?: string };

/** Scene 1: the screen-world opener. Every field present becomes a beat. */
export type DesktopCopy = {
  wallpaper?: AssetKey;
  icons?: Icon[];
  music?: { title: string; subtitle?: string; tracks?: string[] };
  search?: { wordmark?: string; placeholder?: string; note?: string };
  typed?: { query: string; suggestions?: string[] };
  explorer?: { title?: string; toast?: string };
  player?: { title: string };
  code?: { file?: string; lines: string[] };
  card?: { title: string; subtitle?: string; label: string };
};

export type RingCopy = {
  text: string;
  place?: string;
  palette?: PaletteName;
  photo?: AssetKey;
  startAngle?: number;
};

export type PinCopy = { label: string; x?: number; y?: number };

export type MapCopy = {
  word?: string;
  palette?: PaletteName;
  pins?: PinCopy[];
  recent?: { title: string; sub?: string; photo?: AssetKey };
  panel?: { title?: string; status?: string; note?: string; modes?: { label: string; on: boolean }[] };
};

export type CardsCopy = {
  kicker?: string;
  title: string;
  native?: string;
  sub?: string;
  body: string;
  cta?: string;
  images?: [AssetKey, AssetKey?];
  issue?: string;
};

export type ZoomCopy = { text: string; caption?: string; photo?: AssetKey };

export type QuoteCopy = {
  lines: string[];
  attribution?: string;
  meta?: string;
  progress?: boolean;
  highlight?: number;
};

export type PaperCopy = {
  masthead: string;
  volume?: string;
  date?: string;
  kicker?: string;
  headline: string;
  deck?: string;
  byline?: string;
  issue?: string;
  columns: string[];
  caption?: string;
  credit?: string;
};

export type HandleCopy = {
  name: string;
  handle: string;
  post?: string;
  bio?: string;
  sound?: string;
  stats?: { following?: string; followers?: string; likes?: string };
};

export type MontagePartKind = "ring" | "quote" | "social" | "paper";

/** Scene 6: the closing run. Only the parts listed (or supplied) play. */
export type MontageCopy = {
  ring: string;
  photo?: AssetKey;
  quote?: string[];
  attribution?: string;
  handle?: HandleCopy;
  paper?: PaperCopy;
  parts?: MontagePartKind[];
  /** seconds per part, in parts order (last part soaks up the remainder) */
  split?: number[];
};

type Common = {
  id: string;
  frames: number;
  /** narration for this beat, used by Kokoro. Never drawn on screen. */
  vo?: string;
  note?: string;
};

export type Beat =
  | (Common & { kind: "desktop"; copy: DesktopCopy })
  | (Common & { kind: "ring"; copy: RingCopy })
  | (Common & { kind: "map"; copy: MapCopy })
  | (Common & { kind: "cards"; copy: CardsCopy })
  | (Common & { kind: "zoom"; copy: ZoomCopy })
  | (Common & { kind: "montage"; copy: MontageCopy })
  | (Common & { kind: "quote"; copy: QuoteCopy });

export type AudioCue = {
  /** path under public/, e.g. "audio/b01.wav" */
  src: string;
  startFrame: number;
  frames?: number;
  beat?: string;
  gainDb?: number;
};

export type Caption = { startMs: number; endMs: number; text: string };

export type Plan = {
  version: 1;
  meta: {
    title: string;
    fps?: number;
    width?: number;
    height?: number;
    style?: string;
    /** optional: where the source script lives, for provenance */
    script?: string;
  };
  voice?: {
    engine: "kokoro";
    voice?: string;
    lang?: string;
    speed?: number;
    gapMs?: number;
  };
  beats: Beat[];
  audio?: AudioCue[];
  music?: { src: string; gainDb?: number };
  captions?: Caption[];
};

export const totalFrames = (plan: Plan) => plan.beats.reduce((n, b) => n + b.frames, 0);

export const beatStart = (plan: Plan, index: number) =>
  plan.beats.slice(0, index).reduce((n, b) => n + b.frames, 0);

/** Seconds -> frames, on the project grid. */
export const sec = (s: number, fps = 24) => Math.round(s * fps);

/**
 * JSON import widens literals ("ring" becomes string), so the plan is loaded
 * through one cast in this module instead of sprinkling casts through scenes.
 */
export const loadPlan = (): Plan => {
  const raw = require("../content/plan.json");
  return raw as Plan;
};
