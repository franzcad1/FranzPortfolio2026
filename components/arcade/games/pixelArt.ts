// Palette sampled from the Level 1 character sprite (outline, jacket brown, jeans blue, off-white).
export const PALETTE: Record<string, string> = {
  k: "#141318",
  w: "#dfdde8", a: "#c3c2ce", g: "#a8a7b5", G: "#6b6a7c", d: "#3a394a",
  n: "#836a49", N: "#5a472f", c: "#a88a5e",
  b: "#3f6fb5", B: "#244877",
  o: "#e0833a", O: "#a8501f", y: "#f0c04a", Y: "#b98a24",
  r: "#e04070", R: "#962a4c", t: "#1fd6e8", T: "#137a8a",
  l: "#5cc060", L: "#2d7a3a", e: "#8ee08a", p: "#a57ae0", P: "#5f3f9a", s: "#f0b88a",
};

interface Draw {
  rect: (x: number, y: number, w: number, h: number, ch: string) => void;
  px: (x: number, y: number, ch: string) => void;
}

// Draws with the callback, then (optionally) adds a 1px dark outline around everything.
export function makeSprite(w: number, h: number, draw: (d: Draw) => void, outline = true): string[] {
  const g: string[][] = Array.from({ length: h }, () => Array<string>(w).fill("."));
  const px = (x: number, y: number, ch: string) => {
    if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = ch;
  };
  draw({
    px,
    rect: (x, y, rw, rh, ch) => {
      for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) px(xx, yy, ch);
    },
  });
  const out = g.map((r) => [...r]);
  if (!outline) return out.map((r) => r.join(""));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (g[y][x] !== ".") continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (g[y + dy]?.[x + dx] ?? ".") !== ".");
      if (near) out[y][x] = "k";
    }
  }
  return out.map((r) => r.join(""));
}
