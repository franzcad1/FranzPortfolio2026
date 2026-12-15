import { makeSprite } from "./pixelArt";

// ── Terrain (16x16, no outline) ────────────────────────────────────────────

export const PAVER_A = makeSprite(16, 16, (d) => {
  d.rect(0, 0, 16, 16, "g");
  d.rect(0, 0, 16, 1, "G"); d.rect(0, 8, 16, 1, "G");
  d.rect(0, 0, 1, 8, "G"); d.rect(8, 8, 1, 8, "G");
  d.rect(2, 2, 4, 1, "a"); d.rect(10, 10, 4, 1, "a");
  d.px(11, 4, "a"); d.px(4, 5, "G"); d.px(5, 12, "a"); d.px(13, 13, "G");
}, false);

export const PAVER_B = makeSprite(16, 16, (d) => {
  d.rect(0, 0, 16, 16, "g");
  d.rect(0, 0, 16, 1, "G"); d.rect(0, 8, 16, 1, "G");
  d.rect(8, 0, 1, 8, "G"); d.rect(0, 8, 1, 8, "G");
  d.rect(10, 2, 4, 1, "a"); d.rect(2, 10, 4, 1, "a");
  d.px(3, 4, "a"); d.px(12, 5, "G"); d.px(11, 12, "a"); d.px(4, 13, "G");
}, false);

export const LAWN = makeSprite(16, 16, (d) => {
  d.rect(0, 0, 16, 16, "L");
  for (const [x, y] of [[2, 3], [3, 2], [9, 5], [10, 6], [5, 10], [6, 11], [12, 12], [13, 11], [1, 13], [14, 2], [7, 14], [11, 1]]) d.px(x, y, "l");
  d.px(7, 8, "w"); d.px(12, 8, "y"); d.px(3, 12, "r");
}, false);

export const START_PAD = makeSprite(16, 16, (d) => {
  d.rect(0, 0, 16, 16, "g");
  d.rect(0, 0, 16, 1, "G"); d.rect(0, 8, 16, 1, "G"); d.rect(0, 0, 1, 8, "G"); d.rect(8, 8, 1, 8, "G");
  d.rect(2, 2, 12, 12, "T"); d.rect(3, 3, 10, 10, "t"); d.rect(5, 5, 6, 6, "T");
}, false);

// Building entrance: brick wall, striped awning, glass doors, lit sign.
export const DOOR = makeSprite(16, 16, (d) => {
  d.rect(0, 0, 16, 16, "N");
  for (const y of [3, 7, 11, 15]) d.rect(0, y, 16, 1, "n");
  for (const [x, y] of [[3, 1], [11, 5], [5, 5], [13, 9], [2, 9], [9, 13]]) d.rect(x, y, 1, 2, "n");
  d.rect(4, 0, 8, 2, "y"); d.rect(5, 0, 6, 1, "Y");
  d.rect(1, 2, 14, 3, "T");
  for (const x of [1, 5, 9, 13]) d.rect(x, 2, 2, 3, "t");
  d.rect(3, 5, 10, 11, "d");
  d.rect(4, 6, 4, 10, "B"); d.rect(8, 6, 4, 10, "B"); d.rect(8, 6, 1, 10, "d");
  d.px(5, 7, "t"); d.px(5, 8, "t"); d.px(10, 7, "t");
  d.px(7, 11, "y"); d.px(9, 11, "y");
  d.rect(2, 15, 12, 1, "a");
}, false);

// ── Campus objects (16x16, outlined) ───────────────────────────────────────

const TREE = makeSprite(16, 16, (d) => {
  d.rect(5, 1, 6, 1, "l"); d.rect(3, 2, 10, 1, "l"); d.rect(2, 3, 12, 4, "l");
  d.rect(3, 7, 10, 2, "L"); d.rect(5, 9, 6, 1, "L"); d.rect(9, 5, 5, 2, "L");
  d.rect(4, 3, 3, 1, "e"); d.px(3, 4, "e"); d.rect(8, 2, 2, 1, "e"); d.px(5, 5, "e");
  d.rect(7, 10, 2, 4, "N"); d.px(8, 11, "n"); d.rect(6, 14, 4, 1, "N");
});

const BENCH = makeSprite(16, 16, (d) => {
  d.rect(2, 5, 12, 2, "c"); d.rect(2, 7, 12, 1, "n");
  d.rect(2, 8, 12, 2, "n"); d.rect(2, 8, 12, 1, "c");
  d.rect(2, 5, 1, 6, "N"); d.rect(13, 5, 1, 6, "N");
  d.rect(3, 10, 2, 4, "N"); d.rect(11, 10, 2, 4, "N");
});

