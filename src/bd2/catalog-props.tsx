import React from "react";
import { INK, sh, P, E, C, R, D, Shadow, HL } from "../bd/kit";
import type { PropDef } from "../bd/props1";
import { GRIPS } from "./grips";

/**
 * GENERATED PROP DESIGNS — each generator composes STRUCTURAL parts (silhouette profile, neck, handle, lid, legs, head, binding …),
 * so two designs differ in geometry, not colour. Identity = the full tuple of structural choices; colour/wear are separate "variants".
 * Origin = bottom-centre (resting) — units: 1 cm ≈ 3.1 rig units.
 */
type Opt<T = unknown> = { id: string; bn: string; en: string; v?: T };
const o = <T,>(id: string, bn: string, en: string, v?: T): Opt<T> => ({ id, bn, en, v });
interface Gen {
  cls: string;
  bn: string;
  en: string;
  cat: string;
  size: "tiny" | "small" | "medium" | "large";
  cm: [number, number]; // real-world width × height
  axes: Opt<any>[][];
  held?: boolean;
  draw: (a: Opt<any>[], c: string, v: number) => React.ReactNode;
}
const MATS = ["#c9743f", "#8e9aa4", "#b88a4a", "#4a78b8"]; // clay, steel, brass/wood, plastic

// ───── vessels ─────
const PROFILES = [
  o("round", "গোল পেট", "round-bellied", "M -26,-4 Q -34,-34 -18,-48 L 18,-48 Q 34,-34 26,-4 Q 0,4 -26,-4 Z"),
  o("squat", "চ্যাপ্টা", "squat", "M -34,-4 Q -38,-22 -22,-34 L 22,-34 Q 38,-22 34,-4 Q 0,4 -34,-4 Z"),
  o("tall", "লম্বাটে", "tall", "M -18,-4 Q -24,-40 -14,-72 L 14,-72 Q 24,-40 18,-4 Q 0,3 -18,-4 Z"),
  o("pear", "নাশপাতি", "pear-shaped", "M -30,-4 Q -34,-26 -12,-46 L 12,-46 Q 34,-26 30,-4 Q 0,4 -30,-4 Z"),
  o("conical", "শঙ্কু", "conical", "M -30,-4 L -14,-62 L 14,-62 L 30,-4 Q 0,4 -30,-4 Z"),
  o("barrel", "পিপে", "barrel", "M -22,-4 Q -30,-30 -22,-58 L 22,-58 Q 30,-30 22,-4 Q 0,2 -22,-4 Z"),
  o("onion", "পেঁয়াজ", "onion-bodied", "M -28,-4 Q -38,-30 -8,-52 L 8,-52 Q 38,-30 28,-4 Q 0,4 -28,-4 Z"),
  o("straight", "সোজা", "straight-sided", "M -24,-4 L -24,-48 L 24,-48 L 24,-4 Q 0,3 -24,-4 Z"),
];
const NECKS = [o("none", "গলাহীন", "no neck"), o("short", "খাটো গলা", "short neck", 12), o("tall", "লম্বা গলা", "tall neck", 30), o("flared", "মুখ-চওড়া", "flared mouth", -1)];
const HANDLES = [o("none", "হাতলহীন", "no handle"), o("loop2", "দুই কান", "two loop handles"), o("side", "পাশের হাতল", "side handle"), o("bail", "তারের বেড়ি", "wire bail")];
const LIDS = [o("open", "খোলা", "open"), o("flat", "ঢাকনা", "flat lid"), o("dome", "গম্বুজ ঢাকনা", "domed lid"), o("plate", "থালা ঢাকা", "plate cover")];
const DECOS = [o("plain", "সাদা", "plain"), o("bands", "ডোরা", "incised bands"), o("dents", "টোল", "dented/worn"), o("motif", "নকশা", "painted motif")];
const vessel: Gen["draw"] = (a, c) => {
  const prof = a[0].v as string;
  const top = (a[0].id === "tall" ? -72 : a[0].id === "conical" ? -62 : a[0].id === "barrel" ? -58 : a[0].id === "squat" ? -34 : a[0].id === "pear" || a[0].id === "onion" ? -48 : -48);
  const neck = a[1].v as number | undefined;
  const hw = a[0].id === "conical" ? 14 : a[0].id === "squat" ? 22 : 14;
  return (
    <g>
      <Shadow rx={30} />
      {a[2].id === "side" && P(`M 26,${top + 14} q 22,-2 14,16 q -4,6 -14,6`, "none", 5)}
      {a[2].id === "loop2" && [-1, 1].map((s) => <path key={s} d={`M ${s * 24},${top + 12} q ${s * 18},0 ${s * 14},16 q 0,6 ${-s * 12},8`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      {typeof neck === "number" && neck > 0 && P(`M ${-hw * 0.8},${top} L ${-hw * 0.7},${top - neck} L ${hw * 0.7},${top - neck} L ${hw * 0.8},${top} Z`, c, 4)}
      {neck === -1 && P(`M ${-hw},${top} L ${-hw - 12},${top - 12} L ${hw + 12},${top - 12} L ${hw},${top} Z`, c, 4)}
      {P(prof, c, 4.5)}
      {a[4].id === "bands" && D(`M -26,${top + 18} Q 0,${top + 26} 26,${top + 18} M -28,${top + 32} Q 0,${top + 40} 28,${top + 32}`, 2.6, 0.5)}
      {a[4].id === "dents" && <g><path d={`M -12,${top + 20} q 6,6 12,0`} stroke={INK} strokeOpacity={0.45} strokeWidth={3} fill="none" /><ellipse cx={10} cy={top + 34} rx={5} ry={3} fill={INK} opacity={0.2} /></g>}
      {a[4].id === "motif" && <g fill="#fffaf0" opacity={0.85}>{[-12, 0, 12].map((x) => <path key={x} d={`M ${x},${top + 24} l 4,-8 l 4,8 l -4,4 z`} />)}</g>}
      {HL(`M -16,${top + 10} Q -20,${top + 24} -18,${top + 34}`, 3)}
      {a[3].id === "flat" && R(-hw - 6, top - (neck && neck > 0 ? neck : 0) - 8, hw * 2 + 12, 8, sh(c, -14), 3, 3.5)}
      {a[3].id === "dome" && P(`M ${-hw - 4},${top - (neck && neck > 0 ? neck : 0)} Q 0,${top - (neck && neck > 0 ? neck : 0) - 26} ${hw + 4},${top - (neck && neck > 0 ? neck : 0)} Z`, sh(c, -10), 4)}
      {a[3].id === "plate" && E(0, top - (neck && neck > 0 ? neck : 0) - 3, hw + 12, 6, "#aeb4bb", 3.5)}
      {a[2].id === "bail" && <path d={`M ${-hw - 6},${top - 4} Q 0,${top - 52} ${hw + 6},${top - 4}`} stroke={INK} strokeWidth={4} fill="none" />}
    </g>
  );
};

// ───── baskets ─────
const BSHAPES = [o("bowl", "বাটি", "bowl", "M -34,-34 L 34,-34 L 24,-4 Q 0,2 -24,-4 Z"), o("tall", "লম্বা", "tall", "M -22,-60 L 22,-60 L 18,-4 Q 0,2 -18,-4 Z"), o("wide", "চওড়া", "wide tray", "M -46,-22 L 46,-22 L 38,-4 Q 0,2 -38,-4 Z"), o("round", "গোল", "round belly", "M -30,-48 Q -42,-26 -24,-4 Q 0,2 24,-4 Q 42,-26 30,-48 Z"), o("conical", "শঙ্কু (ঝুড়ি)", "conical", "M -34,-50 L 34,-50 L 12,-4 L -12,-4 Z"), o("square", "চৌকো", "square crate", "M -30,-40 L 30,-40 L 30,-4 L -30,-4 Z")];
const WEAVES = [o("twill", "কোনাকুনি", "twill weave"), o("check", "চেক", "check weave"), o("coil", "কুণ্ডলী", "coiled"), o("slat", "বাতা", "slatted")];
const BHAND = [o("none", "হাতলহীন", "none"), o("arch", "খিলান হাতল", "arch handle"), o("rope2", "দড়ির কান", "rope ears"), o("rim", "মোটা কানা", "reinforced rim")];
const BCONT = [o("empty", "খালি", "empty"), o("tomato", "টমেটো", "tomatoes"), o("greens", "শাক", "greens"), o("fish", "মাছ", "small fish"), o("eggs", "ডিম", "eggs"), o("chili", "মরিচ", "chillies")];
const basket: Gen["draw"] = (a) => {
  const pth = a[0].v as string;
  const lx = a[0].id === "wide" ? 40 : a[0].id === "tall" ? 18 : 30;
  const topY = a[0].id === "tall" ? -60 : a[0].id === "wide" ? -22 : a[0].id === "bowl" ? -34 : a[0].id === "square" ? -40 : -50;
  return (
    <g>
      <Shadow rx={lx + 8} />
      {a[2].id === "arch" && <path d={`M ${-lx},${topY} Q 0,${topY - 46} ${lx},${topY}`} stroke={INK} strokeWidth={6} fill="none" />}
      {a[3].id !== "empty" && <g>{[-lx * 0.5, 0, lx * 0.5].map((x) => (a[3].id === "tomato" ? C(x, topY - 4, 9, "#d9503f", 3) : a[3].id === "greens" ? E(x, topY - 6, 12, 9, "#4f8a4a", 3) : a[3].id === "fish" ? E(x, topY - 4, 13, 5, "#aeb4bb", 3) : a[3].id === "eggs" ? E(x, topY - 4, 7, 9, "#f4efe4", 3) : E(x, topY - 4, 11, 4, "#d9503f", 3)))}</g>}
      {P(pth, "#c9a064", 4.5)}
      {a[1].id === "twill" && Array.from({ length: 6 }, (_, i) => <React.Fragment key={i}>{D(`M ${-lx + i * (lx / 3)},${topY} l ${lx * 0.25},${-topY - 4}`, 2.4, 0.4)}</React.Fragment>)}
      {a[1].id === "check" && Array.from({ length: 4 }, (_, i) => <React.Fragment key={i}>{D(`M ${-lx},${topY + 6 + i * (-topY / 5)} H ${lx}`, 2.4, 0.4)}{D(`M ${-lx + 8 + i * (lx / 2)},${topY} V -4`, 2.4, 0.4)}</React.Fragment>)}
      {a[1].id === "coil" && Array.from({ length: 4 }, (_, i) => <React.Fragment key={i}>{D(`M ${-lx + 4},${topY + 6 + i * (-topY / 4.5)} Q 0,${topY + 12 + i * (-topY / 4.5)} ${lx - 4},${topY + 6 + i * (-topY / 4.5)}`, 3, 0.45)}</React.Fragment>)}
      {a[1].id === "slat" && Array.from({ length: 5 }, (_, i) => <React.Fragment key={i}>{D(`M ${-lx + 6 + i * (lx / 2.4)},${topY} V -6`, 3, 0.4)}</React.Fragment>)}
      {a[2].id === "rope2" && [-1, 1].map((s) => <path key={s} d={`M ${s * lx},${topY + 4} q ${s * 12},-8 ${s * 6},10`} stroke="#7a5a30" strokeWidth={5} fill="none" strokeLinecap="round" />)}
      {a[2].id === "rim" && R(-lx - 3, topY - 4, lx * 2 + 6, 7, "#7a4d2e", 3, 3.5)}
    </g>
  );
};

// ───── stools / seats ─────
const STOPS = [o("round", "গোল", "round top", "ellipse"), o("square", "চৌকো", "square top", "rect"), o("cane", "বেতের জাল", "cane-woven morha top", "cane"), o("cushion", "গদি", "cushioned", "cush"), o("plank", "তক্তা", "plank", "plank")];
const SLEGS = [o("three", "তিন পায়া", "three legs"), o("four", "চার পায়া", "four legs"), o("splay", "ছড়ানো", "splayed legs"), o("solid", "নিরেট", "solid drum"), o("x", "এক্স-ফ্রেম", "X-frame")];
const SSTR = [o("none", "নেই", "none"), o("ring", "রিং", "ring stretcher"), o("bar", "বার", "bar stretcher")];
const SBACK = [o("none", "পিঠহীন", "backless"), o("low", "নিচু পিঠ", "low back"), o("slat", "বাতা-পিঠ", "slat back"), o("arm", "হাতলসহ", "with arms")];
const seat: Gen["draw"] = (a, c) => {
  const h = a[0].id === "plank" ? 50 : 62;
  const w = a[0].id === "plank" ? 54 : 40;
  return (
    <g>
      <Shadow rx={w + 6} />
      {a[3].id !== "none" && <g>{R(-w + 4, -h - (a[3].id === "low" ? 28 : 64), 8, (a[3].id === "low" ? 28 : 64), sh(c, -14), 2, 3.5)}{R(w - 12, -h - (a[3].id === "low" ? 28 : 64), 8, (a[3].id === "low" ? 28 : 64), sh(c, -14), 2, 3.5)}{a[3].id === "slat" && [1, 2, 3].map((i) => <React.Fragment key={i}>{R(-w + 4, -h - 14 * i - 6, w * 2 - 8, 6, c, 2, 3)}</React.Fragment>)}{a[3].id === "arm" && R(-w - 4, -h - 26, w * 2 + 8, 8, sh(c, -10), 3, 3.5)}</g>}
      {a[1].id === "solid" ? P(`M ${-w + 6},${-h} L ${-w + 12},-4 L ${w - 12},-4 L ${w - 6},${-h} Z`, sh(c, -8), 4.5) : (
        <g>
          {a[1].id === "x" ? <g stroke={INK} strokeWidth={5}>{[[-1, 1], [1, -1]].map(([s, t], i) => <line key={i} x1={s * (w - 8)} y1={-h} x2={t * (w - 8)} y2={-4} stroke={sh(c, -20)} />)}</g> : (a[1].id === "three" ? [-w + 10, 0, w - 10] : [-w + 8, -w / 3, w / 3, w - 8]).map((x, i) => <React.Fragment key={i}>{P(`M ${x - 4},${-h} L ${x * (a[1].id === "splay" ? 1.3 : 1) - 3},-4 L ${x * (a[1].id === "splay" ? 1.3 : 1) + 3},-4 L ${x + 4},${-h} Z`, sh(c, -18), 3.5)}</React.Fragment>)}
          {a[2].id === "ring" && <ellipse cx={0} cy={-h * 0.45} rx={w - 12} ry={6} fill="none" stroke={INK} strokeWidth={4} />}
          {a[2].id === "bar" && R(-w + 10, -h * 0.4, w * 2 - 20, 5, sh(c, -10), 2, 3)}
        </g>
      )}
      {a[0].id === "round" || a[0].id === "cane" || a[0].id === "cush" ? E(0, -h, w, 11, a[0].id === "cush" ? "#b5423a" : c, 4.5) : R(-w, -h - 8, w * 2, 12, c, 3, 4.5)}
      {a[0].id === "cane" && <g stroke={INK} strokeOpacity={0.4} strokeWidth={1.8}>{[-20, -10, 0, 10, 20].map((x) => <line key={x} x1={x} y1={-h - 8} x2={x * 0.7} y2={-h + 8} />)}</g>}
    </g>
  );
};

// ───── lamps ─────
const LBASE = [o("squat", "চ্যাপ্টা", "squat font"), o("tall", "লম্বা", "tall stem"), o("tripod", "তেপায়া", "tripod"), o("hang", "ঝোলানো", "hanging"), o("disc", "থালা-গোড়া", "disc base"), o("pot", "হাঁড়ি-গোড়া", "pot base")];
const LTOP = [o("open", "খোলা শিখা", "open flame (prodip)"), o("glass", "কাচের চিমনি", "glass chimney"), o("cage", "খাঁচা", "wire cage"), o("shade", "শেড", "conical shade"), o("bulb", "বাল্ব", "bare bulb")];
const LHAND = [o("none", "নেই", "none"), o("ring", "আংটা", "ring"), o("bail", "বেড়ি", "bail")];
const lamp: Gen["draw"] = (a, c) => {
  const th = a[0].id === "tall" ? 54 : a[0].id === "tripod" ? 40 : 22;
  const hang = a[0].id === "hang";
  return (
    <g transform={hang ? "translate(0 40)" : undefined}>
      {!hang && <Shadow rx={22} />}
      {hang && <line x1={0} y1={-130} x2={0} y2={-50} stroke={INK} strokeWidth={3} />}
      {a[0].id === "tripod" ? [-14, 0, 14].map((x) => <line key={x} x1={x * 0.3} y1={-th} x2={x} y2={0} stroke={INK} strokeWidth={5} />) : a[0].id === "tall" ? R(-4, -th, 8, th, c, 2, 3.5) : null}
      {(a[0].id === "squat" || a[0].id === "pot") && P(`M -20,-4 Q -24,-22 -12,-26 L 12,-26 Q 24,-22 20,-4 Z`, c, 4.5)}
      {a[0].id === "disc" && E(0, -6, 24, 7, c, 4)}
      {(a[0].id === "tall" || a[0].id === "tripod" || hang) && E(0, -th - 4, 16, 8, c, 4)}
      <g transform={`translate(0 ${-(a[0].id === "squat" || a[0].id === "pot" ? 26 : th + 8)})`}>
        {a[1].id === "open" && <g>{P("M -4,0 L 0,-20 L 4,0 Z", "#ffb347", 2.6)}</g>}
        {a[1].id === "glass" && <g>{P("M -12,0 Q -16,-24 -6,-40 L 6,-40 Q 16,-24 12,0 Z", "rgba(255,243,176,0.5)", 3.5)}{E(0, -12, 3, 9, "#ffb347", 1.5)}</g>}
        {a[1].id === "cage" && <g>{P("M -12,0 L -10,-34 L 10,-34 L 12,0 Z", "none", 3.5)}{[-5, 0, 5].map((x) => <line key={x} x1={x} y1={0} x2={x} y2={-34} stroke={INK} strokeWidth={1.6} />)}{E(0, -10, 3, 8, "#ffb347", 1.5)}</g>}
        {a[1].id === "shade" && <g>{P("M -26,-6 L -6,-40 L 6,-40 L 26,-6 Z", "#d9503f", 4)}{E(0, -4, 5, 6, "#fff3b0", 2)}</g>}
        {a[1].id === "bulb" && <g>{R(-5, -8, 10, 10, "#aeb4bb", 2, 3)}{C(0, -20, 11, "#fff3b0", 3.5)}</g>}
      </g>
      {a[2].id === "ring" && <circle cx={0} cy={-th - 62} r={8} fill="none" stroke={INK} strokeWidth={3.5} />}
      {a[2].id === "bail" && <path d={`M -14,${-th - 6} Q 0,${-th - 60} 14,${-th - 6}`} stroke={INK} strokeWidth={3.5} fill="none" />}
    </g>
  );
};

// ───── hand tools ─────
const THEAD = [o("blade-curve", "বাঁকা ফলা (কাস্তে)", "curved blade"), o("spade", "কোদাল", "spade blade"), o("hammer", "হাতুড়ি", "hammer head"), o("axe", "কুড়াল", "axe head"), o("hoe", "নিড়ানি", "weeding hoe"), o("fork", "কাঁটা", "fork tines"), o("scoop", "খুন্তি/হাতা", "ladle scoop"), o("brush", "ঝাঁটা", "broom bristles")];
const TLEN = [o("short", "খাটো", "short", 50), o("mid", "মাঝারি", "medium", 80), o("long", "লম্বা", "long", 110)];
const TGRIP = [o("bare", "খালি কাঠ", "bare wood"), o("wrapped", "কাপড়-মোড়া", "cloth-wrapped"), o("knob", "মুঠো", "knobbed end")];
const TBIND = [o("plain", "সাদা", "plain"), o("ferrule", "কড়া", "metal ferrule"), o("rope", "দড়ি-বাঁধা", "rope lashing")];
const tool: Gen["draw"] = (a) => {
  const L = a[1].v as number;
  const hd = a[0].id;
  return (
    <g>
      {R(-3.5, -L, 7, L, "#b88a4a", 3, 3.5)}
      {a[2].id === "wrapped" && R(-4.5, -L * 0.3, 9, L * 0.28, "#c9573b", 2, 3)}
      {a[2].id === "knob" && C(0, 0, 6, "#8a5a38", 3.5)}
      <g transform={`translate(0 ${-L})`}>
        {hd === "blade-curve" && P("M 0,0 Q 34,-4 32,-34 Q 20,-18 0,-14 Z", "#aeb4bb", 3.5)}
        {hd === "spade" && P("M -16,0 L 16,0 L 12,30 L -12,30 Z", "#8f9aa4", 3.5)}
        {hd === "hammer" && <g>{R(-18, -10, 36, 16, "#6b7078", 2, 3.5)}{R(-4, -10, 8, 16, "#8f9aa4", 1, 2)}</g>}
        {hd === "axe" && P("M 0,-4 L 24,-14 L 26,16 L 0,10 Z", "#8f9aa4", 3.5)}
        {hd === "hoe" && P("M -2,0 L 26,2 L 26,12 L -2,10 Z", "#8f9aa4", 3.5)}
        {hd === "fork" && <g>{[-10, -3, 4, 11].map((x) => <line key={x} x1={x} y1={0} x2={x} y2={26} stroke="#8f9aa4" strokeWidth={4} strokeLinecap="round" />)}{R(-14, -4, 28, 6, "#8f9aa4", 2, 3)}</g>}
        {hd === "scoop" && <g>{E(0, 12, 16, 12, "#aeb4bb", 3.5)}{E(0, 8, 9, 6, "#8f9aa4", 2)}</g>}
        {hd === "brush" && <g>{P("M -14,2 L 14,2 L 20,40 L -20,40 Z", "#d6b868", 3.5)}{[-12, -4, 4, 12].map((x) => <React.Fragment key={x}>{D(`M ${x * 0.7},4 L ${x * 1.3},38`, 2, 0.4)}</React.Fragment>)}</g>}
        {a[3].id === "ferrule" && R(-6, 0, 12, 8, "#aeb4bb", 2, 2.6)}
        {a[3].id === "rope" && <path d="M -5,2 l 10,4 M -5,8 l 10,4" stroke="#7a5a30" strokeWidth={3} />}
      </g>
    </g>
  );
};

// ───── boxes / trunks ─────
const BXS = [o("trunk", "ট্রাংক", "steel trunk"), o("chest", "কাঠের সিন্দুক", "wooden chest"), o("tiffin", "টিফিন ক্যারিয়ার", "tiffin carrier"), o("crate", "ক্রেট", "plastic crate"), o("tin", "টিনের কৌটা", "tin canister"), o("jar", "বয়াম", "glass jar")];
const BXL = [o("flat", "সমতল", "flat lid"), o("dome", "ঢালু", "domed lid"), o("hinged", "কবজা", "hinged"), o("screw", "প্যাঁচের", "screw cap")];
const BXF = [o("none", "নেই", "none"), o("latch", "ছিটকিনি", "latch"), o("strap", "ফিতা", "strap"), o("handle", "হাতল", "carry handle"), o("lock", "তালা", "padlock")];
const BXM = [o("paint", "রঙ-করা", "painted"), o("bare", "খালি", "bare metal"), o("rust", "মরচে", "rusted")];
const box: Gen["draw"] = (a, c) => {
  const k = a[0].id;
  const w = k === "tin" || k === "jar" ? 24 : k === "tiffin" ? 22 : 44;
  const h = k === "trunk" ? 40 : k === "chest" ? 46 : k === "tiffin" ? 70 : k === "crate" ? 34 : k === "tin" ? 48 : 52;
  const col = a[3].id === "rust" ? "#a8603a" : a[3].id === "bare" ? "#aeb4bb" : c;
  return (
    <g>
      <Shadow rx={w + 6} />
      {k === "tiffin" ? <g>{[0, 1, 2].map((i) => <React.Fragment key={i}>{R(-w, -h + i * 22, w * 2, 22, col, 4, 4)}</React.Fragment>)}{P(`M ${-w + 6},${-h} Q 0,${-h - 24} ${w - 6},${-h}`, "none", 4)}</g> : k === "jar" ? <g>{R(-w, -h, w * 2, h, "rgba(200,230,240,0.55)", 6, 4)}{R(-w + 4, -h - 8, w * 2 - 8, 10, "#c9573b", 3, 3.5)}{E(0, -14, 14, 10, "#d6b868", 2.4)}</g> : <g>{R(-w, -h, w * 2, h, col, 4, 4.5)}{a[1].id === "dome" && P(`M ${-w},${-h} Q 0,${-h - 22} ${w},${-h} Z`, sh(col, -10), 4.5)}{a[1].id === "hinged" && R(-w - 3, -h - 8, w * 2 + 6, 10, sh(col, -10), 3, 4)}{a[1].id === "screw" && R(-w + 4, -h - 8, w * 2 - 8, 9, sh(col, -14), 3, 3.5)}{a[1].id === "flat" && R(-w - 2, -h - 6, w * 2 + 4, 8, sh(col, -8), 2, 4)}{k === "crate" && [-18, 0, 18].map((x) => <React.Fragment key={x}>{D(`M ${x},${-h + 6} V -6`, 3, 0.5)}</React.Fragment>)}{k === "chest" && [-1, 1].map((s) => <React.Fragment key={s}>{R(s * 22 - 4, -h, 8, h, "#6b7078", 1, 3)}</React.Fragment>)}</g>}
      {a[2].id === "latch" && R(-5, -h * 0.7, 10, 8, "#e3a83b", 2, 2.6)}
      {a[2].id === "strap" && R(-w - 2, -h * 0.5, w * 2 + 4, 7, "#6b4a35", 2, 3)}
      {a[2].id === "handle" && <path d={`M -12,${-h - 8} q 12,-18 24,0`} stroke={INK} strokeWidth={5} fill="none" />}
      {a[2].id === "lock" && <g>{R(-5, -h * 0.65, 10, 10, "#e3a83b", 2, 2.6)}{C(0, -h * 0.65 + 5, 1.6, INK, 1)}</g>}
      {a[3].id === "rust" && <g fill="#7a3d2a" opacity={0.5}>{[[-w * 0.5, -h * 0.4], [w * 0.4, -h * 0.7], [0, -10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5 + i * 2} />)}</g>}
    </g>
  );
};

// ───── bags / sacks ─────
const SKS = [o("jute", "পাটের বস্তা", "jute sack"), o("rice", "চালের বস্তা", "woven-plastic rice sack"), o("cloth", "কাপড়ের থলে", "cloth bag"), o("net", "জালের থলে", "net bag"), o("school", "স্কুলব্যাগ", "school satchel")];
const SKT = [o("tied", "দড়ি-বাঁধা", "tied neck"), o("folded", "ভাঁজ করা", "folded top"), o("sewn", "সেলাই", "sewn shut"), o("open", "খোলা", "open mouth")];
const SKH = [o("none", "নেই", "none"), o("strap", "ফিতা", "shoulder strap"), o("loops", "দুই কানা", "two loops")];
const SKM = [o("stencil", "ছাপা", "stencilled mark"), o("patch", "তালি", "patched"), o("plain", "সাদা", "plain")];
const sack: Gen["draw"] = (a, c) => {
  const k = a[0].id;
  const w = k === "school" ? 30 : k === "cloth" ? 28 : 34;
  const h = k === "school" ? 56 : k === "cloth" ? 52 : k === "net" ? 50 : 76;
  return (
    <g>
      <Shadow rx={w + 6} />
      {P(k === "school" ? `M ${-w},-4 L ${-w},${-h + 8} Q 0,${-h - 4} ${w},${-h + 8} L ${w},-4 Z` : `M ${-w},-4 Q ${-w - 6},${-h * 0.5} ${-w + 8},${-h} L ${w - 8},${-h} Q ${w + 6},${-h * 0.5} ${w},-4 Q 0,4 ${-w},-4 Z`, k === "net" ? "rgba(214,184,104,0.45)" : c, 4.5)}
      {k === "net" && <g stroke={INK} strokeOpacity={0.5} strokeWidth={2}>{[-16, -4, 8, 20].map((x) => <line key={x} x1={x} y1={-h + 6} x2={x * 1.1} y2={-8} />)}{[-12, -22, -34, -44].map((y) => <line key={y} x1={-w + 6} y1={y} x2={w - 6} y2={y} />)}</g>}
      {a[1].id === "tied" && <g>{P(`M ${-w + 8},${-h} L ${-w + 2},${-h - 14} L ${w - 2},${-h - 14} L ${w - 8},${-h} Z`, sh(c, -8), 3.5)}{R(-w + 6, -h - 4, w * 2 - 12, 5, "#7a5a30", 2, 2.6)}</g>}
      {a[1].id === "folded" && R(-w + 6, -h - 10, w * 2 - 12, 12, sh(c, -12), 3, 3.6)}
      {a[1].id === "sewn" && <path d={`M ${-w + 8},${-h + 4} h ${w * 2 - 16}`} stroke={INK} strokeWidth={3} strokeDasharray="5 4" />}
      {a[1].id === "open" && E(0, -h, w - 8, 6, "#3a2f40", 3.5)}
      {a[2].id === "strap" && <path d={`M ${-w},-${h * 0.7} q -16,${h * 0.5} 0,${h * 0.6}`} stroke="#6b4a35" strokeWidth={6} fill="none" />}
      {a[2].id === "loops" && [-1, 1].map((s) => <path key={s} d={`M ${s * 12},${-h - 4} q ${s * 4},-18 ${s * 12},0`} stroke={INK} strokeWidth={4.5} fill="none" />)}
      {a[3].id === "stencil" && <path d={`M -16,${-h * 0.55} h 32 M -12,${-h * 0.4} h 24`} stroke="#fffaf0" strokeWidth={6} strokeLinecap="round" />}
      {a[3].id === "patch" && R(w * 0.1, -h * 0.5, 16, 16, "#c9a064", 1, 2.6)}
      {k === "school" && R(-w + 6, -h * 0.4, w * 2 - 12, 22, sh(c, 14), 5, 3.5)}
    </g>
  );
};

// ───── signs ─────
const SGS = [o("rect", "আয়তাকার", "rectangular", "R"), o("arch", "খিলান", "arched top", "A"), o("round", "গোল", "round", "O"), o("arrow", "তীর", "arrow", "W"), o("banner", "ব্যানার", "cloth banner", "B")];
const SGP = [o("post", "খুঁটি", "single post"), o("posts2", "দুই খুঁটি", "two posts"), o("hang", "ঝোলানো", "hanging chains"), o("wall", "দেয়ালে", "wall-mounted"), o("stand", "পায়াওয়ালা", "A-frame")];
const SGF = [o("band", "ডোরা", "stripe band"), o("border", "বর্ডার", "border"), o("corner", "কোণা নকশা", "corner motif"), o("rust", "মরচে", "weathered"), o("plain", "সাদা", "plain")];
const sign: Gen["draw"] = (a, c) => {
  const k = a[0].id;
  const w = k === "banner" ? 64 : 48;
  const h = k === "round" ? 48 : k === "arrow" ? 32 : 40;
  const y0 = a[1].id === "wall" ? -60 : -110;
  return (
    <g>
      {a[1].id !== "wall" && <Shadow rx={26} />}
      {a[1].id === "post" && R(-3, y0, 6, -y0, "#7a4d2e", 1, 3.5)}
      {a[1].id === "posts2" && [-w + 6, w - 6].map((x) => <React.Fragment key={x}>{R(x - 3, y0, 6, -y0, "#7a4d2e", 1, 3.5)}</React.Fragment>)}
      {a[1].id === "stand" && [-1, 1].map((s) => <line key={s} x1={s * 4} y1={y0} x2={s * 26} y2={0} stroke={INK} strokeWidth={6} />)}
      {a[1].id === "hang" && [-w + 8, w - 8].map((x) => <line key={x} x1={x} y1={y0 - 46} x2={x} y2={y0} stroke={INK} strokeWidth={3} strokeDasharray="5 3" />)}
      <g transform={`translate(0 ${y0 - h / 2})`}>
        {k === "rect" && R(-w, -h / 2, w * 2, h, c, 4, 4.5)}
        {k === "arch" && P(`M ${-w},${h / 2} L ${-w},0 Q 0,${-h} ${w},0 L ${w},${h / 2} Z`, c, 4.5)}
        {k === "round" && E(0, 0, h, h, c, 4.5)}
        {k === "arrow" && P(`M ${-w},${-h / 2} L ${w - 16},${-h / 2} L ${w + 12},0 L ${w - 16},${h / 2} L ${-w},${h / 2} Z`, c, 4.5)}
        {k === "banner" && P(`M ${-w},${-h / 2} Q 0,${-h / 2 + 8} ${w},${-h / 2} L ${w - 4},${h / 2} Q 0,${h / 2 + 8} ${-w + 4},${h / 2} Z`, c, 4.5)}
        {a[2].id === "band" && R(-w + 6, -4, w * 2 - 12, 8, "#fffaf0", 2, 0)}
        {a[2].id === "border" && R(-w + 6, -h / 2 + 6, w * 2 - 12, h - 12, "none", 2, 3)}
        {a[2].id === "corner" && [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => <circle key={i} cx={sx * (w - 10)} cy={sy * (h / 2 - 8)} r={3.5} fill="#fffaf0" />)}
        {a[2].id === "rust" && <g fill="#a8603a" opacity={0.55}><circle cx={-w * 0.5} cy={6} r={7} /><circle cx={w * 0.4} cy={-6} r={5} /></g>}
        {a[2].id === "plain" && <path d={`M ${-w + 10},-6 H ${w - 10} M ${-w + 14},8 H ${w - 20}`} stroke="#fffaf0" strokeWidth={5} strokeLinecap="round" />}
      </g>
    </g>
  );
};

// ───── fans / small household ─────
const FNS = [o("palm", "তালপাতা", "palm-leaf fan"), o("round", "গোল", "round woven fan"), o("square", "চৌকো", "square cane fan"), o("folding", "ভাঁজ", "folding hand fan"), o("kula", "কুলো", "winnowing tray")];
const FHND = [o("short", "খাটো", "short"), o("loop", "আংটা", "looped"), o("bound", "বাঁধা", "bound"), o("twin", "জোড়া", "twin stick")];
const FEDG = [o("plain", "সাদা", "plain"), o("cloth", "কাপড়-মোড়া", "cloth-bound edge"), o("fringe", "ঝালর", "fringed")];
const fan: Gen["draw"] = (a, c) => {
  const k = a[0].id;
  return (
    <g>
      {R(-3, -26, 6, 40, "#a4713f", 2, 3)}
      {a[1].id === "loop" && <circle cx={0} cy={18} r={6} fill="none" stroke={INK} strokeWidth={3} />}
      {a[1].id === "bound" && R(-5, -6, 10, 8, "#c9573b", 2, 2.6)}
      {a[1].id === "twin" && R(4, -26, 4, 40, "#a4713f", 1, 2.6)}
      <g transform="translate(0 -26)">
        {k === "palm" && P("M 0,0 Q -34,-26 -14,-66 Q 0,-52 14,-66 Q 34,-26 0,0 Z", c, 4)}
        {k === "round" && <g>{E(0, -34, 34, 34, c, 4)}{[1, 2, 3].map((i) => <ellipse key={i} cx={0} cy={-34} rx={34 - i * 9} ry={34 - i * 9} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={2.4} />)}</g>}
        {k === "square" && <g>{R(-28, -66, 56, 58, c, 4, 4)}{D("M -28,-48 H 28 M -28,-28 H 28 M -10,-66 V -8 M 10,-66 V -8", 2.2, 0.4)}</g>}
        {k === "folding" && <g>{[-40, -20, 0, 20, 40].map((a2) => <line key={a2} x1={0} y1={0} x2={Math.sin((a2 * Math.PI) / 180) * 60} y2={-Math.cos((a2 * Math.PI) / 180) * 60} stroke={INK} strokeWidth={3} />)}{P("M 0,0 L -38,-46 Q 0,-70 38,-46 Z", c, 3.5)}</g>}
        {k === "kula" && <g>{P("M -44,-48 Q 0,-76 44,-48 Q 40,-18 0,-14 Q -40,-18 -44,-48 Z", "#d6b868", 4)}{D("M -34,-44 Q 0,-62 34,-44 M -30,-32 Q 0,-48 30,-32", 2.4, 0.4)}</g>}
        {a[2].id === "cloth" && <path d="M -30,-18 Q 0,0 30,-18" stroke="#c9573b" strokeWidth={5} fill="none" />}
        {a[2].id === "fringe" && [-22, -10, 2, 14, 26].map((x) => <line key={x} x1={x} y1={-60} x2={x} y2={-68} stroke={INK} strokeWidth={2.4} />)}
      </g>
    </g>
  );
};

// ───── bottles ─────
const BTB = [o("round", "গোল", "round", "M -18,-4 Q -22,-28 -8,-36 L 8,-36 Q 22,-28 18,-4 Z"), o("slim", "সরু", "slim", "M -12,-4 L -12,-50 L 12,-50 L 12,-4 Z"), o("flask", "ফ্লাস্ক", "flask", "M -20,-4 L -20,-52 Q 0,-60 20,-52 L 20,-4 Z"), o("square", "চৌকো", "square", "M -18,-4 L -18,-44 L 18,-44 L 18,-4 Z"), o("jug", "জগ", "jug", "M -22,-4 L -18,-52 L 18,-52 L 22,-4 Z"), o("can", "ক্যান", "oil can", "M -20,-4 L -20,-44 L 20,-44 L 20,-4 Z"), o("pet", "পেট বোতল", "PET bottle", "M -14,-4 Q -16,-34 -8,-44 L 8,-44 Q 16,-34 14,-4 Z")];
const BTN = [o("none", "ঘাড়হীন", "no neck"), o("short", "ছোট ঘাড়", "short neck", 12), o("long", "লম্বা ঘাড়", "long neck", 26), o("spout", "নল", "spout", -1)];
const BTC = [o("cork", "ছিপি", "cork"), o("screw", "প্যাঁচ ঢাকনা", "screw cap"), o("lid", "ঢাকনা", "lid"), o("open", "খোলা", "open")];
const BTL = [o("none", "নেই", "none"), o("band", "লেবেল-ব্যান্ড", "label band"), o("tag", "ট্যাগ", "hang tag"), o("print", "ছাপা", "printed mark")];
const bottle: Gen["draw"] = (a, c) => {
  const top = a[0].id === "slim" ? -50 : a[0].id === "flask" ? -56 : a[0].id === "jug" || a[0].id === "square" || a[0].id === "can" ? -48 : a[0].id === "pet" ? -44 : -36;
  const nk = (a[1].v as number | undefined) ?? 0;
  return (
    <g>
      <Shadow rx={24} />
      {nk > 0 && R(-6, top - nk, 12, nk + 2, c, 2, 4)}
      {nk === -1 && P(`M 8,${top + 4} l 22,-8 l 2,8 l -22,8 Z`, c, 3.6)}
      {P(a[0].v as string, c, 4.5)}
      {HL(`M -9,${top + 10} L -9,-14`, 3)}
      {a[2].id === "cork" && R(-5, top - nk - 8, 10, 9, "#c9a064", 2, 3)}
      {a[2].id === "screw" && R(-7, top - nk - 8, 14, 9, "#c9573b", 2, 3)}
      {a[2].id === "lid" && R(-10, top - nk - 6, 20, 7, "#6b7078", 2, 3)}
      {a[3].id === "band" && R(-18, top + 16, 36, 14, "#fffaf0", 1, 3)}
      {a[3].id === "tag" && <path d={`M 4,${top + 4} q 14,6 8,22`} stroke={INK} strokeWidth={2.4} fill="none" />}
      {a[3].id === "print" && <path d={`M -10,${top + 24} h 20 M -8,${top + 32} h 16`} stroke="#fffaf0" strokeWidth={4} strokeLinecap="round" />}
    </g>
  );
};

// ───── small carts ─────
const CWH = [o("spoke", "স্পোক চাকা", "spoked wheels"), o("solid", "কাঠের চাকা", "solid wooden wheels"), o("tyre", "রাবার টায়ার", "rubber tyres"), o("small", "ছোট চাকা", "small castors")];
const CBD = [o("flat", "সমতল", "flat bed"), o("box", "বাক্স", "box bed"), o("rail", "রেলিং", "rail sides"), o("tray", "ট্রে", "tray top")];
const CHD = [o("bar", "বার", "pull bar"), o("loop", "রিং", "loop handle"), o("shafts", "দুই শ্যাফট", "twin shafts"), o("push", "ঠেলা", "push handles")];
const CLD = [o("empty", "খালি", "empty"), o("sacks", "বস্তা", "sacks"), o("veg", "সবজি", "vegetables"), o("pots", "মাটির হাঁড়ি", "clay pots"), o("fruit", "ফল", "fruit pile")];
const cart: Gen["draw"] = (a, c) => (
  <g>
    <Shadow rx={64} />
    {a[2].id === "shafts" && [0, 8].map((y) => <line key={y} x1={-80} y1={-44 + y} x2={-30} y2={-36 + y} stroke="#7a4d2e" strokeWidth={5} />)}
    {a[2].id === "bar" && <line x1={-84} y1={-40} x2={-34} y2={-40} stroke="#7a4d2e" strokeWidth={6} />}
    {a[2].id === "loop" && <path d="M -34,-40 L -64,-40 q -16,0 -16,12 q 0,12 16,12" stroke={INK} strokeWidth={5} fill="none" />}
    {a[2].id === "push" && <path d="M 40,-44 L 76,-72 M 52,-44 L 88,-72" stroke="#7a4d2e" strokeWidth={5} />}
    {a[3].id === "sacks" && [0, 1].map((i) => <React.Fragment key={i}>{E(-20 + i * 36, -64, 20, 18, "#d9c9a0", 3.5)}</React.Fragment>)}
    {a[3].id === "veg" && [0, 1, 2, 3].map((i) => <React.Fragment key={i}>{C(-30 + i * 20, -60 - (i % 2) * 8, 10, ["#d9503f", "#4f8a4a", "#e3a83b", "#8e5aa8"][i], 3)}</React.Fragment>)}
    {a[3].id === "pots" && [0, 1, 2].map((i) => <React.Fragment key={i}>{E(-28 + i * 28, -62, 13, 14, "#c9743f", 3.5)}</React.Fragment>)}
    {a[3].id === "fruit" && [0, 1, 2, 3, 4].map((i) => <React.Fragment key={i}>{C(-34 + i * 17, -58 - (i % 2) * 8, 9, ["#e3a83b", "#d9503f", "#9fc650"][i % 3], 3)}</React.Fragment>)}
    {a[1].id === "flat" && R(-48, -46, 96, 10, c, 2, 4.5)}
    {a[1].id === "box" && R(-48, -74, 96, 38, c, 3, 4.5)}
    {a[1].id === "rail" && <g>{R(-48, -44, 96, 8, c, 2, 4)}{[-44, -16, 16, 44].map((x) => <React.Fragment key={x}>{R(x - 2, -70, 4, 26, "#7a4d2e", 1, 3)}</React.Fragment>)}{R(-48, -72, 96, 5, "#7a4d2e", 2, 3)}</g>}
    {a[1].id === "tray" && <g>{R(-52, -48, 104, 8, c, 2, 4.5)}{R(-52, -56, 104, 4, "#aeb4bb", 1, 2.6)}</g>}
    {[-30, 30].map((x) => <g key={x} transform={`translate(${x} -${a[0].id === "small" ? 12 : 26})`}>{C(0, 0, a[0].id === "small" ? 12 : 26, a[0].id === "solid" ? "#a4713f" : "none", a[0].id === "tyre" ? 7 : 5)}{a[0].id === "spoke" && [0, 45, 90, 135].map((r) => <line key={r} x1={-24} y1={0} x2={24} y2={0} stroke={INK} strokeWidth={2.2} transform={`rotate(${r})`} />)}{a[0].id === "tyre" && C(0, 0, 14, "#c9cbd0", 3)}</g>)}
  </g>
);

export const GENS: Gen[] = [
  { cls: "vessel", bn: "পাত্র", en: "Vessel", cat: "kitchen", size: "small", cm: [30, 28], axes: [PROFILES, NECKS, HANDLES, LIDS, DECOS], draw: vessel },
  { cls: "basket", bn: "ঝুড়ি", en: "Basket", cat: "market", size: "small", cm: [30, 25], axes: [BSHAPES, WEAVES, BHAND, BCONT], draw: basket },
  { cls: "seat", bn: "মোড়া/টুল", en: "Stool / seat", cat: "furniture", size: "medium", cm: [40, 45], axes: [STOPS, SLEGS, SSTR, SBACK], draw: seat },
  { cls: "lamp", bn: "বাতি", en: "Lamp", cat: "lighting", size: "small", cm: [18, 30], axes: [LBASE, LTOP, LHAND], draw: lamp },
  { cls: "tool", bn: "যন্ত্র", en: "Hand tool", cat: "work", size: "medium", cm: [30, 80], held: true, axes: [THEAD, TLEN, TGRIP, TBIND], draw: tool },
  { cls: "box", bn: "বাক্স/কৌটা", en: "Box / container", cat: "household", size: "medium", cm: [40, 35], axes: [BXS, BXL, BXF, BXM], draw: box },
  { cls: "sack", bn: "থলে/বস্তা", en: "Sack / bag", cat: "carry", size: "medium", cm: [35, 55], axes: [SKS, SKT, SKH, SKM], draw: sack },
  { cls: "sign", bn: "সাইন", en: "Sign", cat: "signage", size: "large", cm: [60, 120], axes: [SGS, SGP, SGF], draw: sign },
  { cls: "fan", bn: "পাখা/কুলো", en: "Fan / tray", cat: "household", size: "small", cm: [30, 45], held: true, axes: [FNS, FHND, FEDG], draw: fan },
  { cls: "bottle", bn: "বোতল", en: "Bottle / jug", cat: "household", size: "small", cm: [10, 25], axes: [BTB, BTN, BTC, BTL], draw: bottle },
  { cls: "cart", bn: "ঠেলাগাড়ি", en: "Hand cart", cat: "transport", size: "large", cm: [100, 70], axes: [CWH, CBD, CHD, CLD], draw: cart },
];

export interface GenProp { id: string; cls: string; bn: string; en: string; cat: string; size: string; cm: [number, number]; axes: string[]; signature: string; held: boolean; variants: number; gen: number }
const combos = (axes: Opt[][]): number[][] => axes.reduce<number[][]>((acc, ax) => acc.flatMap((p) => ax.map((_, i) => [...p, i])), [[]]);
/** PER_CLASS designs per generator, sampled with a stride so structure varies along every axis, no duplicate signatures */
export function buildGenProps(perClass = 140): { defs: PropDef[]; meta: GenProp[]; spaceSize: number } {
  const defs: PropDef[] = [];
  const meta: GenProp[] = [];
  let space = 0;
  GENS.forEach((g, gi) => {
    const all = combos(g.axes);
    space += all.length;
    const take = Math.min(perClass, all.length);
    const stride = Math.max(1, Math.floor(all.length / take));
    const seen = new Set<string>();
    for (let k = 0, n = 0; n < take && k < all.length * 2; k++) {
      const idx = all[(k * stride + Math.floor(k / take) * 7 + gi) % all.length];
      const sig = idx.join(".");
      if (seen.has(sig)) continue;
      seen.add(sig);
      n++;
      const opts = idx.map((i, ai) => g.axes[ai][i]);
      const id = `g-${g.cls}-${String(n).padStart(3, "0")}`;
      const name = opts.map((x) => x.en).join(", ");
      const nameBn = opts.map((x) => x.bn).join(" · ");
      const draw = (p: { f: number; v: number }) => g.draw(opts, g.cls === "vessel" ? MATS[p.v % MATS.length] : g.cls === "lamp" ? MATS[(p.v + 1) % 4] : ["#c9a064", "#8a5a38", "#a7b0b8", "#c9573b", "#4a78b8"][(p.v + n) % 5], p.v);
      const fit = GRIPS[id]?.fit ?? 1;
      const fitted: PropDef["draw"] = fit === 1 ? draw : (p) => <g transform={`scale(${fit})`}>{draw(p)}</g>;
      defs.push({ id, cat: g.cat, bn: `${g.bn}: ${nameBn}`, en: `${g.en}: ${name}`, draw: fitted, held: g.held, ref: `parametric ${g.cls} family` });
      meta.push({ id, cls: g.cls, bn: g.bn + ": " + nameBn, en: g.en + ": " + name, cat: g.cat, size: g.size, cm: g.cm, axes: opts.map((x) => x.id), signature: `${g.cls}:${sig}`, held: !!g.held, variants: 4, gen: gi });
    }
  });
  return { defs, meta, spaceSize: space };
}
let G: ReturnType<typeof buildGenProps> | null = null;
export const GEN_PROPS = () => (G ??= buildGenProps());
