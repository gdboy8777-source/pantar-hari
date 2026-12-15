import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import type { Pt } from "./types";
import type { Timeline } from "./timeline";
import { bubbleWindow, frameOf, FrameData } from "./perform";
import { cameraAt } from "./camera";
import { CharacterView, PropArt } from "./CharacterView";
import { depthScale } from "./skeleton";
import { FONT } from "./fonts";
import { BUBBLE_FONT_PX, NAME_PX, PlacedBubble, faceRect, layoutBubbles, textInset } from "./bubbles";
import { FPS, H, W } from "./consts";
import { StageNode } from "../bd2/stage";
import { actorFilter, envFilter, gradeOf } from "./grade";
import { PanelPlan, ViewPlan, planView } from "./multi";

export { FPS, H, W };

export type EpisodeProps = {
  tl: Timeline;
  handheld: number;
  bubbles: boolean;
  boil: boolean;
  grain: boolean;
  debug: boolean;
  /** off: never blur · authored: only explicit rack-focus / blur shot beats (default) */
  focus?: "off" | "authored";
  /** burn-in narration captions (OFF for the AmaGolpo film: subtitles ship as a separate .srt) */
  captions?: boolean;
  /** visibility-test switches: render a frame with a layer removed to prove it never crosses a face */
  hide?: { front?: boolean; overlay?: boolean; weather?: boolean; grade?: boolean };
};

function handheldAt(tl: Timeline, f: number, i: number) {
  const t = f / 30;
  const dx = (noise2D("hx", t * 0.55, 0) * 11 + noise2D("hx2", t * 1.9, 5) * 4.5) * i;
  const dy = (noise2D("hy", t * 0.6, 1) * 9 + noise2D("hy2", t * 2.3, 7) * 3.5) * i;
  const rot = (noise2D("hr", t * 0.45, 2) * 0.55 + noise2D("hr2", t * 1.7, 9) * 0.18) * i;
  const zoom = 1 + (noise2D("hz", t * 0.35, 3) * 0.006 + Math.sin(t * 1.3) * 0.0025) * i;
  let kx = 0;
  let ky = 0;
  let kr = 0;
  for (const e of tl.events) {
    if (e.name !== "thunder" && e.name !== "door-open" && e.name !== "blackout") continue;
    const hit = f - e.f;
    if (hit >= 0 && hit < 26) {
      const d = Math.exp(-hit / 6) * Math.sin(hit * 1.7) * i;
      kx += d * 14;
      ky += d * 9;
      kr += d * 0.7;
    }
  }
  return { dx: dx + kx, dy: dy + ky, rot: rot + kr, zoom };
}

