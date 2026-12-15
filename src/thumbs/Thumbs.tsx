import React, { useMemo } from "react";
import "../film/scenes";
import { compile } from "../engine/compile";
import { EpisodeFrame } from "../engine/Episode";
import { FONT } from "../engine/fonts";
import type { Action, RoleSlot, Story } from "../engine/types";
import type { Timeline } from "../engine/timeline";

/**
 * Three ORIGINAL thumbnail illustrations. Each one is its own purpose-built mini-story (own staging, own framing,
 * own light) drawn with the same engine/outline language — NOT a frame taken from the film.
 */
export const THUMB_W = 1280;
export const THUMB_H = 720;

interface Def { id: string; name: string; why: string; scene: string; roles: RoleSlot[]; beats: Action[]; f: number }
const R = (id: string, arch: string, spot: string, props?: RoleSlot["props"]): RoleSlot => ({ id, pool: [arch], spot, props });
const wait = (frames: number): Action => ({ t: "wait", frames });

export const THUMB_DEFS: Def[] = [
  {
    id: "A", name: "ক্লোজ-আপ — চোখের জল", f: 150, scene: "film:kitchen-night",
    why: "একটি শক্তিশালী মুখ, পড়া যায় এমন আবেগ। “আমি খাইছি রে” — প্রতিটি দর্শকের নিজের মায়ের কণ্ঠ মনে করিয়ে দেয়; মিথ্যার ভেতরের সত্যটা লুকিয়ে রাখে।",
    roles: [R("parul", "bd-city-woman", "s3")],
    beats: [{ t: "emote", who: "parul", emo: "sad" }, { t: "shot", kind: "push-in", who: "parul", dur: 220, z: 2.5, z2: 3.0 }, wait(260)],
  },
  {
    id: "B", name: "দুই চরিত্র — এক বাক্যের দ্বন্দ্ব", f: 120, scene: "film:yard-evening",
    why: "গোধূলির উঠানে মেয়ের শক্ত মুখ আর মায়ের নীরব চাহনি — স্পষ্ট দ্বন্দ্ব, কিন্তু কী ঘটলো তা বলা হয়নি।",
    roles: [R("amma", "bd-village-mother", "s4"), R("parulT", "bd-teen-girl", "s3")],
    beats: [{ t: "emote", who: "parulT", emo: "restrained-anger" }, { t: "emote", who: "amma", emo: "sad" }, { t: "look", who: "amma", at: "parulT", dur: 200 }, { t: "shot", kind: "two-shot", who: "parulT", to: "amma", dur: 220, z: 1.7, z2: 1.9 }, wait(260)],
  },
  {
    id: "C", name: "প্রতীক — হাঁড়ি আর হিসাব", f: 110, scene: "env:rural-kitchen:1",
    why: "কৌতূহলের ধাঁধা: পাঁচজন, অথচ মাত্র চাইর মগ। হাঁড়ির ক্লোজ-আপ আর বড় সংখ্যা — ছোট মোবাইল স্ক্রিনেও এক নজরে বোঝা যায়।",
    roles: [R("amma", "bd-village-mother", "s3")],
    beats: [{ t: "act", who: "amma", kind: "stir-pot", dur: 200 }, { t: "shot", kind: "insert", who: "amma", dur: 220, z: 2.2, z2: 2.5 }, wait(260)],
  },
];

const timelines = new Map<string, Timeline>();
const tlOf = (d: Def): Timeline => {
  if (!timelines.has(d.id)) {
    const story: Story = { key: `thumb-${d.id}`, title: d.name, en: d.name, scene: d.scene, logline: d.why, roles: d.roles, beats: d.beats };
    timelines.set(d.id, compile(story.key, 7, { story }));
  }
  return timelines.get(d.id)!;
};

const stroke = (w = 10): React.CSSProperties => ({ WebkitTextStroke: `${w}px #2b1d33`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(43,29,51,.9)" });
const T: React.FC<{ children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties }> = ({ children, size, color = "#ffd23f", style }) => (
  <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.08, color, ...stroke(size / 7), ...style }}>{children}</div>
);

const Art: React.FC<{ d: Def; tint: string }> = ({ d, tint }) => {
  const tl = useMemo(() => tlOf(d), [d]);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: "scale(0.66667)", transformOrigin: "0 0", width: 1920, height: 1080 }}>
        <EpisodeFrame tl={tl} f={d.f} handheld={0} bubbles={false} boil={false} grain={false} debug={false} focus="off" captions={false} />
      </div>
      <div style={{ position: "absolute", inset: 0, background: tint }} />
    </>
  );
};

const Brand: React.FC = () => (
  <div style={{ position: "absolute", left: 26, top: 22, fontFamily: FONT, fontWeight: 700, fontSize: 30, color: "#fffaf0", background: "#d9503f", border: "5px solid #2b1d33", borderRadius: 999, padding: "2px 22px" }}>AmaGolpo</div>
);

export const Thumb: React.FC<{ id: "A" | "B" | "C" }> = ({ id }) => {
  const d = THUMB_DEFS.find((x) => x.id === id)!;
  return (
    <div style={{ position: "relative", width: THUMB_W, height: THUMB_H, overflow: "hidden", background: "#14101a" }}>
      {id === "A" && (
        <>
          <Art d={d} tint="radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0) 35%, rgba(20,10,30,.62) 100%)" />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 330, background: "linear-gradient(0deg, rgba(20,16,26,.95) 10%, rgba(20,16,26,0))" }} />
          <div style={{ position: "absolute", left: 40, right: 40, bottom: 26, textAlign: "center" }}>
            <T size={132}>“আমি খাইছি রে…”</T>
            <T size={54} color="#ffffff" style={{ marginTop: 8 }}>২০ বছরের একটা মিথ্যা</T>
          </div>
          <Brand />
        </>
      )}
      {id === "B" && (
        <>
          <Art d={d} tint="linear-gradient(90deg, rgba(20,16,26,.78) 0%, rgba(20,16,26,0) 52%)" />
          <div style={{ position: "absolute", left: 44, top: 96, width: 560 }}>
            <T size={116}>“আমার</T>
            <T size={116}>লজ্জা লাগে”</T>
            <div style={{ marginTop: 22, display: "inline-block", background: "#d9503f", border: "6px solid #2b1d33", borderRadius: 18, padding: "4px 24px", transform: "rotate(-2deg)" }}>
              <T size={54} color="#fffaf0" style={{ WebkitTextStroke: "0", textShadow: "none" }}>ওই এক বাক্য…</T>
            </div>
          </div>
          <Brand />
        </>
      )}
      {id === "C" && (
        <>
          <Art d={d} tint="radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 30%, rgba(20,10,30,.7) 100%)" />
          <div style={{ position: "absolute", left: 38, top: 70, display: "flex", gap: 28, alignItems: "flex-end" }}>
            <div><T size={190} color="#ffd23f">৫</T><T size={52} color="#fff">জন</T></div>
            <div><T size={190} color="#ff6b5a">৪</T><T size={52} color="#fff">মগ</T></div>
          </div>
          <div style={{ position: "absolute", right: 36, bottom: 30, textAlign: "right" }}>
            <T size={86}>হিসাব মেলে না?</T>
          </div>
          <Brand />
        </>
      )}
    </div>
  );
};
