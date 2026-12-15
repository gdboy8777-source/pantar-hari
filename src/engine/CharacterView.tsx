import type { CharSpec } from "./types";
import React from "react";
import type { Hand, Pt, PropKind } from "./types";
import type { ActorFrame } from "./perform";
import { MOUTH_REST_POS, PROP_INFO, TORSO } from "./skeleton";
import { lerp, lerpPt, shade } from "./math";
import { faceShiftX, headXY, shoulderAt, solveArms, solveLegs } from "./rig";
import { INK } from "./furniture";
import { ActPropArt } from "../bd/actProps";
import { shade as sh2 } from "./math";
import { RESTS } from "../bd2/seating";
import { UmbrellaOpen, UmbrellaClosed, aimUmbrella, pickUmbrellaVariant } from "../bd2/umbrella";

const SW = 5;
const SKIRT_OUTFITS = new Set(["lungi-genji", "lungi-shirt", "saree", "frock"]);
const LONG_TOP = new Set(["panjabi", "salwar", "uniform-girl"]);

// ───────────────────────── face ─────────────────────────
const Eye: React.FC<{ id: string; side: -1 | 1; skin: string; lid: number; px: number; py: number; glasses: boolean; lashes: boolean; cheek: number }> = ({ id, side, skin, lid, px, py, glasses, lashes, cheek }) => {
  const rx = 19;
  const ry = 22;
  const L = Math.max(-0.2, Math.min(1, lid));
  const lidY = -ry + 2 * ry * L;
  const clip = `eye-${id}-${side}`;
  return (
    <g transform={`translate(${side * 40},-2)`}>
      <clipPath id={clip}>
        <ellipse rx={rx} ry={ry} />
      </clipPath>
      <ellipse rx={rx} ry={ry} fill="#fffdf6" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={px} cy={py} r={11.5} fill={INK} />
        <circle cx={px + 3.5} cy={py - 4.5} r={3.6} fill="#fff" />
        {L > 0.01 && <rect x={-rx - 3} y={-ry - 3} width={rx * 2 + 6} height={lidY + ry + 3} fill={skin} />}
        {cheek > 0.05 && <ellipse cx={0} cy={ry + 3 - cheek * 11} rx={rx + 6} ry={cheek * 11 + 0.01} fill={skin} />}
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={4} />
      {L > 0.04 && <path d={`M ${-rx},${lidY} Q 0,${lidY + 3} ${rx},${lidY}`} stroke={INK} strokeWidth={4} fill="none" />}
      {lashes && <path d={`M ${side * 16},-15 l ${side * 10},-8 M ${side * 19},-8 l ${side * 10},-3`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />}
      {glasses && <circle r={29} fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth={3.5} />}
    </g>
  );
};

/** continuous mouth: smile/frown curve + skew + width + round opening; visemes while speaking; jaw chew */
const Headwear: React.FC<{ look: NonNullable<CharSpec["look"]> }> = ({ look }) => {
  const c = look.headwearCol;
  const d = (k: number) => sh2(c, k);
  switch (look.headwear) {
    case "topi":
      return (
        <g>
          <path d="M -92,2 C -92,-70 92,-70 92,2 Q 0,22 -92,2 Z" fill={c} stroke={INK} strokeWidth={5} />
          {[-60, -30, 0, 30, 60].map((x) => <path key={x} d={`M ${x},-4 q 0,-30 ${x * 0.2},-52`} stroke={d(-30)} strokeOpacity={0.6} strokeWidth={3} fill="none" />)}
          <path d="M -90,4 Q 0,24 90,4" stroke={INK} strokeWidth={4} fill="none" />
        </g>
      );
    case "cap":
      return (
        <g>
          <path d="M -100,-2 C -104,-104 104,-104 100,-2 Z" fill={c} stroke={INK} strokeWidth={5} />
          <path d="M 40,-8 Q 120,-14 124,8 Q 80,10 40,2 Z" fill={d(-24)} stroke={INK} strokeWidth={4.5} />
          <circle cx={0} cy={-98} r={6} fill={d(-30)} stroke={INK} strokeWidth={3} />
        </g>
      );
    case "tokai":
      return (
        <g>
          <path d="M -170,2 L 0,-150 L 170,2 Q 0,26 -170,2 Z" fill={c} stroke={INK} strokeWidth={5} />
          {[-110, -70, -30, 30, 70, 110].map((x) => <line key={x} x1={x * 0.18} y1={-140} x2={x} y2={6} stroke={d(-34)} strokeOpacity={0.7} strokeWidth={3} />)}
          <path d="M -150,-6 Q 0,18 150,-6" stroke={INK} strokeOpacity={0.5} strokeWidth={3} fill="none" />
        </g>
      );
    case "pagri":
      return (
        <g>
          {[0, 1, 2].map((i) => <path key={i} d={`M -96,${-6 - i * 26} Q 0,${-36 - i * 26} 96,${-6 - i * 26} Q 0,${12 - i * 26} -96,${-6 - i * 26} Z`} fill={i % 2 ? d(-18) : c} stroke={INK} strokeWidth={4.5} />)}
          <path d="M 70,-30 q 40,10 36,50 l -14,-4 q 2,-26 -28,-34 Z" fill={d(-10)} stroke={INK} strokeWidth={4} />
        </g>
      );
    case "beanie":
      return (
        <g>
          <path d="M -100,-2 C -104,-96 104,-96 100,-2 Z" fill={c} stroke={INK} strokeWidth={5} />
          <rect x={-102} y={-14} width={204} height={22} rx={8} fill={d(-20)} stroke={INK} strokeWidth={4.5} />
          {[-70, -40, -10, 20, 50, 80].map((x) => <line key={x} x1={x} y1={-12} x2={x} y2={6} stroke={INK} strokeOpacity={0.4} strokeWidth={2.4} />)}
          <circle cx={0} cy={-100} r={13} fill={d(14)} stroke={INK} strokeWidth={4} />
        </g>
      );
    case "helmet":
      return (
        <g>
          <path d="M -104,0 C -108,-110 108,-110 104,0 Z" fill={c} stroke={INK} strokeWidth={5} />
          <path d="M 0,-104 V -4" stroke={INK} strokeOpacity={0.5} strokeWidth={4} />
          <rect x={-108} y={-8} width={216} height={14} rx={6} fill={d(-24)} stroke={INK} strokeWidth={4} />
        </g>
      );
    case "scarf":
      return (
        <g>
          <path d="M -102,10 C -110,-92 110,-92 102,10 Q 60,-30 0,-30 Q -60,-30 -102,10 Z" fill={c} stroke={INK} strokeWidth={5} opacity={0.96} />
          <path d="M 80,0 q 30,30 14,92 l -22,-6 q 8,-44 -8,-72 Z" fill={d(-12)} stroke={INK} strokeWidth={4} />
        </g>
      );
    default:
      return null;
  }
};

const Mouth: React.FC<{ a: ActorFrame; f: number }> = ({ a, f }) => {
  const dark = "#5a2330";
  const line = { stroke: INK, strokeWidth: 4.5, fill: "none", strokeLinecap: "round" as const };
  const { fc, mouth, laugh, chew } = a;
  const jaw = chew * 5 + a.swallow * 2;
  if (laugh && !mouth.speaking) {
    const o = 12 + Math.abs(Math.sin(f * 0.9)) * 10;
    const cav = `M -28,-4 Q 0,${o + 14} 28,-4 Q 0,-10 -28,-4 Z`;
    const bottom = o / 2 + 5; // lowest point of the cavity at x=0
    const cid = `lm-${a.id}`;
    return (
      <g>
        <clipPath id={cid}>
          <path d={cav} />
        </clipPath>
        <path d={cav} fill={dark} />
        <g clipPath={`url(#${cid})`}>
          <ellipse cy={bottom - 1} rx={15} ry={Math.max(4, bottom * 0.55)} fill="#e0707f" />
          <path d={`M -9,${bottom - 4} Q 0,${bottom - 8} 9,${bottom - 4}`} stroke="#b84a5c" strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>
        <path d="M -21,-3 Q 0,-8 21,-3 L 19,4 Q 0,0 -19,4 Z" fill="#fffdf6" />
        <path d={cav} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  }
  if (!mouth.speaking) {
    const w = 22 * fc.mouthW;
    if (fc.o > 0.5) return <ellipse cy={jaw} rx={10 + fc.o * 1} ry={13 * fc.o} fill={dark} stroke={INK} strokeWidth={4} />;
    const sk = fc.skew * 7;
    const cy = fc.smile * 22 + jaw;
    const ey = -fc.smile * 4;
    return (
      <g>
        {fc.o > 0.08 && <ellipse cy={4 + jaw} rx={8} ry={fc.o * 12} fill={dark} stroke={INK} strokeWidth={3.5} />}
        <path d={`M ${-w},${ey - sk + jaw} Q 0,${cy} ${w},${ey + sk + jaw}`} {...line} />
        {chew > 0.2 && <path d={`M ${-w * 0.6},${jaw + 2} Q 0,${jaw + 7} ${w * 0.6},${jaw + 2}`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.5} />}
      </g>
    );
  }
  const open = 0.85 + fc.o * 0.3;
  switch (mouth.shape) {
    case "A": {
      const cid = `am-${a.id}`;
      return (
        <g transform={`scale(1,${open})`}>
          <clipPath id={cid}>
            <ellipse rx={17} ry={15} />
          </clipPath>
          <ellipse rx={17} ry={15} fill={dark} />
          <g clipPath={`url(#${cid})`}>
            <ellipse cy={10} rx={11} ry={6} fill="#e0707f" />
          </g>
          <ellipse rx={17} ry={15} fill="none" stroke={INK} strokeWidth={4} />
        </g>
      );
    }
    case "O":
      return <ellipse rx={10} ry={12 * open} fill={dark} stroke={INK} strokeWidth={4} />;
    case "E":
      return <path d="M -22,0 Q 0,14 22,0 Q 0,-4 -22,0 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
    case "teeth":
      return (
        <g>
          <path d="M -21,-2 Q 0,18 21,-2 Q 0,-6 -21,-2 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -15,-1 Q 0,-4 15,-1 L 13,4 Q 0,2 -13,4 Z" fill="#fffdf6" />
        </g>
      );
    default:
      return <path d={`M -13,2 Q 0,${8 + fc.smile * 8} 13,2`} {...line} />;
  }
};

const CAP = "M -104,-6 C -112,-128 112,-128 104,-6 C 92,-52 44,-84 0,-82 C -44,-84 -92,-52 -104,-6 Z";
const FRINGE = "M -104,-6 C -112,-128 112,-128 104,-6 C 96,-34 70,-52 40,-50 C 20,-64 -20,-64 -40,-50 C -70,-52 -96,-34 -104,-6 Z";

export const HairBack: React.FC<{ a: ActorFrame }> = ({ a }) => {
  const { spec } = a;
  const c = spec.hairColor;
  switch (spec.hair) {
    case "bun":
      return <circle cx={-6} cy={-116} r={36} fill={c} stroke={INK} strokeWidth={SW} />;
    case "long":
      return <path d="M -108,-20 Q -122,100 -96,180 L 96,180 Q 122,100 108,-20 Z" fill={c} stroke={INK} strokeWidth={SW} />;
    case "braid":
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              {[0, 1, 2, 3, 4].map((i) => (
                <ellipse key={i} cx={s * (96 + i * 3)} cy={30 + i * 32} rx={17} ry={20} fill={c} stroke={INK} strokeWidth={4} />
              ))}
              <path d={`M ${s * 100},166 l ${s * 4},34`} stroke={spec.ribbon ?? "#d9503f"} strokeWidth={9} strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    case "twin":
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={s * 112} cy={-44} r={32} fill={c} stroke={INK} strokeWidth={SW} />
              <circle cx={s * 100} cy={-66} r={12} fill={spec.ribbon ?? "#d9503f"} stroke={INK} strokeWidth={3} />
            </g>
          ))}
        </g>
      );
    case "hijab":
    case "ghomta": {
      const cloth = spec.hair === "ghomta" ? spec.bottom : spec.hairColor;
      return <path d="M -120,-10 Q -130,-150 0,-150 Q 130,-150 120,-10 Q 128,70 112,150 L -112,150 Q -128,70 -120,-10 Z" fill={cloth} stroke={INK} strokeWidth={SW} />;
    }
    default:
      return null;
  }
};

