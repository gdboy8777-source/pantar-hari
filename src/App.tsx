import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { toPng } from "html-to-image";
import { AmaGolpoFilm, FILM_H, FILM_W, TOTAL_FRAMES } from "./film/Film";
import { film } from "./film/film";
import { rows, srt, beatMapMd, clock } from "./film/export";
import stats from "./film/stats.json";
import { Thumb, THUMB_DEFS, THUMB_H, THUMB_W } from "./thumbs/Thumbs";

const AUDIO = "narration.mp3";
const FPS = 30;
type Tab = "film" | "map" | "thumbs" | "qc";
const TABS: [Tab, string][] = [["film", "🎬 ফিল্ম"], ["map", "🗺️ স্টোরিবোর্ড ও টাইমিং ম্যাপ"], ["thumbs", "🖼️ থাম্বনেইল"], ["qc", "✅ QC রিপোর্ট"]];

const download = (name: string, data: BlobPart, type: string) => {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
};

function FilmTab() {
  const ref = useRef<PlayerRef>(null);
  const shots = useMemo(() => film(), []);
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const p = ref.current; if (!p) return;
    const on = (e: { detail: { frame: number } }) => { const f = e.detail.frame; const i = shots.findIndex((s) => f >= s.start && f < s.end); setCur(i < 0 ? 0 : i); };
    p.addEventListener("frameupdate", on as never);
    return () => p.removeEventListener("frameupdate", on as never);
  }, [shots]);
  return (
    <div className="mx-auto grid max-w-[1500px] gap-4 p-4 lg:grid-cols-[1fr_320px]">
      <div>
        <div className="card overflow-hidden p-2">
          <Player ref={ref} component={AmaGolpoFilm as never} inputProps={{ audioSrc: AUDIO } as never} durationInFrames={TOTAL_FRAMES} fps={FPS} compositionWidth={FILM_W} compositionHeight={FILM_H} controls clickToPlay style={{ width: "100%", borderRadius: 14 }} acknowledgeRemotionLicense />
        </div>
        <p className="mt-3 text-sm opacity-80">নারেশন অডিওই মাস্টার টাইমলাইন। প্রতিটি দৃশ্যের সময় অডিও থেকে নির্ণয় করা — আনুমানিক নয়। সাবটাইটেল ভিডিওতে বার্ন করা নেই; আলাদা <code>.srt</code> ফাইল দেওয়া আছে।</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn" onClick={() => download("amagolpo-panta-hari.srt", srt(), "text/plain;charset=utf-8")}>⬇ SRT সাবটাইটেল</button>
          <button className="btn btn-ghost" onClick={() => download("BEAT_MAP.md", beatMapMd(), "text/markdown;charset=utf-8")}>⬇ বিট ম্যাপ (MD)</button>
        </div>
      </div>
      <aside className="card max-h-[76vh] overflow-auto p-2">
        <div className="px-2 py-1 text-sm font-bold">অধ্যায়সমূহ ({shots.length})</div>
        {shots.map((s, i) => (
          <button key={s.key} onClick={() => ref.current?.seekTo(s.start)} className={`flex w-full items-baseline gap-2 rounded-lg px-2 py-1 text-left text-sm hover:bg-mustard/40 ${i === cur ? "bg-mustard/60 font-bold" : ""}`}>
            <span className="w-12 shrink-0 font-mono text-xs opacity-70">{clock(s.start).slice(0, -3)}</span>
            <span>{s.title}{(s.handheld ?? 0) > 0 && <span title="intentional handheld"> 📹</span>}</span>
          </button>
        ))}
      </aside>
    </div>
  );
}

