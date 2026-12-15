import { PALETTE, makeSprite } from "./pixelArt";

// Search-result "listing" platforms, 38x10: blue title, green URL, grey snippet, stars, map pin.
const result = (title: string) =>
  makeSprite(38, 10, (d) => {
    d.rect(1, 1, 36, 8, "w");
    d.rect(3, 2, 18, 1, title);
    d.rect(3, 4, 9, 1, "L");
    d.rect(3, 6, 24, 1, "a");
    for (let i = 0; i < 5; i++) d.px(25 + i * 2, 3, "y");
    d.px(34, 5, "r"); d.rect(34, 6, 1, 2, "r");
  });

const client = makeSprite(38, 10, (d) => {
  d.rect(1, 1, 36, 8, "y"); d.rect(1, 1, 36, 2, "o");
  d.rect(3, 4, 15, 1, "Y"); d.rect(3, 6, 22, 1, "w");
  for (let i = 0; i < 5; i++) d.px(25 + i * 2, 4, "w");
  d.rect(30, 6, 5, 2, "o"); d.px(30, 5, "o"); d.px(32, 5, "o"); d.px(34, 5, "o");
});

// A sponsored result: looks like a platform, breaks after one bounce.
const ad = makeSprite(38, 10, (d) => {
  d.rect(1, 1, 36, 8, "w"); d.rect(1, 1, 36, 2, "o");
  d.rect(3, 4, 9, 4, "o"); d.rect(4, 5, 1, 3, "w"); d.rect(6, 5, 1, 3, "w"); d.rect(4, 5, 3, 1, "w"); d.rect(4, 6, 3, 1, "w"); d.rect(8, 5, 2, 3, "y");
  d.rect(14, 5, 12, 1, "a");
  d.px(30, 3, "G"); d.px(31, 4, "G"); d.px(30, 5, "G"); d.px(31, 6, "G"); d.px(30, 7, "G");
});

const keyword = makeSprite(12, 12, (d) => {
  d.rect(1, 1, 8, 8, "a"); d.rect(2, 2, 6, 6, "t"); d.px(3, 3, "w"); d.px(4, 3, "w"); d.rect(9, 9, 2, 2, "N");
});
const speed = makeSprite(12, 12, (d) => {
  d.rect(6, 1, 4, 2, "y"); d.rect(5, 3, 4, 2, "y"); d.rect(3, 5, 6, 2, "y"); d.rect(5, 7, 3, 2, "y"); d.rect(4, 9, 3, 1, "y");
});
const reviews = makeSprite(12, 12, (d) => {
  d.rect(5, 1, 2, 2, "y"); d.rect(4, 3, 4, 2, "y"); d.rect(1, 5, 10, 2, "y"); d.rect(2, 7, 8, 2, "y");
  d.rect(2, 9, 3, 1, "y"); d.rect(7, 9, 3, 1, "y"); d.px(5, 4, "w");
});
const schema = makeSprite(12, 12, (d) => {
  d.rect(1, 1, 10, 10, "P"); d.rect(2, 2, 8, 8, "p");
  d.px(5, 3, "w"); d.px(4, 4, "w"); d.px(3, 5, "w"); d.px(4, 6, "w"); d.px(5, 7, "w");
  d.px(7, 3, "w"); d.px(8, 4, "w"); d.px(9, 5, "w"); d.px(8, 6, "w"); d.px(7, 7, "w");
});

const bat = makeSprite(14, 14, (d) => {
  d.rect(5, 3, 4, 7, "d"); d.px(5, 2, "d"); d.px(8, 2, "d");
  d.rect(1, 5, 4, 3, "P"); d.rect(9, 5, 4, 3, "P"); d.px(1, 8, "P"); d.px(12, 8, "P");
  d.px(6, 5, "r"); d.px(8, 5, "r"); d.px(6, 9, "w"); d.px(8, 9, "w");
});
const blob = makeSprite(14, 14, (d) => {
  d.rect(2, 4, 10, 8, "R"); d.rect(3, 3, 8, 1, "R"); d.rect(4, 2, 6, 1, "R"); d.rect(3, 4, 2, 1, "r");
  d.rect(4, 6, 2, 2, "w"); d.rect(8, 6, 2, 2, "w"); d.px(5, 7, "k"); d.px(8, 7, "k");
  d.px(4, 5, "k"); d.px(5, 5, "k"); d.px(9, 5, "k"); d.px(8, 5, "k"); d.rect(5, 10, 4, 1, "k");
  d.rect(10, 1, 3, 1, "y"); d.px(11, 0, "y");
});
const ghost = makeSprite(14, 14, (d) => {
  d.rect(3, 2, 8, 10, "a"); d.rect(2, 4, 10, 8, "a");
  d.px(4, 11, "."); d.px(7, 11, "."); d.px(10, 11, ".");
  d.rect(4, 5, 2, 2, "k"); d.rect(8, 5, 2, 2, "k"); d.rect(6, 8, 2, 2, "k");
});
const snail = makeSprite(14, 14, (d) => {
  d.rect(6, 3, 6, 6, "o"); d.rect(7, 4, 4, 4, "O"); d.px(8, 5, "o"); d.px(9, 6, "o");
  d.rect(2, 8, 11, 3, "s"); d.rect(1, 6, 3, 3, "s"); d.px(2, 4, "s"); d.px(2, 3, "k"); d.px(3, 7, "k");
});

export const ART = {
  cards: [result("B"), result("b"), result("P"), result("T")],
  client, ad,
  power: { keyword, speed, reviews, schema },
  enemy: { bat, blob, ghost, snail },
};

export function toCanvas(rows: string[]): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = rows[0].length;
  c.height = rows.length;
  const ctx = c.getContext("2d")!;
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === ".") return;
      ctx.fillStyle = PALETTE[ch];
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return c;
}