const HairFront: React.FC<{ a: ActorFrame }> = ({ a }) => {
  const { spec } = a;
  const c = spec.hairColor;
  switch (spec.hair) {
    case "short":
    case "long":
    case "bun":
    case "braid":
      return <path d={spec.age === "child" ? FRINGE : CAP} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
    case "twin":
    case "crop":
      return <path d={FRINGE} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
    case "bald":
      return (
        <g>
          <path d="M -104,-10 q -10,-26 6,-42 q 8,18 4,44 Z M 104,-10 q 10,-26 -6,-42 q -8,18 -4,44 Z" fill={c} stroke={INK} strokeWidth={3.5} />
        </g>
      );
    case "tupi":
      return (
        <g>
          <path d="M -100,-44 C -106,-98 -60,-116 0,-116 C 60,-116 106,-98 100,-44 C 70,-62 -70,-62 -100,-44 Z" fill="#f6f1e4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <g stroke={INK} strokeOpacity={0.4} strokeWidth={2.5} fill="none">
            {[-60, -30, 0, 30, 60].map((x) => (
              <path key={x} d={`M ${x},-108 q ${x * 0.12},16 ${x * 0.24},40`} />
            ))}
            <path d="M -94,-64 Q 0,-80 94,-64" />
          </g>
          <path d="M -101,-32 q 2,-8 8,-13 M 101,-32 q -2,-8 -8,-13" stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case "gamchha-head":
      return (
        <g>
          <path d={CAP} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -104,-68 Q 0,-102 104,-68 L 102,-42 Q 0,-74 -102,-42 Z" fill={spec.accent} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -86,-69 l 6,24 M -48,-79 l 5,26 M -10,-83 l 3,26 M 30,-81 l 3,26 M 68,-74 l 4,26" stroke="#fff3df" strokeWidth={3} opacity={0.7} />
          <path d="M 96,-54 l 26,12 l -6,16 Z" fill={spec.accent} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      );
    case "hijab":
    case "ghomta": {
      const cloth = spec.hair === "ghomta" ? spec.bottom : spec.hairColor;
      return (
        <g>
          <path
            fillRule="evenodd"
            d="M -124,0 A 124,132 0 1 1 124,0 A 124,132 0 1 1 -124,0 Z M -78,8 A 80,92 0 1 0 78,8 A 80,92 0 1 0 -78,8 Z"
            fill={cloth}
            stroke={INK}
            strokeWidth={SW}
          />
          <path d="M -80,-60 Q 0,-96 80,-60" stroke={shade(cloth.startsWith("#") ? cloth : "#888888", -40)} strokeWidth={3} fill="none" opacity={0.7} />
        </g>
      );
    }
    default:
      return null;
  }
};

export const Head: React.FC<{ a: ActorFrame; f: number }> = ({ a, f }) => {
  const { spec } = a;
  const rx = 100;
  const ry = 106;
  const fx = faceShiftX(a.turn, spec);
  const fy = a.eye.y * 8;
  const px = a.eye.x * 8.5;
  const py = a.eye.y * 9;
  const lidL = a.fc.lidL + a.blink * (1 - a.fc.lidL);
  const lidR = a.fc.lidR + a.blink * (1 - a.fc.lidR);
  const brow = spec.hair === "hijab" || spec.hair === "ghomta" ? "#2b1d33" : spec.hairColor;
  const lashes = spec.gender === "f" && spec.age !== "child";
  const covered = spec.hair === "hijab" || spec.hair === "ghomta";
  const hasBeard = spec.beard !== "none";
  const clipId = `head-${a.id}`;
  return (
    <g>
      {!covered && (
        <g>
          <ellipse cx={-rx + 4} cy={8} rx={16} ry={20} fill={spec.skin} stroke={INK} strokeWidth={SW} />
          <ellipse cx={rx - 4} cy={8} rx={16} ry={20} fill={spec.skin} stroke={INK} strokeWidth={SW} />
        </g>
      )}
      <clipPath id={clipId}>
        <ellipse rx={rx} ry={ry} />
      </clipPath>
      <ellipse rx={rx} ry={ry} fill={spec.skin} />
      <g clipPath={`url(#${clipId})`}>
        <ellipse rx={rx} ry={ry} fill={shade(spec.skin, -34)} opacity={0.5} />
        <ellipse cx={15} cy={-8} rx={rx} ry={ry} fill={spec.skin} />
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={SW} />
      {(spec.beard === "beard" || spec.beard === "stubble") && (
        <g>
          <clipPath id={`bd-${a.id}`}>
            {spec.beard === "beard" ? <ellipse cx={0} cy={16} rx={101} ry={122} /> : <ellipse rx={rx - 2} ry={ry - 2} />}
          </clipPath>
          <g clipPath={`url(#bd-${a.id})`}>
            {spec.beard === "beard" ? (
              <>
                {/* beard mass: sideburns from the ears, hugging the jaw, tapering up to the lip */}
                <path d={`M -130,22 L -99,30 C -97,62 -68,78 ${-34 + fx * 0.3},74 Q ${fx * 0.4},64 ${34 + fx * 0.3},74 C 68,78 97,62 99,30 L 130,22 L 130,170 L -130,170 Z`} fill={spec.beardColor} />
                <path d="M -70,92 q 8,18 20,26 M 70,92 q -8,18 -20,26 M -20,112 q 4,10 0,18 M 22,112 q -4,10 0,18" stroke={INK} strokeOpacity={0.28} strokeWidth={3} fill="none" strokeLinecap="round" />
              </>
            ) : (
              <path d={`M -130,30 C -96,56 -70,78 ${fx * 0.4},80 C 70,78 96,56 130,30 L 130,170 L -130,170 Z`} fill={INK} opacity={0.18} />
            )}
          </g>
          {spec.beard === "beard" && (
            <g>
              <g clipPath={`url(#bd-${a.id})`}>
                <path d={`M -99,30 C -97,62 -68,78 ${-34 + fx * 0.3},74 Q ${fx * 0.4},64 ${34 + fx * 0.3},74 C 68,78 97,62 99,30`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinejoin="round" />
              </g>
              <clipPath id={`bdl-${a.id}`}>
                <rect x={-140} y={26} width={280} height={160} />
              </clipPath>
              <g clipPath={`url(#bdl-${a.id})`}>
                <ellipse cx={0} cy={16} rx={101} ry={122} fill="none" stroke={INK} strokeWidth={SW} />
              </g>
            </g>
          )}
        </g>
      )}
      <g clipPath={`url(#${clipId})`}>
        <g transform={`translate(${fx},${fy})`}>
          <circle cx={-62} cy={38} r={19} fill="#e8788a" opacity={a.fc.blush} />
          <circle cx={62} cy={38} r={19} fill="#e8788a" opacity={a.fc.blush} />
        </g>
      </g>
      <g transform={`translate(${fx},${fy})`}>
        {spec.wrinkles && (
          <g stroke={INK} strokeWidth={2.5} opacity={0.5} fill="none" strokeLinecap="round">
            <path d="M -48,-72 Q 0,-82 48,-72" />
            <path d="M -66,-8 l -14,-6 M -66,2 l -16,2" />
            <path d="M 66,-8 l 14,-6 M 66,2 l 16,2" />
            <path d="M -34,60 q -6,12 0,24 M 34,60 q 6,12 0,24" />
          </g>
        )}
        <g transform={`translate(-40 6) scale(${spec.look?.eyeS ?? 1}) translate(40 -6)`}><Eye id={a.id} side={-1} skin={spec.skin} lid={lidL} px={px + 0.8} py={py} glasses={spec.glasses} lashes={lashes} cheek={a.fc.cheek} /></g>
        <g transform={`translate(40 6) scale(${spec.look?.eyeS ?? 1}) translate(-40 -6)`}><Eye id={a.id} side={1} skin={spec.skin} lid={lidR} px={px - 0.8} py={py} glasses={spec.glasses} lashes={lashes} cheek={a.fc.cheek} /></g>
        {spec.glasses && <path d="M -11,-4 Q 0,-12 11,-4" stroke={INK} strokeWidth={3.5} fill="none" />}
        <g transform={`translate(-40,${-46 + a.fc.browLy}) rotate(${-a.fc.browLa})`}>
          <path d="M -19,2 Q 0,-8 19,0" stroke={brow} strokeWidth={(spec.age === "child" ? 5.5 : 7) * (spec.look?.browT ?? 1)} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(40,${-46 + a.fc.browRy}) rotate(${a.fc.browRa})`}>
          <path d="M -19,0 Q 0,-8 19,2" stroke={brow} strokeWidth={spec.age === "child" ? 5.5 : 7} fill="none" strokeLinecap="round" />
        </g>
        <path d={`M ${a.turn * 4},12 Q ${a.turn * 4 - 9 * (spec.look?.noseS ?? 1)},${12 + 20 * (spec.look?.noseS ?? 1)} ${a.turn * 4 + 5 * (spec.look?.noseS ?? 1)},${14 + 20 * (spec.look?.noseS ?? 1)}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        {hasBeard && spec.beard !== "stubble" && (
          <g>
            {spec.beard === "beard" && <ellipse cx={0} cy={MOUTH_REST_POS + 8} rx={36} ry={27} fill={spec.skin} stroke={INK} strokeWidth={3} />}
            <path d={spec.beard === "beard" ? "M -32,52 Q -15,40 0,48 Q 15,40 32,52 Q 15,60 0,55 Q -15,60 -32,52 Z" : "M -30,52 Q -14,40 0,48 Q 14,40 30,52 Q 14,58 0,53 Q -14,58 -30,52 Z"} fill={spec.beard === "beard" ? spec.beardColor : spec.hairColor} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          </g>
        )}
        <g transform={`translate(0,${MOUTH_REST_POS})`}>
          <Mouth a={a} f={f} />
        </g>
      </g>
      <HairFront a={a} />
    </g>
  );
};

// ───────────────────────── props ─────────────────────────
export const PropArt: React.FC<{ kind: PropKind; lit?: boolean; f: number; floorDy: number }> = ({ kind, lit, f, floorDy }) => {
  switch (kind) {
    case "cup":
      return (
        <g transform="translate(0,-22)">
          <path d="M -13,0 L 13,0 L 10,32 L -10,32 Z" fill="#eef4f6" fillOpacity={0.9} stroke={INK} strokeWidth={3.5} />
          <path d="M -11,6 L 11,6 L 10,14 L -10,14 Z" fill="#b5632f" />
          <path d="M 12,8 q 14,2 0,14" fill="none" stroke={INK} strokeWidth={3} />
          <g fill="#fff" opacity={0.6}>
            <circle cx={-2 + Math.sin(f / 5) * 3} cy={-10} r={4} />
            <circle cx={3 + Math.sin(f / 4) * 3} cy={-20 - ((f % 20) / 20) * 6} r={3} />
          </g>
        </g>
      );
    case "money":
      return (
        <g transform="translate(0,-14) rotate(-12)">
          <rect x={-20} y={-11} width={38} height={22} rx={2} fill="#9fd19a" stroke={INK} strokeWidth={3} />
          <rect x={-14} y={-16} width={38} height={22} rx={2} fill="#b6e0b0" stroke={INK} strokeWidth={3} />
          <circle cx={5} cy={-5} r={5} fill="none" stroke={INK} strokeWidth={2} />
        </g>
      );
    case "stick":
    case "umbrella":
    case "bat": {
      const len = Math.max(60, floorDy + 6);
      if (kind === "umbrella") {
        // scene / loose prop: the canonical closed umbrella (never a second drawing)
        return <UmbrellaClosed len={Math.max(180, Math.min(260, len))} />;
      }
      if (kind === "bat") {
        return (
          <g>
            <path d={`M -4,-24 L 4,-24 L 4,${len * 0.35} L 12,${len * 0.4} L 12,${len} L -12,${len} L -12,${len * 0.4} L -4,${len * 0.35} Z`} fill="#d6b27a" stroke={INK} strokeWidth={3.5} />
          </g>
        );
      }
      return (
        <g>
          <path d="M 0,-4 L 0,-22 Q 0,-36 14,-36 Q 24,-36 24,-26" fill="none" stroke="#7a4d2e" strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={-6} x2={0} y2={len} stroke="#8a5a38" strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={-6} x2={0} y2={len} stroke={INK} strokeWidth={2} strokeOpacity={0.4} />
        </g>
      );
    }
    case "oar": {
      const len = Math.max(80, floorDy);
      return (
        <g>
          <line x1={0} y1={-130} x2={0} y2={len + 20} stroke="#8a5a38" strokeWidth={9} strokeLinecap="round" />
          <rect x={-18} y={len - 70} width={36} height={96} rx={8} fill="#a4713f" stroke={INK} strokeWidth={4} />
          <rect x={-12} y={-142} width={24} height={14} rx={5} fill="#6b3e3a" stroke={INK} strokeWidth={3} />
        </g>
      );
    }
    case "bag":
      return (
        <g transform="translate(0,6)">
          <path d="M -10,0 Q -10,-26 0,-26 Q 10,-26 10,0" fill="none" stroke={INK} strokeWidth={4} />
          <path d="M -30,0 L 30,0 L 24,64 L -24,64 Z" fill="#f4efe4" stroke={INK} strokeWidth={4} />
          <circle cx={-6} cy={34} r={14} fill="#d9503f" stroke={INK} strokeWidth={3} />
          <path d="M 4,28 q 12,-6 16,6 q -6,10 -16,4 Z" fill="#3f9a4a" stroke={INK} strokeWidth={3} />
        </g>
      );
    case "basket":
      return (
        <g transform="translate(0,4)">
          <path d="M -34,18 Q 0,-52 34,18" fill="none" stroke="#7a4d2e" strokeWidth={6} />
          <circle cx={-12} cy={22} r={11} fill="#d9503f" stroke={INK} strokeWidth={3} />
          <circle cx={10} cy={20} r={12} fill="#3f9a4a" stroke={INK} strokeWidth={3} />
          <path d="M -40,26 L 40,26 L 30,76 L -30,76 Z" fill="#c9a064" stroke={INK} strokeWidth={4} />
          <path d="M -36,40 H 36 M -33,54 H 33 M -30,66 H 30" stroke={INK} strokeOpacity={0.3} strokeWidth={2.5} />
        </g>
      );
    case "phone":
      return (
        <g transform="translate(0,-26) rotate(-8)">
          <rect x={-12} y={-20} width={24} height={42} rx={5} fill="#2a2630" stroke={INK} strokeWidth={3.5} />
          <rect x={-9} y={-16} width={18} height={32} rx={2} fill="#9fd0f0" />
        </g>
      );
    case "candle":
      return (
        <g transform="translate(0,-8)">
          <rect x={-6} y={-34} width={12} height={36} rx={3} fill="#fff3df" stroke={INK} strokeWidth={3.5} />
          {lit && (
            <g>
              <ellipse cx={0} cy={-48 + Math.sin(f / 2.5) * 1.5} rx={6} ry={12} fill="#ffb347" stroke={INK} strokeWidth={2.5} />
              <ellipse cx={0} cy={-46} rx={2.5} ry={6} fill="#fff3b0" />
            </g>
          )}
        </g>
      );
    case "fish":
      return (
        <g transform="translate(0,6)">
          <line x1={0} y1={0} x2={0} y2={30} stroke={INK} strokeWidth={3} />
          <g transform="translate(0,64) rotate(90)">
            <path d="M -40,0 Q -8,-22 36,-4 Q -8,20 -40,0 Z" fill="#cfd8de" stroke={INK} strokeWidth={3.5} />
            <path d="M 36,-4 L 54,-16 L 50,0 L 54,14 Z" fill="#aab6bf" stroke={INK} strokeWidth={3} />
          </g>
        </g>
      );
    case "book":
      return (
        <g transform="translate(0,-18) rotate(-8)">
          <rect x={-16} y={-22} width={32} height={42} rx={3} fill="#3b6ea5" stroke={INK} strokeWidth={3.5} />
          <rect x={-12} y={-18} width={24} height={8} fill="#fff3df" opacity={0.8} />
        </g>
      );
    case "towel":
      return (
        <g transform={`translate(0,6) rotate(${Math.sin(f / 7) * 3})`}>
          <path d="M -14,0 L 14,0 L 20,78 L -20,78 Z" fill="#d9503f" stroke={INK} strokeWidth={3.5} />
          <path d="M -17,16 H 17 M -18,34 H 18 M -19,52 H 19 M -5,0 V 78 M 6,0 V 78" stroke="#fff3df" strokeWidth={2.6} opacity={0.85} />
        </g>
      );
    case "plate":
      return (
        <g transform="translate(0,-8)">
          <ellipse cx={0} cy={0} rx={46} ry={10} fill="#f6efe2" stroke={INK} strokeWidth={4} />
          {[-24, -8, 8, 24].map((x, i) => (
            <ellipse key={x} cx={x} cy={-7 - (i % 2) * 3} rx={13} ry={7} fill={i % 2 ? "#e8d3a0" : "#f1e4c0"} stroke={INK} strokeWidth={2.8} />
          ))}
          <path d="M -26,-15 q 4,-8 0,-14 M -6,-16 q 4,-8 0,-14 M 14,-15 q 4,-8 0,-14" stroke="#fff" strokeOpacity={0.7} strokeWidth={3} fill="none" />
        </g>
      );
    case "tray":
      return (
        <g transform="translate(0,-6)">
          <ellipse cx={0} cy={0} rx={70} ry={9} fill="#c9ced2" stroke={INK} strokeWidth={4} />
          {[-30, 0, 30].map((x) => (
            <path key={x} d={`M ${x - 9},-2 L ${x + 9},-2 L ${x + 7},-26 L ${x - 7},-26 Z`} fill="#eef4f6" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      );
    case "newspaper":
      return (
        <g transform="translate(0,-8)">
          <path d="M -64,-58 L 64,-58 L 70,42 L -70,42 Z" fill="#f1e9d4" stroke={INK} strokeWidth={4} />
          <rect x={-52} y={-48} width={104} height={16} fill={INK} opacity={0.75} />
          <g stroke={INK} strokeOpacity={0.45} strokeWidth={3}>
            <path d="M -52,-20 H -4 M -52,-8 H -4 M -52,4 H -4 M -52,16 H -4 M 6,-20 H 52 M 6,-8 H 52 M 6,4 H 52" />
          </g>
          <rect x={6} y={14} width={46} height={20} fill={INK} opacity={0.25} />
        </g>
      );
    case "bowl":
      return (
        <g transform="translate(0,-6)">
          <path d="M -50,-6 Q 0,18 50,-6 L 42,22 Q 0,36 -42,22 Z" fill="#c9a064" stroke={INK} strokeWidth={4.5} />
          <ellipse cx={0} cy={-6} rx={50} ry={11} fill="#5d9a4a" stroke={INK} strokeWidth={4} />
          {[-30, -12, 8, 28, -4].map((x, i) => (
            <circle key={x} cx={x} cy={-8 + (i % 2) * 3} r={6} fill={i % 2 ? "#8fca6a" : "#6fb04f"} stroke={INK} strokeWidth={2} />
          ))}
        </g>
      );
    case "notebook":
      return (
        <g>
          <rect x={-36} y={-78} width={72} height={84} rx={4} fill="#fff8e6" stroke={INK} strokeWidth={4} />
          <rect x={-36} y={-78} width={10} height={84} rx={3} fill="#3b6ea5" stroke={INK} strokeWidth={3} />
          <path d="M -18,-62 H 28 M -18,-50 H 28 M -18,-38 H 28 M -18,-26 H 28 M -18,-14 H 28 M -18,-2 H 28" stroke="#9fb7d6" strokeWidth={2} />
        </g>
      );
    case "pen":
      return (
        <g>
          <path d="M 12,-34 L -9,26" stroke="#2f7f7a" strokeWidth={7} strokeLinecap="round" />
          <path d="M 12,-34 L 8,-22" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <circle cx={-9} cy={26} r={2.6} fill={INK} />
        </g>
      );
    default:
      return null;
  }
};

// ───────────────────────── limbs ─────────────────────────
const Limb: React.FC<{ a: Pt; j: Pt; e: Pt; w: number; c1: string; c2: string }> = ({ a, j, e, w, c1, c2 }) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <polyline points={`${a.x},${a.y} ${j.x},${j.y} ${e.x},${e.y}`} stroke={INK} strokeWidth={w + 7} />
    <line x1={a.x} y1={a.y} x2={j.x} y2={j.y} stroke={c1} strokeWidth={w} />
    <line x1={j.x} y1={j.y} x2={e.x} y2={e.y} stroke={c2} strokeWidth={w} />
  </g>
);

// ───────────────────────── character ─────────────────────────
export const CharacterView: React.FC<{ a: ActorFrame; f: number }> = ({ a, f }) => {
  if (!a.visible) return null;
  const { spec, d } = a;
  const P = a.P;
  const bt = a.bodyTurn;
  const px = a.px;
  const shL = shoulderAt(d, -1, P, bt, a.lean);
  const shR = shoulderAt(d, 1, P, bt, a.lean);
  const shY = shL.y;
  const hipY = -P + 8;
  const skin = spec.skin;
  const outfit = spec.outfit;
  const isSkirt = SKIRT_OUTFITS.has(outfit);
  const longTop = LONG_TOP.has(outfit);
  const pantColor = isSkirt ? skin : spec.bottom;
  const toeFace = a.sit > 0.5 ? a.sitFace : a.face;

  // legs: IK to planted world-space feet (see engine/nav.ts footsteps)
  const legs = solveLegs({ d, px, P, sit: a.sit, sitFace: a.sitFace, face: a.face, feet: a.feet }).map((l) => ({ S: l.S, hip: l.hip, knee: l.knee, foot: l.foot }));

  const shoe = spec.footwear === "shoes" ? "#3a2f40" : spec.footwear === "sandal" ? skin : skin;
  const strap = spec.footwear === "sandal" ? "#d9503f" : INK;

  // garment (skirt-like). Standing: a flared skirt from waist to hem.
  // Sitting: the SAME cloth morphs (continuously with `a.sit`) into a drape that covers the lap/thighs,
  // folds over the knees and hangs down the shins – so nothing ever slides away and exposes bare skin.
  const hemFrac = outfit === "saree" ? 0.9 : outfit === "frock" ? 0.04 : outfit === "lungi-genji" || outfit === "lungi-shirt" ? 0.6 : outfit === "panjabi" ? 0.1 : outfit === "salwar" || outfit === "uniform-girl" ? 0.0 : null;
  let garment: React.ReactNode = null;
  if (hemFrac !== null) {
    const lL = legs[0];
    const lR = legs[1];
    const sitK = Math.max(0, Math.min(1, a.sit));
    const hl = lerpPt(lL.knee, lL.foot, hemFrac);
    const hr = lerpPt(lR.knee, lR.foot, hemFrac);
    const flare = (outfit === "frock" ? 34 : outfit === "saree" ? 24 : 18) + Math.abs(Math.sin(a.walk)) * (a.moving ? 8 : 0);
    const wL = { x: px - 36 * d.w, y: -P - 6 };
    const wR = { x: px + 36 * d.w, y: -P - 6 };
    const midY = (wL.y + (hl.y + hr.y) / 2) / 2;
    const color = outfit === "saree" ? spec.bottom : longTop || outfit === "frock" ? spec.top : spec.bottom;

    type Cub = { p0: Pt; c1: Pt; c2: Pt; p3: Pt };
    const q2c = (p0: Pt, q: Pt, p3: Pt): Cub => ({
      p0,
      c1: { x: p0.x + ((q.x - p0.x) * 2) / 3, y: p0.y + ((q.y - p0.y) * 2) / 3 },
      c2: { x: p3.x + ((q.x - p3.x) * 2) / 3, y: p3.y + ((q.y - p3.y) * 2) / 3 },
      p3,
    });
    const rev = (c: Cub): Cub => ({ p0: c.p3, c1: c.c2, c2: c.c1, p3: c.p0 });
    const mixP = (p: Pt, q: Pt): Pt => ({ x: lerp(p.x, q.x, sitK), y: lerp(p.y, q.y, sitK) });
    const mixC = (c: Cub, s: Cub): Cub => ({ p0: mixP(c.p0, s.p0), c1: mixP(c.c1, s.c1), c2: mixP(c.c2, s.c2), p3: mixP(c.p3, s.p3) });

    // standing skirt (right curve waist→hem, left curve hem→waist).
    // The silhouette is stretched so it ALWAYS covers both knees and both shins (lifted leg, stride, knee pushed out…).
    const KNEE_PAD = 19; // leg half-width + outline
    const kxMax = Math.max(lL.knee.x, lR.knee.x) + KNEE_PAD;
    const kxMin = Math.min(lL.knee.x, lR.knee.x) - KNEE_PAD;
    const kyMid = (lL.knee.y + lR.knee.y) / 2;
    const hemR0 = { x: Math.max(hr.x, hl.x) + flare, y: hr.y };
    const hemL0 = { x: Math.min(hr.x, hl.x) - flare, y: hl.y };
    // quadratic control so that the curve passes at least through the padded knee
    const qR = { x: Math.max(wR.x + flare * 0.7, 2 * kxMax - (wR.x + hemR0.x) / 2), y: midY };
    const qL = { x: Math.min(wL.x - flare * 0.7, 2 * kxMin - (wL.x + hemL0.x) / 2), y: midY };
    if (kyMid > midY) { qR.y = (midY + kyMid) / 2; qL.y = (midY + kyMid) / 2; }
    const standR = q2c(wR, qR, hemR0);
    const standL = q2c(hemL0, qL, wL);

    let Rc = standR;
    let Lc = standL;
    if (sitK > 0.001) {
      // seated drape, built from the real (IK) knees/feet so it always follows the legs
      const t = a.sitFace;
      // use BOTH legs: the cloth must reach the front-most knee/shin and the back-most shin
      const knees = [lL.knee, lR.knee];
      const hems = [hl, hr];
      const fwd = (p: Pt) => p.x * t;
      const kF = knees.reduce((m, k) => (fwd(k) > fwd(m) ? k : m));
      const hF = hems.reduce((m, k) => (fwd(k) > fwd(m) ? k : m));
      const hB = hems.reduce((m, k) => (fwd(k) < fwd(m) ? k : m));
      const kLow = Math.max(lL.knee.y, lR.knee.y);
      const kHigh = Math.min(lL.knee.y, lR.knee.y, -P);
      const fl = 8 + (outfit === "frock" ? 8 : 0);
      const wFront = t > 0 ? wR : wL;
      const wBack = t > 0 ? wL : wR;
      const hemY = Math.max(hF.y, hB.y, kLow + 16);
      const hemF = { x: hF.x + t * (18 + fl * 0.5), y: hemY };
      const hemB = { x: hB.x - t * 16, y: hemY };
      const front: Cub = {
        p0: wFront,
        c1: { x: lerp(px, kF.x, 0.55), y: -P - 24 },
        c2: { x: kF.x + t * (16 + fl), y: kHigh - 24 },
        p3: hemF,
      };
      const back: Cub = {
        p0: hemB,
        c1: { x: hemB.x - t * 2, y: kLow + 26 },
        c2: { x: px - t * (52 * d.w), y: -P + 26 },
        p3: wBack,
      };
      const sRc = t > 0 ? front : rev(back);
      const sLc = t > 0 ? back : rev(front);
      Rc = mixC(standR, sRc);
      Lc = mixC(standL, sLc);
    }
    const hemR = Rc.p3;
    const hemL = Lc.p0;
    const cp = (p: Pt) => `${p.x},${p.y}`;
    const path = `M ${cp(wL)} L ${cp(wR)} C ${cp(Rc.c1)} ${cp(Rc.c2)} ${cp(Rc.p3)} L ${cp(Lc.p0)} C ${cp(Lc.c1)} ${cp(Lc.c2)} ${cp(Lc.p3)} Z`;
    const clipG = `gm-${a.id}`;
    garment = (
      <g>
        <clipPath id={clipG}>
          <path d={path} />
        </clipPath>
        <path d={path} fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <g clipPath={`url(#${clipG})`}>
          {(outfit === "lungi-genji" || outfit === "lungi-shirt") && (
            <g stroke={spec.accent} strokeOpacity={0.55} strokeWidth={3}>
              {[0.3, 0.6].map((k) => (
                <line key={k} x1={lerp(wL.x, hemL.x, k)} y1={lerp(wL.y, hemL.y, k)} x2={lerp(wR.x, hemR.x, k)} y2={lerp(wR.y, hemR.y, k)} />
              ))}
              {[0.25, 0.5, 0.75].map((k) => (
                <line key={k} x1={lerp(wL.x, wR.x, k)} y1={wL.y + 4} x2={lerp(hemL.x, hemR.x, k)} y2={lerp(hemL.y, hemR.y, k) - 2} />
              ))}
            </g>
          )}
          {(outfit === "saree" || outfit === "frock" || longTop) && (
            <path d={`M ${hemL.x},${hemL.y - 3} L ${hemR.x},${hemR.y - 3}`} stroke={spec.accent} strokeWidth={outfit === "saree" ? 9 : 5} fill="none" opacity={outfit === "saree" ? 1 : 0.75} />
          )}
          {outfit === "saree" && (
            <path d={`M ${lerp(wL.x, hemL.x, 0.3)},${lerp(wL.y, hemL.y, 0.3)} L ${lerp(wR.x, hemR.x, 0.3)},${lerp(wR.y, hemR.y, 0.3)}`} stroke={spec.accent} strokeWidth={3} opacity={0.6} />
          )}
        </g>
        <path d={path} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {(outfit === "lungi-genji" || outfit === "lungi-shirt") && <circle cx={px + 4} cy={wL.y + 10} r={9} fill={shade(spec.bottom, -20)} stroke={INK} strokeWidth={3} />}
      </g>
    );
  }

  // torso
  const hw = 46 * d.w * (1 + d.belly * 0.12);
  const bell = d.belly * 16;
  const midY = (shY + hipY) / 2;
  const torsoPath = `M ${shL.x - 4},${shY + 2} L ${shR.x + 4},${shY + 2} Q ${shR.x + 10 + bell},${midY} ${px + hw},${hipY} L ${px - hw},${hipY} Q ${shL.x - 10 - bell},${midY} ${shL.x - 4},${shY + 2} Z`;
  const topColor = outfit === "saree" ? spec.top : spec.top;
  const sleeve = outfit === "lungi-genji" ? "none" : outfit === "panjabi" || outfit === "salwar" || outfit === "uniform-girl" || outfit === "shirt-pant" ? "full" : "short";
  const upperColor = sleeve === "none" ? skin : topColor;
  const foreColor = sleeve === "full" ? topColor : skin;

  const torso = (
    <g>
      <path d={torsoPath} fill={topColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d={`M ${shR.x + 2},${shY + 6} Q ${shR.x + 10 + bell},${midY} ${px + hw - 4},${hipY - 2} L ${px + hw * 0.35},${hipY - 2} Q ${px + 20},${midY} ${px + 14},${shY + 6} Z`} fill={shade(topColor.startsWith("#") ? topColor : "#888888", -26)} opacity={0.28} />
      {outfit === "lungi-genji" && <path d={`M ${px - 26},${shY + 2} Q ${px},${shY + 44} ${px + 26},${shY + 2} Z`} fill={skin} stroke={INK} strokeWidth={4} />}
      {(outfit === "lungi-shirt" || outfit === "shirt-pant" || outfit === "tshirt-pant" || outfit === "uniform-boy") && (
        <g>
          <path d={`M ${px - 22},${shY + 2} L ${px},${shY + 34} L ${px + 22},${shY + 2}`} fill={outfit === "tshirt-pant" ? skin : "none"} stroke={INK} strokeWidth={4} />
          {outfit !== "tshirt-pant" && <path d={`M ${px},${shY + 34} V ${hipY - 4}`} stroke={INK} strokeWidth={3} opacity={0.6} />}
          {outfit === "uniform-boy" && <path d={`M ${px},${shY + 30} l -8,40 l 8,10 l 8,-10 Z`} fill={spec.accent} stroke={INK} strokeWidth={3} />}
          {outfit === "tshirt-pant" && <path d={`M ${px - hw + 8},${midY} H ${px + hw - 8}`} stroke={spec.accent} strokeWidth={9} opacity={0.8} />}
        </g>
      )}
      {outfit === "panjabi" && (
        <g stroke={INK} strokeWidth={3} fill="none">
          <path d={`M ${px},${shY + 2} V ${hipY + 40}`} />
          <path d={`M ${px - 16},${shY + 2} Q ${px},${shY + 22} ${px + 16},${shY + 2}`} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={px + 6} cy={shY + 34 + i * 26} r={3.4} fill={spec.accent} />
          ))}
        </g>
      )}
      {outfit === "saree" && (
        <g>
          <path d={`M ${shL.x - 6},${shY + 2} L ${shL.x + 36},${shY + 2} L ${px + hw + 4},${hipY} L ${px + hw - 40},${hipY} Z`} fill={spec.bottom} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M ${shL.x + 28},${shY + 6} L ${px + hw - 12},${hipY - 4}`} stroke={spec.accent} strokeWidth={8} opacity={0.9} />
          <path d={`M ${px - hw},${hipY - 10} H ${px + hw}`} stroke={skin} strokeWidth={6} opacity={0.0} />
        </g>
      )}
      {(outfit === "salwar" || outfit === "uniform-girl") && (
        <path d={`M ${shL.x - 2},${shY + 2} L ${shL.x + 34},${shY + 2} L ${px + hw},${hipY + 6} L ${px + hw - 36},${hipY + 6} Z`} fill={spec.accent} stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={0.95} />
      )}
      {outfit === "frock" && <path d={`M ${px - 30},${shY + 2} Q ${px},${shY + 26} ${px + 30},${shY + 2}`} fill="none" stroke={spec.accent} strokeWidth={6} />}
      {spec.gamchha && (
        <g>
          <path d={`M ${shL.x - 8},${shY} L ${shL.x + 26},${shY} L ${shL.x + 40},${shY + 92} L ${shL.x + 6},${shY + 96} Z`} fill={spec.accent} stroke={INK} strokeWidth={4} />
          <path d={`M ${shL.x - 2},${shY + 22} L ${shL.x + 34},${shY + 20} M ${shL.x + 2},${shY + 48} L ${shL.x + 38},${shY + 46} M ${shL.x + 4},${shY + 72} L ${shL.x + 40},${shY + 70}`} stroke="#fff3df" strokeWidth={3} opacity={0.8} />
        </g>
      )}
      {a.showBackpack && (
        <g stroke={INK} strokeWidth={4}>
          <path d={`M ${shL.x + 6},${shY} L ${shL.x + 2},${hipY - 20}`} fill="none" stroke="#3a2f40" strokeWidth={9} />
          <path d={`M ${shR.x - 6},${shY} L ${shR.x - 2},${hipY - 20}`} fill="none" stroke="#3a2f40" strokeWidth={9} />
        </g>
      )}
    </g>
  );

  // arms (IK toward the hand targets computed by the director – same solver the validator uses)
  const armSol = solveArms({ d, P, bodyTurn: bt, lean: a.lean, arms: a.arms });
  const handsOut: Record<Hand, Pt> = { L: armSol.L.end, R: armSol.R.end };
  const arms = (["L", "R"] as Hand[]).map((h) => ({ h, sh: armSol[h].sh, r: { joint: armSol[h].joint, end: armSol[h].end } }));

  const backpack = a.showBackpack ? (
    <g>
      <rect x={px - 52 * d.w} y={shY - 10} width={104 * d.w} height={Math.abs(hipY - shY) + 6} rx={22} fill="#4a5d8f" stroke={INK} strokeWidth={SW} />
      <rect x={px - 30 * d.w} y={shY + 40} width={60 * d.w} height={40} rx={10} fill="#6b7fb0" stroke={INK} strokeWidth={3.5} />
    </g>
  ) : null;

  const { hx, hy } = headXY(a);

  // lying: pillow under the head, mattress dent / rope sag under the weight, blanket layered over the lower body
  let restUnder: React.ReactNode = null;
  let restOver: React.ReactNode = null;
  if (a.lie > 0.001 && a.rest) {
    const rs = RESTS[a.rest];
    const sd = a.lieSide;
    const k = a.lie;
    const half = 44 * d.w;
    const legLen = (86 + 86) * d.leg;
    const y0 = -P - 40;
    const y1 = -P + legLen + 24;
    restUnder = (
      <g opacity={k}>
        <ellipse cx={px + sd * (half + 2)} cy={-P + 70} rx={8 + rs.sag} ry={190} fill={INK} opacity={0.16} />
        {rs.rope && <path d={`M ${px + sd * (half + 6)},${y0 - 40} Q ${px + sd * (half + 6 + rs.sag * 2)},${-P + 60} ${px + sd * (half + 6)},${y1 + 20}`} fill="none" stroke={INK} strokeOpacity={0.4} strokeWidth={3} />}
        {rs.pillow && (
          <g>
            <rect x={Math.min(px + sd * 40 * d.w, px + sd * (100 * d.head + 8))} y={hy - 138} width={Math.abs(100 * d.head + 8 - 40 * d.w)} height={272} rx={26} fill="#f4efe4" stroke={INK} strokeWidth={4.5} />
            <path d={`M ${px + sd * (100 * d.head - 14)},${hy - 112} L ${px + sd * (100 * d.head - 14)},${hy + 112}`} stroke={INK} strokeOpacity={0.22} strokeWidth={3} />
          </g>
        )}
      </g>
    );
    if (rs.blanket) {
      const bw = 78 * d.w;
      const c1 = spec.accent;
      const c2 = spec.topLight;
      restOver = (
        <g opacity={k}>
          <path d={`M ${px - bw * (sd > 0 ? 1 : 1.12)},${y0} L ${px + bw * 1.12},${y0} Q ${px + bw * 1.22},${(y0 + y1) / 2} ${px + bw * 1.1},${y1} L ${px - bw},${y1} Q ${px - bw * 1.14},${(y0 + y1) / 2} ${px - bw},${y0} Z`} fill={c1} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <rect x={px - bw * 1.02} y={y0 - 4} width={bw * 2.14} height={20} rx={8} fill={c2} stroke={INK} strokeWidth={3.5} />
          {[0.2, 0.4, 0.6, 0.8].map((u) => (
            <path key={u} d={`M ${px - bw},${y0 + (y1 - y0) * u} Q ${px},${y0 + (y1 - y0) * u + 9 * (u > 0.5 ? -1 : 1)} ${px + bw},${y0 + (y1 - y0) * u}`} fill="none" stroke={INK} strokeOpacity={0.28} strokeWidth={2.6} />
          ))}
          <path d={`M ${px - bw * 0.5},${y0 + 24} L ${px - bw * 0.35},${y1 - 20} M ${px + bw * 0.45},${y0 + 24} L ${px + bw * 0.3},${y1 - 20}`} stroke={c2} strokeOpacity={0.6} strokeWidth={3} strokeDasharray="10 8" />
        </g>
      );
    }
  }

  // canonical umbrella: canopy is aimed over the HEAD (rig-derived size), drawn behind the head, hand grips the real handle
  const umbrellaNodes = a.holds.map((hd, i) => {
    if (hd.kind !== "umbrella" || hd.hand === "both" || hd.open === undefined || hd.open < 0) return null;
    const grip = handsOut[hd.hand as Hand];
    const side = (hd.hand === "R" ? 1 : -1) as 1 | -1;
    const uv = pickUmbrellaVariant(spec);
    if (hd.open < 0.5) {
      const rot = (hd.hand === "R" ? 1 : -1) * 6 + hd.rot * 0.4;
      return (
        <g key={"um" + i} transform={`translate(${grip.x},${grip.y}) rotate(${rot})`}>
          <UmbrellaClosed v={uv} len={Math.max(150, 215 * d.leg)} wet={hd.wet} drip={hd.wet ? 1 : 0} f={f} />
        </g>
      );
    }
    const aim = aimUmbrella(uv, d, grip, { x: hx, y: hy }, side, hd.wind ?? 0);
    return (
      <g key={"um" + i} transform={`translate(${grip.x},${grip.y}) rotate(${aim.rot})`}>
        <UmbrellaOpen v={uv} R={aim.R} rimDist={aim.rimDist} tilt={aim.tilt} open={hd.open} wet={hd.wet} rain={hd.rain} f={f} />
      </g>
    );
  });
  const heldProps = a.holds.map((hd, i) => {
    if (hd.kind === "umbrella") return null;
    const info = PROP_INFO[hd.kind];
    let at: Pt;
    if (info.mode === "one") at = handsOut[hd.hand as Hand];
    else at = { x: (handsOut.L.x + handsOut.R.x) / 2, y: (handsOut.L.y + handsOut.R.y) / 2 };
    const mirror = hd.kind === "pen" && hd.hand === "L" ? -1 : 1;
    return (
      <g key={i} transform={`translate(${at.x},${at.y}) rotate(${hd.rot}) scale(${mirror},1)`}>
        <PropArt kind={hd.kind} lit={a.litCandle} f={f} floorDy={-at.y} />
      </g>
    );
  });
  const actNodes = (a.actProps ?? []).map((p, i) => (
    <g key={"act" + i} transform={`translate(${handsOut[p.hand].x + p.dx},${handsOut[p.hand].y + p.dy}) rotate(${p.rot}) scale(${p.s})`}>
      <ActPropArt p={p} f={f} />
    </g>
  ));
  const biteNode = a.bite ? (
    <g transform={`translate(${handsOut[a.bite.hand].x},${handsOut[a.bite.hand].y - 7}) scale(${a.bite.size})`}>
      <ellipse rx={13} ry={8} fill="#f1e4c0" stroke={INK} strokeWidth={2.8} />
    </g>
  ) : null;

  return (
    <g transform={`translate(${a.x},${a.y}) scale(${a.s})`}>
      <ellipse cx={px} cy={4} rx={72 * d.w} ry={13} fill="rgba(110,52,72,0.18)" opacity={1 - a.lie} />
      {/* seat contact: pelvis/thigh shadow on the seat plane + cushion dent (only when actually seated) */}
      {a.sit > 0.5 && a.lie < 0.01 && (
        <g opacity={Math.min(1, (a.sit - 0.5) * 2)}>
          <ellipse cx={px + a.sitFace * 22} cy={-(P - 13) + 3} rx={62 * d.w} ry={7} fill={INK} opacity={0.2} />
          <ellipse cx={px - a.sitFace * 4} cy={-(P - 13) + 1} rx={34 * d.w} ry={4} fill={INK} opacity={0.18} />
        </g>
      )}
      <g transform={a.lie > 0.001 ? `rotate(${90 * a.lieSide * a.lie} ${px} ${-P})` : undefined}>
      {restUnder}
      <g transform={`translate(${hx},${hy}) scale(${d.head}) rotate(${a.tilt},0,100)`}>
        <HairBack a={a} />
      </g>
      {backpack}
      {/* legs */}
      {legs.map((l) => (
        <Limb key={l.S} a={l.hip} j={l.knee} e={l.foot} w={26 * (d.w > 1 ? 1.08 : 1)} c1={pantColor} c2={pantColor} />
      ))}
      {legs.map((l) => {
        const ft = l.S > 0 ? a.feet.R : a.feet.L;
        const pv = { x: l.foot.x + toeFace * 24, y: l.foot.y };
        return (
          <g key={"ft" + l.S} transform={`rotate(${-ft.pitch * toeFace * 57.3} ${pv.x} ${pv.y})`}>
            <ellipse cx={l.foot.x + toeFace * 12} cy={l.foot.y - 2} rx={22} ry={10} fill={shoe} stroke={INK} strokeWidth={4} />
            {spec.footwear === "sandal" && <path d={`M ${l.foot.x - 6},${l.foot.y - 10} L ${l.foot.x + toeFace * 16},${l.foot.y - 4}`} stroke={strap} strokeWidth={5} strokeLinecap="round" />}
          </g>
        );
      })}
      {garment}
      {torso}
      {spec.look && spec.look.pattern !== "none" && (
        <g clipPath={`url(#tp-${a.id})`}>
          <clipPath id={`tp-${a.id}`}><path d={torsoPath} /></clipPath>
          {spec.look.pattern === "check" && Array.from({ length: 9 }, (_, i) => <g key={i}><line x1={px - 70 + i * 18} x2={px - 70 + i * 18} y1={shY} y2={hipY} stroke={spec.look!.patternCol} strokeOpacity={0.5} strokeWidth={3} /><line x1={px - 80} x2={px + 80} y1={shY + i * 18} y2={shY + i * 18} stroke={spec.look!.patternCol} strokeOpacity={0.5} strokeWidth={3} /></g>)}
          {spec.look.pattern === "stripe" && Array.from({ length: 10 }, (_, i) => <line key={i} x1={px - 72 + i * 16} x2={px - 72 + i * 16} y1={shY} y2={hipY} stroke={spec.look!.patternCol} strokeOpacity={0.6} strokeWidth={5} />)}
          {spec.look.pattern === "border" && <g><rect x={px - 90} y={hipY - 22} width={180} height={14} fill={spec.look.patternCol} opacity={0.8} /><path d={`M ${shL.x},${shY} L ${shR.x},${shY}`} stroke={spec.look.patternCol} strokeWidth={10} /></g>}
          {spec.look.pattern === "dots" && Array.from({ length: 26 }, (_, i) => <circle key={i} cx={px - 56 + (i % 6) * 22 + (Math.floor(i / 6) % 2) * 11} cy={shY + 14 + Math.floor(i / 6) * 22} r={4} fill={spec.look!.patternCol} opacity={0.75} />)}
          {spec.look.pattern === "lunge-check" && Array.from({ length: 12 }, (_, i) => <line key={i} x1={px - 90 + i * 16} x2={px - 60 + i * 16} y1={shY} y2={hipY} stroke={spec.look!.patternCol} strokeOpacity={0.4} strokeWidth={3} />)}
          {spec.look.pattern === "patch" && <g><rect x={px + 8} y={shY + 40} width={34} height={30} fill={spec.look.patternCol} stroke={INK} strokeWidth={2.6} strokeDasharray="6 4" /><rect x={px - 50} y={shY + 90} width={22} height={20} fill={spec.look.patternCol} opacity={0.8} stroke={INK} strokeWidth={2.4} strokeDasharray="5 4" /></g>}
          {spec.look.pattern === "embroidery" && <g fill="none" stroke={spec.look.patternCol} strokeWidth={3.2}><path d={`M ${px - 36},${shY + 6} q 18,22 36,0 q 18,22 36,0`} />{[-30, 0, 30].map((x) => <circle key={x} cx={px + x} cy={shY + 38} r={5} />)}</g>}
        </g>
      )}
      {spec.look?.accessory === "stethoscope" && <path d={`M ${px - 20},${shY + 4} Q ${px - 30},${shY + 90} ${px},${shY + 96} Q ${px + 30},${shY + 90} ${px + 20},${shY + 4}`} stroke="#3a3a3f" strokeWidth={5} fill="none" />}
      {spec.look?.accessory === "badge" && <rect x={px + 14} y={shY + 30} width={22} height={28} rx={3} fill="#fffaf0" stroke={INK} strokeWidth={3} />}
      {spec.look?.accessory === "toolbelt" && <g><rect x={px - 40 * d.w} y={hipY - 14} width={80 * d.w} height={12} fill="#6b4a35" stroke={INK} strokeWidth={3} /><rect x={px + 14} y={hipY - 4} width={14} height={30} fill="#8e9aa4" stroke={INK} strokeWidth={2.6} /></g>}
      {spec.look?.accessory === "scarf-neck" && <path d={`M ${shL.x + 8},${shY - 4} Q ${px},${shY + 22} ${shR.x - 8},${shY - 4} l 4,16 Q ${px},${shY + 40} ${shL.x + 4},${shY + 12} Z`} fill={spec.look.patternCol} stroke={INK} strokeWidth={3.4} />}
      {restOver}
      {umbrellaNodes}
      {/* neck */}
      <rect x={hx - 18} y={shY - 30} width={36} height={40} fill={skin} stroke={INK} strokeWidth={4} />
      {/* head */}
      <g transform={`translate(${hx},${hy}) scale(${d.head}) rotate(${a.tilt},0,100)`}>
        <g transform={spec.look ? `translate(0 100) scale(${spec.look.faceW} ${spec.look.faceH}) translate(0 -100)` : undefined}>
          <Head a={a} f={f} />
        </g>
        {spec.look && <Headwear look={spec.look} />}
      </g>
      {/* arms on top so they can reach the face (drinking, wiping, waving) */}
      {arms.map(({ h, sh, r }) => (
        <Limb key={h} a={sh} j={r.joint} e={r.end} w={13 * Math.min(1.15, d.w)} c1={upperColor} c2={foreColor} />
      ))}
      {heldProps}
      {actNodes}
      {biteNode}
      {arms.map(({ h, r }) => (
        <circle key={"h" + h} cx={r.end.x} cy={r.end.y + 2} r={11.5} fill={skin} stroke={INK} strokeWidth={4} />
      ))}
      </g>
    </g>
  );
};

export { TORSO };
