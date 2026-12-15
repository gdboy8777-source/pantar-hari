import type React from "react";

export type Pt = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

export type Emotion =
  | "neutral"
  | "happy"
  | "worried"
  | "grumpy"
  | "surprised"
  | "tired"
  | "sad"
  | "laugh"
  | "shy"
  | "angry"
  | "irritated"
  | "suspicious"
  | "disbelief"
  | "embarrassed"
  | "nervous"
  | "relieved"
  | "forced-smile"
  | "joy"
  | "disappointed"
  | "restrained-anger"
  | `x:${string}`;

/** extra independent design axes (bd2 population): face silhouette, eye/brow/nose, headwear, garment pattern, gear */
export interface Look {
  faceW: number; faceH: number; eyeS: number; browT: number; noseS: number;
  headwear: "none" | "topi" | "cap" | "tokai" | "pagri" | "beanie" | "helmet" | "scarf";
  headwearCol: string;
  pattern: "none" | "check" | "stripe" | "border" | "dots" | "patch" | "embroidery" | "lunge-check";
  patternCol: string;
  accessory: "none" | "watch" | "bag" | "stethoscope" | "badge" | "toolbelt" | "ledger" | "scarf-neck";
  sig: string;
}

export type Hand = "L" | "R"; // L = screen-left, R = screen-right
export type MouthShape = "closed" | "A" | "O" | "E" | "teeth";

export type PropKind =
  | "cup"
  | "money"
  | "newspaper"
  | "towel"
  | "umbrella"
  | "basket"
  | "fish"
  | "tray"
  | "plate"
  | "bowl"
  | "phone"
  | "book"
  | "stick"
  | "oar"
  | "candle"
  | "bag"
  | "bat"
  | "notebook"
  | "pen";

export type GestureName =
  | "rest"
  | "talk"
  | "open"
  | "explain"
  | "point"
  | "chest"
  | "shrug"
  | "beckon"
  | "wave"
  | "scratch"
  | "clap"
  | "fan"
  | "count"
  | "fold"
  | "adjust"
  | "fidget";

export type Age = "child" | "teen" | "adult" | "elder";
export type Build = "slim" | "mid" | "stocky";
export type HairStyle =
  | "short"
  | "crop"
  | "bun"
  | "braid"
  | "long"
  | "bald"
  | "tupi"
  | "hijab"
  | "ghomta"
  | "gamchha-head"
  | "twin";
export type Beard = "none" | "moustache" | "beard" | "stubble";
export type Outfit =
  | "lungi-genji"
  | "lungi-shirt"
  | "panjabi"
  | "shirt-pant"
  | "saree"
  | "salwar"
  | "frock"
  | "uniform-boy"
  | "uniform-girl"
  | "tshirt-pant";

export interface CharSpec {
  id: string;
  name: string;
  archetype: string;
  archetypeLabel: string;
  tags: string[];
  age: Age;
  gender: "m" | "f";
  build: Build;
  scale: number;
  skin: string;
  hair: HairStyle;
  hairColor: string;
  beard: Beard;
  beardColor: string;
  glasses: boolean;
  wrinkles: boolean;
  outfit: Outfit;
  top: string;
  topLight: string;
  bottom: string;
  accent: string;
  footwear: "barefoot" | "sandal" | "shoes";
  gamchha: boolean;
  backpack: boolean;
  ribbon?: string;
  color: string; // bubble accent
  look?: Look;
}

export type SceneId = "tea-stall" | "courtyard" | "ghat" | "bazaar" | "flat" | "rainy-home" | "street" | "lane" | (string & {});

export interface Spot {
  id: string;
  kind: "stand" | "sit";
  x: number;
  y: number;
  seatH?: number;
  face: -1 | 1;
  why: string; // "reasoning of existence" – why a person is here
  roles: string[]; // archetype tags allowed here ("*" = anyone)
  floats?: boolean; // moves with the boat
  seat?: import("../bd2/seating").SeatKind; // real seat geometry (else inferred from seatH)
  rest?: import("../bd2/seating").RestKind; // lie/sleep surface for this spot
  counter?: boolean; // stands behind a counter: customers keep their depth line when approaching
}

export interface SceneCtx {
  f: number;
  doorOpen: number;
  blackout: number;
  candle: number;
  flash: number;
  lightAt?: Pt;
}

export interface Layer {
  key: string;
  y: number;
  node: React.ReactNode;
}

/** A moving obstacle (vehicle, cart…) – its floor footprint is known for every frame. */
export interface Mover {
  id: string;
  label: string;
  w: number; // footprint length along x
  d: number; // footprint depth (floor plane)
  at: (f: number) => Pt;
}

