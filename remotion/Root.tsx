import React from "react";
import { Composition, staticFile } from "remotion";
import { AmaGolpoFilm, FILM_H, FILM_W, TOTAL_FRAMES } from "../src/film/Film";
import { Thumb, THUMB_H, THUMB_W } from "../src/thumbs/Thumbs";
import "../src/index.css";

const mk = (id: "A" | "B" | "C") => () => <Thumb id={id} />;
const ThumbA = mk("A"), ThumbB = mk("B"), ThumbC = mk("C");

export const Root: React.FC = () => (
  <>
    <Composition id="AmaGolpo" component={AmaGolpoFilm as never} durationInFrames={TOTAL_FRAMES} fps={30} width={FILM_W} height={FILM_H} defaultProps={{ audioSrc: staticFile("narration.mp3") } as never} />
    <Composition id="ThumbA" component={ThumbA} durationInFrames={1} fps={30} width={THUMB_W} height={THUMB_H} />
    <Composition id="ThumbB" component={ThumbB} durationInFrames={1} fps={30} width={THUMB_W} height={THUMB_H} />
    <Composition id="ThumbC" component={ThumbC} durationInFrames={1} fps={30} width={THUMB_W} height={THUMB_H} />
  </>
);
