import type { Action, Emotion, GestureName, Hand, RoleSlot, PropKind } from "../engine/types";
import type { ActKind } from "../bd/acts";

/**
 * AmaGolpo authoring helpers.
 *  - Every narrated / spoken sentence is an item ("N" narration, "S" dialogue with lip-sync + bubble).
 *  - Visual evidence for the sentence runs in PARALLEL with the item (`par`), and `fit` makes the physical act
 *    span exactly the audio-cue window of that sentence (bound later by bindCues, from the real audio analysis).
 */
export type Fx = Action & { fit?: number };

export const nar = (text: string): Action => ({ t: "narrate", text });
export const say = (who: string, to: string | string[], text: string, emo: Emotion = "neutral", g?: GestureName, emo2?: Emotion): Action => ({ t: "say", who, to, text, emo, g, emo2, mix: emo2 ? 0.4 : undefined });

/** narration + parallel visual action */
export const N = (text: string, ...fx: Fx[]): Action => (fx.length ? { t: "par", actions: [nar(text), ...fx] } : nar(text));
/** dialogue (character speaks, bubble + lip-sync) + parallel visual action */
export const S = (who: string, to: string | string[], text: string, emo: Emotion, g: GestureName | undefined, ...fx: Fx[]): Action =>
  fx.length ? { t: "par", actions: [say(who, to, text, emo, g), ...fx] } : say(who, to, text, emo, g);

export const A = (who: string, kind: ActKind | string, fit = 1, o: { hand?: Hand; at?: string } = {}): Fx => ({ t: "act", who, kind: kind as ActKind, fit, ...o });
export const eat = (who: string, fit = 1): Fx => ({ t: "eat", who, bites: 2, fit });
export const W = (fit: number): Fx => ({ t: "wait", frames: 0, fit });
export const seq = (...actions: Fx[]): Fx => ({ t: "seq", actions });
export const emo = (who: string, e: Emotion): Fx => ({ t: "emote", who, emo: e });
export const react = (who: string, kind: "nod" | "shake" | "laugh" | "gasp" | "sigh" | "tilt", dur = 30): Fx => ({ t: "react", who, kind, dur });
export const look = (who: string, at: string, dur = 60): Fx => ({ t: "look", who, at, dur });
export const walk = (who: string, to: string | { near: string; gap?: number }): Fx => ({ t: "walk", who, to });
export const enter = (who: string, from: string, to: string | { near: string; gap?: number }): Fx => ({ t: "enter", who, from, to });
export const sit = (who: string, spot: string): Fx => ({ t: "sit", who, spot });
export const stand = (who: string): Fx => ({ t: "stand", who });
export const lie = (who: string, spot: string): Fx => ({ t: "lie", who, spot });
export const wake = (who: string): Fx => ({ t: "wake", who });
export const cam = (id: string, who?: string, to?: string): Fx => ({ t: "cam", id: `cam-${id}`, who, to });
export const shot = (kind: import("../bd/cine").ShotKind, who: string | undefined, dur: number, o: { to?: string; z?: number; z2?: number; amount?: number; blur?: number } = {}): Fx => ({ t: "shot", kind, who, dur, ...o });
export const fish = (id: string, at: string, dur = 600, o: { held?: { who: string; hand?: Hand }; scale?: number; fx?: "swim" | "flop" | "still" } = {}): Fx => ({ t: "stage", item: "fish", id, at, dur, ...o });
export const vehicle = (id: string, at: string | { x: number; y: number }, dur = 600, o: { to?: string | { x: number; y: number }; scale?: number; flip?: boolean } = {}): Fx => ({ t: "stage", item: "vehicle", id, at, dur, ...o });
export const pause = (frames: number): Action => ({ t: "wait", frames });

export const R = (id: string, arch: string, spot: string, o: { props?: PropKind[]; hidden?: boolean } = {}): RoleSlot => ({ id, pool: [arch], spot, props: o.props, hidden: o.hidden });

export interface Chapter {
  key: string;
  title: string; // Bengali
  scene: string;
  roles: RoleSlot[];
  beats: Action[];
  handheld?: number; // 0 = tripod; intentional only where the story is unstable / panicked
  look?: string; // director's intent
}

/** Walk the beats in the order the compiler consumes audio cues. */
export function itemsOf(beats: Action[]): { text: string; who?: string }[] {
  const out: { text: string; who?: string }[] = [];
  const walkA = (a: Action) => {
    if (a.t === "narrate") out.push({ text: a.text });
    else if (a.t === "say") out.push({ text: a.text, who: a.who });
    else if (a.t === "par" || a.t === "seq") a.actions.forEach(walkA);
  };
  beats.forEach(walkA);
  return out;
}

/** Bind real audio cues: every fitted action spans [previous item end → this item end]. */
export function bindCues(beats: Action[], cues: { start: number; end: number }[], from = 0): Action[] {
  let idx = 0;
  let prevEnd = from;
  const fitOne = (a: Fx, len: number): Action => {
    const f = a.fit ?? 1;
    const c = { ...a } as Fx & Record<string, unknown>;
    delete c.fit;
    if (a.t === "act") c.dur = Math.max(18, Math.round(len * f));
    else if (a.t === "wait" && a.fit !== undefined) c.frames = Math.max(1, Math.round(len * f));
    else if (a.t === "eat") { const b = Math.floor((len * f - 10) / 78); if (b < 1) return { t: "wait", frames: 1 } as Action; c.bites = b; }
    else if (a.t === "seq") c.actions = a.actions.map((x) => fitOne(x as Fx, len));
    else if (a.t === "par") c.actions = a.actions.map((x) => fitOne(x as Fx, len));
    return c as Action;
  };
  const run = (a: Action): Action => {
    if (a.t === "narrate" || a.t === "say") {
      const cue = cues[idx++];
      if (cue) prevEnd = cue.end;
      return a;
    }
    if (a.t === "par") {
      const has = a.actions.some((x) => x.t === "narrate" || x.t === "say");
      const cue = has ? cues[idx] : undefined;
      const len = cue ? Math.max(24, cue.end - prevEnd) : 60;
      const acts = a.actions.map((x) => (x.t === "narrate" || x.t === "say" ? run(x) : fitOne(x as Fx, len)));
      return { t: "par", actions: acts };
    }
    return a;
  };
  return beats.map(run);
}