const BubbleSvg: React.FC<{ b: PlacedBubble; tl: Timeline; f: number }> = ({ b, tl, f }) => {
  const line = tl.lines[b.lineId];
  const { appear, vanish } = bubbleWindow(tl, line);
  const color = tl.cast.find((c) => c.id === b.who)!.spec.color;
  const pop = spring({ frame: f - appear, fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });
  const out = interpolate(f, [line.end + 2, vanish], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const scale = (0.45 + pop * 0.55) * (0.92 + out * 0.08);
  const words = b.lines.join(" ").split(" ");
  const prog = interpolate(f, [line.start, line.start + (line.end - line.start) * 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = Math.ceil(prog * words.length);
  let wi = 0;
  const { tail } = b;
  const tailPath =
    tail.side === "bottom"
      ? `M ${tail.bx - 26},${b.y + b.h - 2} L ${tail.tx},${tail.ty} L ${tail.bx + 26},${b.y + b.h - 2} Z`
      : tail.side === "right"
        ? `M ${b.x + b.w - 2},${tail.by - 22} L ${tail.tx},${tail.ty} L ${b.x + b.w - 2},${tail.by + 22} Z`
        : `M ${b.x + 2},${tail.by - 22} L ${tail.tx},${tail.ty} L ${b.x + 2},${tail.by + 22} Z`;
  return (
    <g opacity={out} transform={`translate(${tail.tx} ${tail.ty}) scale(${scale}) translate(${-tail.tx} ${-tail.ty})`}>
      <rect x={b.x + 6} y={b.y + 7} width={b.w} height={b.h} rx={30} fill="rgba(43,29,51,0.9)" />
      <path d={tailPath} fill="#fffaf0" stroke="#2b1d33" strokeWidth={5} strokeLinejoin="round" />
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={30} fill="#fffaf0" stroke="#2b1d33" strokeWidth={5} />
      {tail.side === "bottom" && <rect x={tail.bx - 22} y={b.y + b.h - 6} width={44} height={9} fill="#fffaf0" />}
      <text x={b.x + textInset.x} y={b.y + textInset.y - 8} fontFamily={FONT} fontWeight={700} fontSize={NAME_PX} fill={color}>
        {tl.names[b.who]}
      </text>
      {b.lines.map((ln, li) => {
        const ws = ln.split(" ");
        return (
          <text key={li} x={b.x + textInset.x} y={b.y + textInset.y + (li + 1) * textInset.lineH - 14} fontFamily={FONT} fontWeight={600} fontSize={BUBBLE_FONT_PX} fill="#2b1d33" xmlSpace="preserve">
            {ws.map((w, k) => {
              const vis = wi++ < shown;
              return (
                <tspan key={k} opacity={vis ? 1 : 0}>
                  {w}
                  {k < ws.length - 1 ? " " : ""}
                </tspan>
              );
            })}
          </text>
        );
      })}
    </g>
  );
};


const ramp01 = (f: number, tl: Timeline) => Math.min(1, f / 14, (tl.duration - f) / 14 + 1);
const svgBase: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible" };
type Hd = ReturnType<typeof handheldAt>;

export const panelProject = (plan: PanelPlan, hd: Hd, rotDeg: number) => (pt: Pt): Pt => {
  const z = plan.cam.z * hd.zoom;
  const r = (rotDeg * Math.PI) / 180;
  const x = (pt.x - plan.cam.cx) * z;
  const y = (pt.y - plan.cam.cy) * z;
  return { x: plan.vp.x + plan.vp.w / 2 + hd.dx + x * Math.cos(r) - y * Math.sin(r), y: plan.vp.y + plan.vp.h / 2 + hd.dy + x * Math.sin(r) + y * Math.cos(r) };
};

/**
 * ONE WORLD PANEL. The only place a world is drawn: the full-screen view, both halves of a same-location split and
 * both halves of a remote call all go through here with their own timeline (scene / actors / props / weather), camera,
 * viewport, clip, colour grade and speech bubbles.
 *   layer order (back → front): sky/Back · far→near scene layers & props & actors (depth-sorted) with WEATHER inserted
 *   behind the first actor · authored lighting Overlay · authored Front foreground · panel tint · panel vignette ·
 *   panel-local speech bubbles.   (split divider, labels, letterbox, transitions, narration are drawn by the compositor.)
 */
export const WorldPanel: React.FC<{ plan: PanelPlan; f: number; hd: Hd; p: EpisodeProps }> = ({ plan, f, hd, p }) => {
  const ptl = plan.tl;
  const scene = ptl.scene;
  const fd: FrameData = frameOf(ptl, f);
  const camFull = plan.full ? cameraAt(ptl, f) : undefined;
  const c = plan.cam;
  const rot = (camFull?.rot ?? 0) + hd.rot;
  const z = c.z * hd.zoom;
  const vcx = plan.vp.x + plan.vp.w / 2;
  const vcy = plan.vp.y + plan.vp.h / 2;
  const transformFor = (depth: number) => {
    const zd = 1 + (z - 1) * depth;
    const cxd = W / 2 + (c.cx - W / 2) * depth;
    const cyd = H / 2 + (c.cy - H / 2) * depth;
    return `translate(${vcx + hd.dx}px, ${vcy + hd.dy}px) rotate(${rot}deg) scale(${zd}) translate(${-cxd}px, ${-cyd}px)`;
  };
  const project = panelProject(plan, hd, rot);
  const grade = gradeOf(scene);
  const envF = envFilter(grade);
  const actF = actorFilter(grade);
  const focusOn = (p.focus ?? "authored") !== "off";
  const blurBg = focusOn ? camFull?.blurBg : undefined;
  const blurDim = focusOn ? camFull?.blurDim : undefined;
  const boilId = `boil-${Math.floor(f / 3) % 3}`;

  const surfaceItems = fd.props.map((pr) => {
    const inRect = scene.blocked.find((r) => pr.at.x >= r.x && pr.at.x <= r.x + r.w && pr.at.y >= r.y - 30 && pr.at.y <= r.y + r.h);
    const sy = inRect ? inRect.y + inRect.h + 0.5 : pr.at.y + 0.5;
    const sc = depthScale(scene, pr.at.y);
    const pos = pr.from && pr.fall < 1 ? { x: pr.from.x + (pr.at.x - pr.from.x) * pr.fall, y: pr.from.y + (pr.at.y - pr.from.y) * pr.fall * pr.fall } : pr.at;
    return { key: "prop-" + pr.pid, y: sy, actor: false, node: <g transform={`translate(${pos.x},${pos.y}) scale(${sc})`}><PropArt kind={pr.kind} f={f} floorDy={20} /></g> };
  });
  type It = { key: string; y: number; actor: boolean; node: React.ReactNode };
  const items: It[] = [
    ...scene.layers(fd.ctx).map((l) => ({ key: l.key, y: l.y, actor: false, node: l.node })),
    ...surfaceItems,
    ...fd.stage.map((v) => ({ key: v.key, y: v.y + (v.held ? 0.8 : 0), actor: false, node: <StageNode v={v} /> })),
    ...fd.actors.filter((a) => a.visible).map((a) => ({
      key: "actor-" + a.id, y: a.y, actor: true,
      node: <g filter={p.boil ? `url(#${boilId})` : undefined}><CharacterView a={a} f={f} /></g>,
    })),
  ].sort((a, b) => a.y - b.y);

  // group consecutive scene items into one graded run (environment grade never touches the characters)
  const nodes: React.ReactNode[] = [];
  let run: It[] = [];
  let weatherDone = !scene.Weather || !!p.hide?.weather;
  const Weather = scene.Weather;
  const flush = () => {
    if (!run.length) return;
    const k = run[0].key;
    nodes.push(<g key={"run-" + k} style={{ filter: `${envF}${blurBg ? ` blur(${blurBg}px)` : ""}` }}>{run.map((r) => <g key={r.key}>{r.node}</g>)}</g>);
    run = [];
  };
  for (const it of items) {
    if (!it.actor) { run.push(it); continue; }
    flush();
    if (!weatherDone && Weather) { nodes.push(<g key="weather"><Weather ctx={fd.ctx} /></g>); weatherDone = true; }
    const dimmed = blurDim && blurDim.ids.includes(it.key.slice(6));
    const flt = [actF, dimmed ? `blur(${blurDim!.px}px)` : ""].filter(Boolean).join(" ");
    nodes.push(<g key={it.key} style={flt ? { filter: flt } : undefined}>{it.node}</g>);
  }
  flush();
  if (!weatherDone && Weather) nodes.push(<g key="weather"><Weather ctx={fd.ctx} /></g>);

  const Back = scene.Back;
  const Front = scene.Front;
  const Overlay = scene.Overlay;
  const lay = p.bubbles ? layoutBubbles(ptl, fd, project, z, 30, plan.vp) : null;
  const vg = grade.vignette;
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: plan.clip === "none" ? undefined : plan.clip, overflow: "hidden" }} data-panel={plan.key} data-loc={plan.loc} data-scene={String(scene.id)}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: transformFor(1) }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgBase}>
          <g style={{ filter: `${envF}${blurBg ? ` blur(${blurBg}px)` : ""}` }}><Back ctx={fd.ctx} /></g>
          {nodes}
          {Overlay && !p.hide?.overlay && <Overlay ctx={fd.ctx} />}
          {p.debug && plan.full && (
            <g>
              {scene.spots.map((s) => (<g key={s.id}><circle cx={s.x} cy={s.y} r={10} fill={s.kind === "sit" ? "#e3a83b" : "#2f7f7a"} stroke="#fff" strokeWidth={3} /><text x={s.x + 14} y={s.y + 6} fontSize={22} fill="#fff" stroke="#000" strokeWidth={0.8}>{s.id}</text></g>))}
              {scene.blocked.map((r, i) => (<rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="rgba(217,80,63,0.15)" stroke="#d9503f" strokeWidth={3} strokeDasharray="10 8" />))}
              {fd.actors.filter((a) => a.visible).map((a) => (
                <g key={a.id}>
                  <ellipse cx={a.x} cy={a.y} rx={44 * a.s * a.d.w} ry={16 * a.s} fill="rgba(47,127,122,0.4)" stroke="#2f7f7a" strokeWidth={3} />
                  {(["L", "R"] as const).map((S) => (<circle key={S} cx={a.feet[S].wx} cy={a.feet[S].wy} r={6} fill={a.feet[S].planted ? "#4f8a4a" : "#d9503f"} stroke="#fff" strokeWidth={2} />))}
                </g>
              ))}
            </g>
          )}
        </svg>
      </div>
      {Front && !p.hide?.front && (
        // FACE-SAFE FOREGROUND: the authored foreground (leaves, pots…) is feathered out around every visible face, so it can
        // overlap legs/edges but never hide a face.
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", ...faceHoles(fd.actors.filter((a) => a.visible).map((a) => faceRect(a, project, z, ptl, f))) }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: transformFor(1.45) }}>
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgBase}><Front ctx={fd.ctx} /></svg>
          </div>
        </div>
      )}
      {!p.hide?.grade && (
        <>
          <div style={{ position: "absolute", left: plan.vp.x, top: plan.vp.y, width: plan.vp.w, height: plan.vp.h, background: grade.tint, opacity: grade.tintOpacity, mixBlendMode: "soft-light", pointerEvents: "none" }} />
          <div style={{ position: "absolute", left: plan.vp.x, top: plan.vp.y, width: plan.vp.w, height: plan.vp.h, background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 64%, rgba(30,18,44,${vg}) 100%)`, pointerEvents: "none" }} />
        </>
      )}
      {lay && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
          {lay.placed.map((b) => (<BubbleSvg key={b.lineId} b={b} tl={ptl} f={f} />))}
        </svg>
      )}
    </div>
  );
};

/** CSS mask that punches a soft hole at each face rectangle (screen px) */
const faceHoles = (rs: { x: number; y: number; w: number; h: number }[]): React.CSSProperties => {
  if (!rs.length) return {};
  const layers = rs.map((r) => `radial-gradient(ellipse ${r.w * 0.8}px ${r.h * 0.8}px at ${r.x + r.w / 2}px ${r.y + r.h / 2}px, transparent 62%, #000 100%)`).join(",");
  return { WebkitMaskImage: layers, maskImage: layers, WebkitMaskComposite: "source-in", maskComposite: "intersect" } as React.CSSProperties;
};

const Chip: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <div style={{ position: "absolute", left: x, top: y, background: "rgba(255,250,240,0.92)", color: "#2b1d33", border: "3px solid #2b1d33", borderRadius: 14, padding: "4px 16px", fontSize: 28, fontWeight: 700, whiteSpace: "nowrap" }}>{text}</div>
);

const Divider: React.FC<{ view: ViewPlan }> = ({ view }) => {
  const d = view.divider;
  if (!d || d.p <= 0.001) return null;
  const sk = d.kind === "diagonal" ? 70 : 0;
  const dx = view.sameLocation ? W / 2 + 60 * d.p : lerpN(W + sk, W / 2, d.p);
  const dy = lerpN(H, H / 2, d.p);
  const stroke = (path: React.ReactNode) => (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {React.Children.map(path, (el) => el)}
    </svg>
  );
  if (d.kind === "pip" && d.pip) return stroke(<><rect x={d.pip.x} y={d.pip.y} width={d.pip.w} height={d.pip.h} rx={26} fill="none" stroke="#fffaf0" strokeWidth={10} /><rect x={d.pip.x} y={d.pip.y} width={d.pip.w} height={d.pip.h} rx={26} fill="none" stroke="#2b1d33" strokeWidth={4} /></>);
  if (d.kind === "horizontal") return stroke(<><path d={`M 0,${dy} L ${W},${dy}`} stroke="#fffaf0" strokeWidth={10} /><path d={`M 0,${dy} L ${W},${dy}`} stroke="#2b1d33" strokeWidth={4} /></>);
  const x0 = view.sameLocation ? dx : dx;
  const x1 = view.sameLocation ? W - x0 + 0 : dx - sk;
  const pth = view.sameLocation ? `M ${W / 2 + 60 * d.p},0 L ${W / 2 - 60 * d.p},${H}` : `M ${x0},0 L ${x1},${H}`;
  return stroke(<><path d={pth} stroke="#fffaf0" strokeWidth={10} /><path d={pth} stroke="#2b1d33" strokeWidth={4} /></>);
};
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;

/** one rendered frame – a pure function of (timeline, frame): Studio, gallery player, QA stills and MP4 export all call THIS */
export const EpisodeFrame: React.FC<EpisodeProps & { f: number }> = (props) => {
  const { tl, f, handheld, grain } = props;
  const view = planView(tl, f);
  const hd = handheldAt(tl, f, handheld);
  const gcam = cameraAt(view.panels[0].tl, f);
  const fd0: FrameData = frameOf(tl, f);
  const fade = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" }) * interpolate(f, [tl.duration - 16, tl.duration - 1], [1, 0], { extrapolateLeft: "clamp" });
  const projectG = panelProject(view.panels[0], hd, (gcam.rot ?? 0) + hd.rot);
  const call = view.call;
  const label = (pl: PanelPlan) => {
    const L = pl.loc === "main" ? undefined : pl.tl.story.locations?.[pl.loc];
    return `${L?.bn ?? pl.tl.scene.name.split("·")[0].trim()} · ${pl.tl.scene.time}`;
  };
  return (
    <AbsoluteFill style={{ background: "#120d1c", overflow: "hidden", fontFamily: FONT }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          {[0, 1, 2].map((s) => (
            <filter key={s} id={`boil-${s}`} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018 0.022" numOctaves={2} seed={s * 7 + 3} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={3.6} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
          <filter id="grain-f" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 9} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill style={{ opacity: fade }}>
        {view.panels.map((pl) => (<WorldPanel key={pl.key + pl.loc} plan={pl} f={f} hd={hd} p={props} />))}
        <Divider view={view} />
        {call && call.labels && view.p > 0.9 && view.divider?.kind !== "pip" && view.panels.map((pl, i) => {
          const v = view.divider!.kind;
          const x = v === "horizontal" ? 24 : i === 0 ? 24 : W / 2 + 24 + (v === "diagonal" ? 30 : 0);
          const y = v === "horizontal" ? (i === 0 ? 20 : H / 2 + 20) : 20;
          return <Chip key={pl.key} x={x} y={y} text={label(pl)} />;
        })}
        {call && call.labels && view.p > 0.9 && view.divider?.kind === "pip" && view.divider.pip && <Chip x={view.divider.pip.x + 14} y={view.divider.pip.y + view.divider.pip.h - 58} text={label(view.panels[1])} />}
        {grain && (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.06, mixBlendMode: "multiply" }}>
            <rect width={W} height={H} filter="url(#grain-f)" />
          </svg>
        )}
        {gcam.bars ? (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 74 * Math.min(1, gcam.bars) * ramp01(f, tl), background: "#120d1c" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 74 * Math.min(1, gcam.bars) * ramp01(f, tl), background: "#120d1c" }} />
          </>
        ) : null}
        {gcam.overlay && gcam.overlay.kind === "fade" && <AbsoluteFill style={{ background: "#120d1c", opacity: gcam.overlay.p }} />}
        {gcam.overlay && gcam.overlay.kind === "white" && <AbsoluteFill style={{ background: "#fffaf0", opacity: gcam.overlay.p * 0.92 }} />}
        {gcam.overlay && gcam.overlay.kind === "wipe" && <AbsoluteFill style={{ background: "#120d1c", clipPath: `polygon(${W * (1 - gcam.overlay.p)}px 0, ${W}px 0, ${W}px ${H}px, ${W * (1 - gcam.overlay.p) - 140}px ${H}px)` }} />}
        {gcam.overlay && gcam.overlay.kind === "iris" && (() => {
          const at = projectG(gcam.overlay!.at ?? { x: gcam.cx, y: gcam.cy });
          const r = Math.max(0, gcam.overlay!.p) * 1.2 === 0 ? 2200 : (1 - gcam.overlay!.p) * 2200 + 4;
          return (
            <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
              <defs><mask id="iris-m"><rect width={W} height={H} fill="#fff" /><circle cx={at.x} cy={at.y} r={r} fill="#000" /></mask></defs>
              <rect width={W} height={H} fill="#120d1c" mask="url(#iris-m)" />
              <circle cx={at.x} cy={at.y} r={r} fill="none" stroke="#e3a83b" strokeWidth={6} opacity={gcam.overlay!.p > 0.02 ? 1 : 0} />
            </svg>
          );
        })()}
        {props.captions && fd0.narr && (
          <div style={{ position: "absolute", left: 120, right: 120, bottom: 46, display: "flex", justifyContent: "center", opacity: interpolate(f, [fd0.narr.f0, fd0.narr.f0 + 10, fd0.narr.f1 - 10, fd0.narr.f1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `translateY(${interpolate(f, [fd0.narr.f0, fd0.narr.f0 + 12], [18, 0], { extrapolateRight: "clamp" })}px)` }}>
            <div style={{ background: "rgba(24,16,30,0.82)", color: "#fff3df", border: "3px solid #e3a83b", borderRadius: 18, padding: "12px 30px", fontSize: 36, fontWeight: 600, lineHeight: 1.45, textAlign: "center", maxWidth: 1500 }}>
              <span style={{ color: "#e3a83b", fontWeight: 700, marginRight: 14, fontSize: 26 }}>ধারাভাষ্য</span>
              {fd0.narr.text}
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EpisodeView: React.FC<EpisodeProps> = (props) => {
  const f = useCurrentFrame();
  return (
    <>
      <EpisodeFrame {...props} f={f} />
      {props.tl.audio?.src && <Audio src={props.tl.audio.src} />}
    </>
  );
};