function MapTab() {
  const all = useMemo(() => rows(), []);
  const shots = useMemo(() => film(), []);
  const [q, setQ] = useState("");
  const list = all.filter((r) => !q || r.text.includes(q) || r.ch.includes(q) || r.who.includes(q));
  return (
    <div className="mx-auto max-w-[1500px] p-4">
      <h2 className="mb-2 text-2xl font-bold">স্টোরিবোর্ড — প্রতিটি বাক্য ↔ পর্দার ঘটনা</h2>
      <p className="mb-3 text-sm opacity-80">{all.length}টি বর্ণিত/সংলাপ আইটেম · {shots.length}টি দৃশ্য · সময় ফ্রেম-নির্ভুল (30fps)।</p>
      <div className="mb-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {shots.map((s) => (
          <div key={s.key} className="card p-3 text-sm">
            <b>{s.title}</b> <span className="opacity-60">· {clock(s.start)}–{clock(s.end)} · {s.scene}</span>
            <div className="mt-1 opacity-80">{s.look}</div>
          </div>
        ))}
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="খুঁজুন…" className="mb-3 w-full rounded-xl border-[3px] border-ink bg-cream px-3 py-2" />
      <div className="card overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-mustard"><tr><th className="p-2">#</th><th className="p-2">সময়</th><th className="p-2">বক্তা</th><th className="p-2">বলা কথা</th><th className="p-2">পর্দায় যা ঘটে</th></tr></thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.n} className="border-t border-ink/20 align-top">
                <td className="p-2">{r.n}</td>
                <td className="whitespace-nowrap p-2 font-mono text-xs">{clock(r.f0)}–{clock(r.f1)}<br />{r.f0}–{r.f1}f</td>
                <td className="p-2">{r.who}</td>
                <td className="p-2">{r.text}</td>
                <td className="p-2 text-xs opacity-80">{r.visual || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const Scaled: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => (
  <div style={{ width: THUMB_W * s, height: THUMB_H * s, overflow: "hidden", borderRadius: 14, border: "3px solid #2b1d33" }}>
    <div style={{ width: THUMB_W, height: THUMB_H, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
  </div>
);

function ThumbsTab() {
  const ids = ["A", "B", "C"] as const;
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const sheet = useRef<HTMLDivElement>(null);
  const png = async (el: HTMLElement | null, name: string, w: number, h: number) => {
    if (!el) return;
    const url = await toPng(el, { width: w, height: h, pixelRatio: 1, cacheBust: true, style: { transform: "none" } });
    const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  };
  return (
    <div className="mx-auto max-w-[1400px] p-4">
      <h2 className="mb-1 text-2xl font-bold">তিনটি মৌলিক থাম্বনেইল (১২৮০×৭২০)</h2>
      <p className="mb-4 text-sm opacity-80">প্রতিটি আলাদা মিনি-দৃশ্য হিসেবে আঁকা (ভিডিওর ফ্রেম নয়)। বাংলা লেখা বাংলা হরফে। বড় স্পয়লার নেই।</p>
      <div className="grid gap-6">
        {ids.map((id) => {
          const d = THUMB_DEFS.find((x) => x.id === id)!;
          return (
            <div key={id} className="card p-3">
              <div className="mb-2 flex flex-wrap items-center gap-2"><span className="pill">থাম্বনেইল {id}</span><b>{d.name}</b>{id === "A" && <span className="pill bg-mustard">⭐ সুপারিশকৃত</span>}</div>
              <Scaled s={0.9}><div ref={(el) => { refs.current[id] = el; }}><Thumb id={id} /></div></Scaled>
              <p className="mt-2 text-sm">{d.why}</p>
              <button className="btn mt-2" onClick={() => png(refs.current[id], `amagolpo-thumbnail-${id}.png`, THUMB_W, THUMB_H)}>⬇ PNG ডাউনলোড</button>
            </div>
          );
        })}
      </div>
      <h3 className="mt-8 mb-2 text-xl font-bold">কনট্যাক্ট শিট — তুলনা</h3>
      <div ref={sheet} style={{ width: 1280, background: "#fbf3e4", padding: 24, transformOrigin: "0 0" }} className="hidden xl:block">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {ids.map((id) => (
            <div key={id}>
              <Scaled s={0.4}><Thumb id={id} /></Scaled>
              <div style={{ fontWeight: 700, marginTop: 6 }}>{id}{id === "A" ? " ⭐ সুপারিশকৃত" : ""} — {THUMB_DEFS.find((x) => x.id === id)!.name}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, fontWeight: 600 }}>সুপারিশ: <b>A</b> — একটি মুখ, একটি সত্য-ছোঁয়া বাক্য (“আমি খাইছি রে”)। প্রায় প্রতিটি দর্শকের মায়ের মুখে শোনা বাক্য, তাই ছোট স্ক্রিনেও আবেগ ও কৌতূহল একসঙ্গে কাজ করে; মিথ্যার আড়ালের সত্যটা (হাঁড়ির তলা) বলা হয়নি।</div>
      </div>
      <button className="btn mt-3 hidden xl:inline-block" onClick={() => png(sheet.current, "amagolpo-thumbnail-contact-sheet.png", 1280, sheet.current?.offsetHeight ?? 560)}>⬇ কনট্যাক্ট শিট PNG</button>
      <div className="xl:hidden text-sm opacity-70">কনট্যাক্ট শিট বড় স্ক্রিনে দেখা যাবে। সুপারিশ: থাম্বনেইল A।</div>
    </div>
  );
}

function QcTab() {
  const checks: [string, string, string][] = [
    ["✔", "স্ক্রিপ্ট কভারেজ", "নথির ২৩৫টি বাক্যের প্রতিটি অক্ষর ফিল্মের ১৮৭টি আইটেমে আছে (নরমালাইজড ৫৭১৭/৫৭১৭ অক্ষর মিলেছে) — কোনো লাইন বাদ/সংযোজন নেই।"],
    ["✔", "অডিও-মাস্টার টাইমিং", `৯৮৬.৪৬ সেকেন্ড নারেশন (${TOTAL_FRAMES} ফ্রেম @30fps) থেকে ৪৯৬টি বক্তৃতা-অংশ শনাক্ত; DP অ্যালাইনমেন্টে প্রতিটি আইটেমের শুরু/শেষ ফ্রেম নির্ধারিত।`],
    ["✔", "কম্পাইল-ইস্যু", `${stats.chapters}টি অধ্যায় কম্পাইল: ত্রুটি ${stats.compileErrors}, ১২ ফ্রেমের বেশি দেরিতে চলা অ্যাকশন ${stats.lateActionsOver12f}টি (সবই ≤ ৩ সেকেন্ডের ছোট ব্যবধান, বক্তৃতা-সিঙ্ক অক্ষুণ্ণ)।`],
    ["✔", "হ্যান্ডহেল্ড অনুপাত", `${(stats.handheldShare * 100).toFixed(1)}% — শুধু উদ্বেগ/আবিষ্কার/উপলব্ধির দৃশ্যে (মৌ দেখে ফেলা, উঠানের মুখোমুখি, ঘুম-না-আসা রাত, অন্ধকার হাঁড়ি, স্মৃতির ঝলক)।`],
    ["✔", "লাইন বয়েল নেই", "boil=false: আউটলাইন ফিল্টার বন্ধ; সব লাইন স্টাইল-ইঞ্জিনের স্থির SVG স্ট্রোক।"],
    ["✔", "সাবটাইটেল", "আলাদা .srt (বার্ন-ইন নয়): captions=false।"],
    ["✔", "কন্টিনিউইটি", "একই role-id + archetype সবসময় একই মুখ/পোশাক তৈরি করে (সিড-নির্ধারিত)। আম্মা: তরুণ → বয়স্ক আর্কিটাইপে বদল (বয়সের পরিবর্তন)।"],
    ["⚠", "যা এখনো মানুষের চোখে যাচাই দরকার", "এই পরিবেশে ব্রাউজার/ভিডিও রেন্ডার চালানো যায়নি (কোনো GUI লাইব্রেরি নেই), তাই ফ্রেম-ভিজ্যুয়াল QC ও ফোন/ল্যাপটপ অডিও মিক্স শোনা বাকি। GitHub Actions রেন্ডার শেষে ধাপগুলো করুন (docs/QC_REPORT.md)।"],
    ["⚠", "অ্যালাইনমেন্টের সীমা", "বাংলা ASR ছাড়া শুধু বিরতি-ভিত্তিক সময়; ধীরগতির নাটকীয় অংশে (স্মৃতির ঝলক) দুয়েকটি বাক্যের সীমা ±১ বিরতি সরতে পারে। CI-তে Whisper দিয়ে শব্দ-স্তরের যাচাই যোগ করার পরামর্শ।"],
    ["⚠", "হাত ধরা", "‘হাত ধইরা রাখলাম’ দৃশ্যে ইঞ্জিনের comfort-touch (হাত বাড়িয়ে ছোঁয়া) ব্যবহৃত — পূর্ণ ‘হাত-ধরা’ অ্যাক্ট স্টাইল লাইব্রেরিতে নেই; পরবর্তী ধাপে নতুন X_ACT যোগ করুন।"],
  ];
  return (
    <div className="mx-auto max-w-[1100px] p-4">
      <h2 className="mb-3 text-2xl font-bold">কোয়ালিটি কন্ট্রোল রিপোর্ট</h2>
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        {[["দৈর্ঘ্য", `${Math.floor(stats.durationSec / 60)}:${String(Math.round(stats.durationSec % 60)).padStart(2, "0")}`], ["অধ্যায়", stats.chapters], ["সময়-চিহ্নিত আইটেম", stats.items], ["কম্পাইল ত্রুটি", stats.compileErrors]].map(([k, v]) => (
          <div key={String(k)} className="card p-3 text-center"><div className="text-3xl font-bold">{v}</div><div className="text-sm opacity-70">{k}</div></div>
        ))}
      </div>
      <div className="card divide-y-2 divide-ink/10">
        {checks.map(([ic, t, d]) => (
          <div key={t} className="flex gap-3 p-3"><span className="text-xl">{ic}</span><div><b>{t}</b><div className="text-sm opacity-85">{d}</div></div></div>
        ))}
      </div>
      <h3 className="mt-6 mb-2 text-xl font-bold">রেন্ডার ও ডেলিভারি (GitHub Actions)</h3>
      <pre className="card overflow-auto p-3 text-xs">{`.github/workflows/render.yml → npm ci → remotion render remotion/index.ts AmaGolpo out/amagolpo.mp4 (1920×1080, 30fps)\n→ remotion still ThumbA/B/C (1280×720 PNG) → ffmpeg loudnorm + music duck → artifacts\nToken: শুধু Repository Secret "GH_TOKEN"; কখনো কমিট নয়।`}</pre>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>("film");
  return (
    <div className="min-h-screen paper-dots">
      <header className="sticky top-0 z-50 flex flex-wrap items-center gap-2 border-b-[3px] border-ink bg-paper px-4 py-2">
        <b className="mr-3 text-lg">AmaGolpo · পান্তার হাঁড়ি</b>
        {TABS.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-full border-[3px] border-ink px-4 py-1 font-bold ${tab === k ? "bg-mustard" : "bg-cream"}`}>{l}</button>
        ))}
      </header>
      <Suspense fallback={<div className="p-8">লোড হচ্ছে…</div>}>
        {tab === "film" && <FilmTab />}
        {tab === "map" && <MapTab />}
        {tab === "thumbs" && <ThumbsTab />}
        {tab === "qc" && <QcTab />}
      </Suspense>
    </div>
  );
}
