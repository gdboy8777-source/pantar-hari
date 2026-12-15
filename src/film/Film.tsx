import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, useCurrentFrame } from "remotion";
import { EpisodeFrame } from "../engine/Episode";
import { film, TOTAL_FRAMES, type Shot } from "./film";

export const FILM_W = 1920;
export const FILM_H = 1080;
export { TOTAL_FRAMES };

/** one chapter = one deterministic Timeline; the frame is a pure function of (timeline, local frame) */
const ChapterView: React.FC<{ ch: Shot }> = ({ ch }) => {
  const f = useCurrentFrame();
  const len = ch.end - ch.start;
  const fadeIn = ch.start === 0 ? 0 : interpolate(f, [0, 12], [1, 0], { extrapolateRight: "clamp" });
  const fadeOut = ch.end >= TOTAL_FRAMES - 1 ? interpolate(f, [len - 45, len], [0, 1], { extrapolateLeft: "clamp" }) : interpolate(f, [len - 10, len], [0, 1], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#14101a" }}>
      <EpisodeFrame tl={ch.tl} f={Math.min(f, ch.tl.duration - 1)} handheld={ch.handheld ?? 0} bubbles boil={false} grain={false} debug={false} focus="authored" captions={false} />
      <AbsoluteFill style={{ background: "#14101a", opacity: Math.max(fadeIn, fadeOut), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const AmaGolpoFilm: React.FC<{ audioSrc: string }> = ({ audioSrc }) => {
  const shots = useMemo(() => film(), []);
  return (
    <AbsoluteFill style={{ background: "#14101a" }}>
      {shots.map((ch) => (
        <Sequence key={ch.key} from={ch.start} durationInFrames={ch.end - ch.start} premountFor={30}>
          <ChapterView ch={ch} />
        </Sequence>
      ))}
      <Audio src={audioSrc} volume={1} />
    </AbsoluteFill>
  );
};
