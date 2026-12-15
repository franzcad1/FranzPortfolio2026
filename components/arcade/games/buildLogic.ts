// "Build the Level": place pieces, then a hero runs the level by itself. Pure logic, shared by the game and its solver.

export const COLS = 20;
export const ROWS = 10;
export const WALK = 3.0;
export const GRAV = 36;
export const SPRING_V = -20;
export const HERO_W = 0.3; // half width
export const HERO_H = 1.3;
const MAX_SECONDS = 20;

export type Piece = "block" | "bridge" | "spring";
export interface Placed { piece: Piece; x: number; y: number }
export type Inventory = Record<Piece, number>;

export interface Stage {
  id: string;
  title: string;
  intro: string;
  map: string[];
  inventory: Inventory;
  // Keep the pieces from the previous stage (the co-op change request).
  keep?: boolean;
  ticket?: string;
}

const PIT = (from: number, to: number, row: string, fill = ".") =>
  row.split("").map((c, i) => (i >= from && i <= to ? fill : c)).join("");
const EMPTY = ".".repeat(COLS);
const GROUND = "#".repeat(COLS);

export const STAGES: Stage[] = [
  {
    id: "gap", title: "STAGE 1: THE GAP",
    intro: "The hero runs right on his own. Get him across the pit to the flag.",
    map: [EMPTY, EMPTY, EMPTY, EMPTY, EMPTY, EMPTY, ".S...............F..", PIT(8, 10, GROUND), PIT(8, 10, GROUND), PIT(8, 10, GROUND, "^")],
    inventory: { block: 2, bridge: 1, spring: 0 },
  },
  {
    id: "wall", title: "STAGE 2: THE WALL",
    intro: "He can step up one tile, but no more. Get him over the wall.",
    map: [EMPTY, EMPTY, EMPTY, EMPTY, "..........#.........", "..........#.........", ".S........#......F..", GROUND, GROUND, GROUND],
    inventory: { block: 1, bridge: 0, spring: 1 },
  },
  {
    id: "plateau", title: "STAGE 3: THE PLATEAU",
    intro: "A pit and a tall cliff. You have one of everything, and a spare block.",
    map: [
      EMPTY, EMPTY, EMPTY, ".................F..",
      "...........#########", "...........#########", ".S.........#########",
      PIT(6, 7, GROUND), PIT(6, 7, GROUND), PIT(6, 7, GROUND, "^"),
    ],
    inventory: { block: 2, bridge: 1, spring: 1 },
  },
  {
    id: "change", title: "CHANGE REQUEST",
    intro: "The client moved the flag to the top of a tower. Update your build instead of starting over.",
    ticket: "CO-OP TICKET #204: Client wants the flag on the tower. Same level, one more spring.",
    map: [
      ".................F..", "...............#####", "...............#####", "...............#####",
      "...........#########", "...........#########", ".S.........#########",
      PIT(6, 7, GROUND), PIT(6, 7, GROUND), PIT(6, 7, GROUND, "^"),
    ],
    inventory: { block: 2, bridge: 1, spring: 2 },
    keep: true,
  },
];

export const cellsOf = (p: Placed): [number, number][] =>
  p.piece === "bridge" ? [[p.x, p.y], [p.x + 1, p.y], [p.x + 2, p.y]] : [[p.x, p.y]];

export function findMark(map: string[], ch: string): [number, number] {
  for (let y = 0; y < map.length; y++) {
    const x = map[y].indexOf(ch);
    if (x >= 0) return [x, y];
  }
  throw new Error(`missing ${ch}`);
}

export type Tile = "empty" | "solid" | "spike" | "spring" | "flag";

export function buildGrid(stage: Stage, placed: Placed[]): Tile[][] {
  const g: Tile[][] = stage.map.map((row) => row.split("").map((c) => (c === "#" ? "solid" : c === "^" ? "spike" : c === "F" ? "flag" : "empty")));
  for (const p of placed) {
    for (const [x, y] of cellsOf(p)) {
      if (x >= 0 && x < COLS && y >= 0 && y < ROWS) g[y][x] = p.piece === "spring" ? "spring" : "solid";
    }
  }
  return g;
}

// A piece may go on empty cells only (never the start or the flag).
export function canPlace(stage: Stage, placed: Placed[], p: Placed, ignoreIndex = -1): boolean {
  const g = buildGrid(stage, placed.filter((_, i) => i !== ignoreIndex));
  return cellsOf(p).every(([x, y]) => x >= 0 && x < COLS && y >= 0 && y < ROWS && g[y][x] === "empty" && stage.map[y][x] !== "S");
}

export interface Hero {
  x: number; y: number; vx: number; vy: number; dir: 1 | -1;
  onGround: boolean; springCool: number; turns: number; t: number;
}
export type Outcome = "running" | "win" | "spike" | "fall" | "stuck";

