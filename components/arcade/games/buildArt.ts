import { makeSprite } from "./pixelArt";
import type { Piece } from "./buildLogic";

// Part icons, 16x16. On the stage they are drawn at half size (one 8x8 tile).
const block = makeSprite(16, 16, (d) => {
  d.rect(1, 1, 14, 14, "o");
  d.rect(1, 1, 14, 2, "y");
  d.rect(1, 5, 14, 1, "O"); d.rect(1, 10, 14, 1, "O");
  d.rect(7, 2, 1, 3, "O"); d.rect(4, 6, 1, 4, "O"); d.rect(11, 6, 1, 4, "O"); d.rect(7, 11, 1, 4, "O");
  d.rect(1, 13, 14, 2, "O");
});

const bridge = makeSprite(16, 16, (d) => {
  d.rect(0, 6, 16, 5, "n");
  d.rect(0, 6, 16, 1, "c");
  d.rect(5, 6, 1, 5, "N"); d.rect(10, 6, 1, 5, "N");
  d.rect(0, 10, 16, 1, "N");
  d.rect(1, 2, 2, 8, "N"); d.rect(13, 2, 2, 8, "N");
  d.rect(1, 3, 14, 1, "c"); d.px(8, 4, "c"); d.px(7, 4, "c"); d.px(9, 4, "c");
});

const spring = makeSprite(16, 16, (d) => {
  d.rect(2, 13, 12, 2, "G");
  d.rect(4, 11, 8, 1, "a"); d.rect(5, 9, 6, 1, "a"); d.rect(4, 7, 8, 1, "a");
  d.rect(5, 10, 1, 1, "g"); d.rect(10, 8, 1, 1, "g"); d.rect(5, 12, 1, 1, "g");
  d.rect(2, 3, 12, 4, "r"); d.rect(2, 3, 12, 1, "e"); d.rect(2, 6, 12, 1, "R");
});

export const PART_ART: Record<Piece, string[]> = { block, bridge, spring };

export interface PartInfo { piece: Piece; name: string; blurb: string }
export const PARTS: PartInfo[] = [
  { piece: "block", name: "Block", blurb: "A solid tile. The hero can step up one tile, but not two." },
  { piece: "bridge", name: "Bridge", blurb: "Three tiles wide. Lay it over a gap, or raise it to make a ramp." },
  { piece: "spring", name: "Spring", blurb: "Launches the hero about five tiles up. Place it just before a wall." },
];