const LAMP = makeSprite(16, 16, (d) => {
  d.rect(5, 1, 6, 4, "d"); d.rect(6, 2, 4, 2, "y"); d.px(7, 2, "w");
  d.rect(7, 5, 2, 8, "d"); d.rect(5, 13, 6, 1, "G"); d.rect(6, 12, 4, 1, "G");
  d.px(7, 6, "G"); d.px(7, 8, "G");
});

const BIKE_RACK = makeSprite(16, 16, (d) => {
  d.rect(2, 6, 5, 1, "a"); d.rect(2, 6, 1, 7, "a"); d.rect(6, 6, 1, 7, "a");
  d.rect(9, 6, 5, 1, "a"); d.rect(9, 6, 1, 7, "a"); d.rect(13, 6, 1, 7, "a");
  d.rect(1, 13, 14, 1, "G");
  d.rect(4, 8, 2, 2, "r"); d.rect(11, 8, 2, 2, "b");
});

const BUSH = makeSprite(16, 16, (d) => {
  d.rect(2, 6, 12, 8, "l"); d.rect(4, 4, 5, 3, "l"); d.rect(9, 3, 5, 4, "l");
  d.rect(2, 11, 12, 3, "L"); d.rect(9, 8, 5, 2, "L");
  d.px(4, 5, "e"); d.px(10, 4, "e"); d.px(3, 8, "e"); d.px(6, 9, "e");
  d.px(5, 10, "r"); d.px(11, 7, "y"); d.px(8, 12, "r");
});

const FOUNTAIN = makeSprite(16, 16, (d) => {
  d.rect(1, 9, 14, 5, "a"); d.rect(1, 9, 14, 1, "w"); d.rect(2, 10, 12, 3, "t"); d.rect(3, 11, 4, 1, "w");
  d.rect(7, 4, 2, 6, "a"); d.rect(5, 6, 6, 1, "a");
  d.px(8, 1, "t"); d.px(7, 2, "t"); d.px(9, 2, "t"); d.px(6, 3, "t"); d.px(10, 3, "t"); d.px(8, 3, "w");
});

const BIN = makeSprite(16, 16, (d) => {
  d.rect(4, 4, 8, 2, "d"); d.rect(5, 6, 6, 8, "G");
  d.rect(5, 9, 6, 3, "l"); d.rect(7, 10, 2, 1, "w");
});

// Mix is weighted toward trees so the quad feels leafy.
const OBJECTS = [TREE, BENCH, LAMP, BIKE_RACK, BUSH, FOUNTAIN, BIN];
const PICK = [0, 4, 1, 0, 2, 5, 0, 3, 6, 4, 0, 1];
export const objectAt = (x: number, y: number) => OBJECTS[PICK[(x * 5 + y * 3) % PICK.length]];

// Brick academic building shown along the top of the quad.
export const FACADE = makeSprite(64, 10, (d) => {
  d.rect(0, 0, 64, 10, "N");
  for (const y of [3, 5, 7]) d.rect(0, y, 64, 1, "n");
  d.rect(0, 0, 64, 2, "d"); d.rect(0, 2, 64, 1, "G");
  for (let i = 0; i < 6; i++) {
    const x = 4 + i * 10;
    d.rect(x, 3, 6, 4, "Y"); d.rect(x + 1, 4, 4, 2, i % 3 === 1 ? "B" : "y"); d.rect(x + 3, 3, 1, 4, "Y");
  }
  d.rect(0, 8, 64, 2, "G"); d.rect(0, 8, 64, 1, "a");
}, false);

// ── Command icons (8x8) ────────────────────────────────────────────────────

const tint = (rows: string[], ch: string) => rows.map((r) => r.replace(/w/g, ch));

const ICON_F = [
  "...ww...", "..wwww..", ".wwwwww.", "...ww...", "...ww...", "...ww...", "...ww...", "........",
];
const ICON_L = [
  "........", "...w....", "..ww....", ".wwwwww.", ".wwwwww.", "..ww....", "...w....", "........",
];
const ICON_R = [
  "........", "....w...", "....ww..", ".wwwwww.", ".wwwwww.", "....ww..", "....w...", "........",
];
const ICON_CALL = [
  "wwwwwwww", "w......w", "w.w....w", "w.ww...w", "w.www..w", "w.ww...w", "w.w....w", "wwwwwwww",
];

export const ICONS = {
  F: tint(ICON_F, "l"),
  L: tint(ICON_L, "y"),
  R: tint(ICON_R, "o"),
  CALL: tint(ICON_CALL, "p"),
};

export const LABELS = { F: "STEP", L: "LEFT", R: "RIGHT", CALL: "ROUTINE" } as const;