export interface SceneDef {
  id: SceneId;
  name: string;
  en: string;
  blurb: string;
  time: string;
  floor: { y0: number; y1: number; s0: number; s1: number };
  spots: Spot[];
  blocked: Rect[];
  points: Record<string, Pt>;
  entrances: Record<string, Pt>;
  bounds: { x0: number; x1: number };
  Back: React.FC<{ ctx: SceneCtx }>;
  layers: (ctx: SceneCtx) => Layer[];
  Front?: React.FC<{ ctx: SceneCtx }>;
  /** authored LIGHTING overlay (blackout / candle / lightning flash) – drawn above characters on purpose */
  Overlay?: React.FC<{ ctx: SceneCtx }>;
  /** WEATHER particles (rain …) – drawn BEHIND the characters so they can never cross a face */
  Weather?: React.FC<{ ctx: SceneCtx }>;
  grade: { warm: string; dark: number };
  floatAt?: (f: number) => number;
  movers?: Mover[];
}

// ───────── script (story) model ─────────
export type Target = string | Pt;

export type Action =
  | { t: "narrate"; text: string; dur?: number }
  | {
      t: "say";
      who: string;
      to?: string | string[];
      text: string;
      emo?: Emotion;
      emo2?: Emotion; // secondary feeling for mixed emotions
      mix?: number; // weight of emo2 (0..1)
      g?: GestureName;
      pointAt?: string;
      gap?: number;
    }
  | { t: "emote"; who: string; emo: Emotion }
  | { t: "enter"; who: string; from: string; to: string | { near: string; gap?: number } }
  | { t: "walk"; who: string; to: string | { near: string; gap?: number } }
  | { t: "sit"; who: string; spot: string }
  | { t: "stand"; who: string }
  | { t: "lie"; who: string; spot: string }
  | { t: "wake"; who: string }
  | { t: "give"; from: string; to: string; prop: PropKind; by?: "giver" | "receiver" | "none" }
  | { t: "take"; who: string; prop: PropKind; from: string }
  | { t: "use"; who: string; kind: "drink" | "wipe" | "count" }
  | { t: "put"; who: string; prop: PropKind; at: string }
  | { t: "act"; who: string; kind: import("../bd/acts").ActKind; hand?: Hand; dur?: number; at?: string }
  | { t: "cam"; id: string; who?: string; to?: string }
  | { t: "stage"; item: "fish" | "vehicle"; id: string; at: Pt | string; to?: Pt | string; dur: number; scale?: number; flip?: boolean; held?: { who: string; hand?: Hand }; fx?: "swim" | "flop" | "still"; wait?: boolean }
  | { t: "shot"; kind: import("../bd/cine").ShotKind; who?: string; to?: string; dur: number; z?: number; z2?: number; amount?: number; blur?: number }
  | { t: "write"; who: string; dur?: number }
  | { t: "eat"; who: string; bites?: number }
  | { t: "door"; who: string; op: "open" | "close" }
  | { t: "drop"; who: string; prop: PropKind }
  | { t: "react"; who: string; kind: "nod" | "shake" | "laugh" | "gasp" | "sigh" | "tilt"; dur?: number }
  | { t: "look"; who: string; at: string; dur: number }
  | { t: "event"; name: "blackout" | "candle" | "lights" | "door-open" | "door-close" | "thunder" }
  | { t: "wait"; frames: number }
  | { t: "par"; actions: Action[] }
  | { t: "seq"; actions: Action[] }
  /** REMOTE CALL: `a` and `b` are in different locations (RoleSlot.loc). Inner beats run on the shared master clock; the call window is shown as a two-location split. */
  | { t: "call"; a: string; b: string; beats: Action[]; layout?: CallLayout; inF?: number; outF?: number; pad?: number; labels?: boolean; frameA?: PanelFrame; frameB?: PanelFrame }
  /** master-clock barrier: every location timeline reaches this point at the same frame */
  | { t: "sync"; id: string }
  /** full-screen viewpoint: which location is on screen until the next `view`/`call` */
  | { t: "view"; loc: string };

export type CallLayout = "vertical" | "horizontal" | "diagonal" | "pip";
/** per-panel framing: independent of the other panel */
export interface PanelFrame { z?: number; dx?: number; dy?: number; shot?: "full" | "medium" | "bust"; blur?: number }
export interface LocationDef { scene: SceneId; label: string; bn: string }
/** authored = stable master shot + authored beats (default) · assist = restrained reframing · locked = fixed wide tripod · coverage = legacy per-line cutting (opt-in) */
export type CameraMode = "authored" | "assist" | "locked" | "coverage";

export interface RoleSlot {
  /** physical location of this role (key of Story.locations). Omitted = the story's primary scene ("main"). */
  loc?: string;
  id: string;
  pool: string[]; // archetype ids – seed picks one → variation
  spot: string;
  props?: PropKind[];
  hidden?: boolean; // not on screen at the start (will "enter")
}

export interface Story {
  key: string;
  title: string;
  en: string;
  scene: SceneId;
  logline: string;
  roles: RoleSlot[];
  beats: Action[];
  /** additional physical locations (remote-call stories). "main" is always `scene`. */
  locations?: Record<string, LocationDef>;
  lab?: { test: number; title: string };
}

export interface CastMember {
  id: string;
  spec: CharSpec;
  spot: string;
  props: PropKind[];
  hidden: boolean;
  profile: import("./profiles").Profile;
}