export function startHero(stage: Stage): Hero {
  const [sx, sy] = findMark(stage.map, "S");
  return { x: sx + 0.5, y: sy + 1, vx: WALK, vy: 0, dir: 1, onGround: true, springCool: 0, turns: 0, t: 0 };
}

const solidAt = (g: Tile[][], c: number, r: number) => {
  if (c < 0 || c >= COLS) return true;
  if (r < 0 || r >= ROWS) return false;
  return g[r][c] === "solid";
};

const boxHits = (g: Tile[][], x: number, y: number, test: (t: Tile, c: number, r: number) => boolean) => {
  const c0 = Math.floor(x - HERO_W);
  const c1 = Math.floor(x + HERO_W - 1e-6);
  const r0 = Math.floor(y - HERO_H);
  const r1 = Math.floor(y - 1e-6);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      if (c < 0 || c >= COLS) { if (test("solid", c, r)) return true; continue; }
      if (r < 0 || r >= ROWS) continue;
      if (test(g[r][c], c, r)) return true;
    }
  }
  return false;
};

const blockedAt = (g: Tile[][], x: number, y: number) => boxHits(g, x, y, (t) => t === "solid");

export function stepHero(g: Tile[][], h: Hero, dt: number): Outcome {
  h.t += dt;
  h.springCool = Math.max(0, h.springCool - dt);

  // Walk
  const nx = h.x + h.dir * WALK * dt;
  if (!blockedAt(g, nx, h.y)) {
    h.x = nx;
  } else if (h.onGround && !blockedAt(g, nx, h.y - 1) && !blockedAt(g, h.x, h.y - 1)) {
    h.x = nx;
    h.y -= 1;
  } else {
    h.dir = h.dir === 1 ? -1 : 1;
    h.turns++;
  }

  // Support under the feet?
  const supported = () => {
    const row = Math.floor(h.y + 1e-3);
    if (Math.abs(h.y - row) > 1e-3) return false;
    const c0 = Math.floor(h.x - HERO_W);
    const c1 = Math.floor(h.x + HERO_W - 1e-6);
    for (let c = c0; c <= c1; c++) if (solidAt(g, c, row)) return true;
    return false;
  };

  if (h.onGround && !supported()) h.onGround = false;

  if (!h.onGround) {
    h.vy += GRAV * dt;
    let ny = h.y + h.vy * dt;
    if (h.vy >= 0) {
      const row = Math.floor(ny + 1e-6);
      const c0 = Math.floor(h.x - HERO_W);
      const c1 = Math.floor(h.x + HERO_W - 1e-6);
      let land = false;
      if (h.y <= row + 1e-6) for (let c = c0; c <= c1; c++) if (solidAt(g, c, row)) land = true;
      if (land && ny >= row) { ny = row; h.vy = 0; h.onGround = true; }
    } else {
      const headRow = Math.floor(ny - HERO_H);
      const c0 = Math.floor(h.x - HERO_W);
      const c1 = Math.floor(h.x + HERO_W - 1e-6);
      let bump = false;
      for (let c = c0; c <= c1; c++) if (solidAt(g, c, headRow)) bump = true;
      if (bump) { ny = headRow + 1 + HERO_H; h.vy = 0; }
    }
    h.y = ny;
  }

  // Springs launch the hero when his centre is over one
  if (h.springCool <= 0) {
    const col = Math.floor(h.x);
    if (boxHits(g, h.x, h.y, (t, c) => t === "spring" && c === col)) {
      h.vy = SPRING_V;
      h.onGround = false;
      h.springCool = 0.25;
    }
  }

  if (boxHits(g, h.x, h.y, (t) => t === "spike")) return "spike";
  if (boxHits(g, h.x, h.y, (t) => t === "flag")) return "win";
  if (h.y > ROWS + 3) return "fall";
  // Turning around twice means he is pacing between obstacles, so there is no point watching on.
  if (h.turns >= 2 || h.t > MAX_SECONDS) return "stuck";
  return "running";
}

export interface RunResult { outcome: Outcome; path: [number, number][]; failAt: [number, number] | null }

// Runs the whole level instantly; the game uses this for the trace overlay.
export function simulate(stage: Stage, placed: Placed[]): RunResult {
  const g = buildGrid(stage, placed);
  const h = startHero(stage);
  const path: [number, number][] = [];
  let outcome: Outcome = "running";
  const dt = 1 / 60;
  let i = 0;
  while (outcome === "running") {
    outcome = stepHero(g, h, dt);
    if (i++ % 4 === 0) path.push([h.x, h.y - 0.65]);
    if (i > 60 * (MAX_SECONDS + 1)) break;
  }
  if (outcome === "running") outcome = "stuck";
  return { outcome, path, failAt: outcome === "win" ? null : [h.x, h.y - 0.65] };
}
