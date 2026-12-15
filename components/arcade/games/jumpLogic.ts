// Vertical-climb game logic. World y grows downward; the climb goes toward negative y.

export const W = 150;
export const H = 200;
export const GRAV = 900;
export const JUMP_V = -420;
export const SPRING_V = -650;
export const ROCKET_VY = -340;
export const MOVE = 125;
export const PW = 10;
export const PH = 26;
export const PLAT_W = 38;
export const PLAT_H = 10;
export const POWER_SIZE = 12;
export const ENEMY_SIZE = 14;

export type PlatKind = "normal" | "moving" | "breaking" | "start" | "page" | "goal";
export interface Plat {
  id: number; kind: PlatKind; x: number; y: number; w: number; skin: number;
  vx: number; minX: number; maxX: number; broken: boolean; page: number;
}
export type PowerKind = "keyword" | "speed" | "reviews" | "schema";
export interface Power { id: number; kind: PowerKind; x: number; y: number; taken: boolean }
export type EnemyKind = "bat" | "blob" | "ghost" | "snail";
export interface Enemy { id: number; kind: EnemyKind; x: number; y: number; baseX: number; baseY: number; phase: number; dead: boolean; platId: number }
export interface Level { plats: Plat[]; powers: Power[]; enemies: Enemy[]; height: number; pageH: number }

export interface LevelOpts { movingRate: number; breakRate: number; powerRate: number; enemyRate: number }

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function makeLevel(seed: number, height: number, pageH: number, opts: LevelOpts): Level {
  const rnd = mulberry32(seed);
  let id = 0;
  const plats: Plat[] = [];
  const powers: Power[] = [];
  const enemies: Enemy[] = [];

  const add = (p: Partial<Plat> & { kind: PlatKind; x: number; y: number; w: number }): Plat => {
    const plat: Plat = { id: id++, skin: 0, vx: 0, minX: 4, maxX: W - PLAT_W - 4, broken: false, page: 0, ...p };
    plats.push(plat);
    return plat;
  };

  add({ kind: "start", x: W / 2 - (PLAT_W + 10) / 2, y: 0, w: PLAT_W + 10 });
  let y = 0;
  let x = W / 2 - PLAT_W / 2;
  let sincePower = 3;
  let pageIdx = 0;

  for (;;) {
    const gap = 42 + rnd() * 34;
    const ny = y - gap;
    const boundary = -(pageIdx + 1) * pageH;
    if (pageH > 0 && ny <= boundary && -boundary < height - 40) {
      pageIdx++;
      add({ kind: "page", x: 0, y: boundary, w: W, page: pageIdx });
      y = boundary;
      x = W / 2 - PLAT_W / 2;
      continue;
    }
    if (ny <= -height + 14) break;
    y = ny;
    x = clamp(x + (rnd() - 0.5) * 110, 4, W - PLAT_W - 4);
    const moving = rnd() < opts.movingRate;
    const plat = add({
      kind: moving ? "moving" : "normal", x, y, w: PLAT_W, skin: Math.floor(rnd() * 4),
      vx: moving ? (rnd() < 0.5 ? -1 : 1) * (22 + rnd() * 14) : 0,
    });

    if (rnd() < opts.breakRate) {
      const bx = clamp(rnd() * (W - PLAT_W), 4, W - PLAT_W - 4);
      if (Math.abs(bx - x) > 24) add({ kind: "breaking", x: bx, y: y + (rnd() - 0.5) * 26, w: PLAT_W, skin: 0 });
    }

    if (sincePower >= 4 && rnd() < opts.powerRate) {
      const r = rnd();
      const kind: PowerKind = r < 0.4 ? "keyword" : r < 0.6 ? "reviews" : r < 0.8 ? "schema" : "speed";
      powers.push({ id: id++, kind, x: x + PLAT_W / 2 - POWER_SIZE / 2, y: y - POWER_SIZE, taken: false });
      sincePower = 0;
    } else {
      sincePower++;
    }

    if (-y > 260 && rnd() < opts.enemyRate) {
      const r = rnd();
      const kind: EnemyKind = r < 0.3 ? "bat" : r < 0.55 ? "blob" : r < 0.8 ? "ghost" : "snail";
      const phase = rnd() * 6.28;
      if (kind === "snail") {
        enemies.push({ id: id++, kind, x: x + 14, y: y - 7, baseX: x + 14, baseY: y - 7, phase, dead: false, platId: plat.id });
      } else if (kind === "bat") {
        enemies.push({ id: id++, kind, x: W / 2, y: y - 34, baseX: W / 2, baseY: y - 34, phase, dead: false, platId: -1 });
      } else {
        const ex = clamp(x + (rnd() < 0.5 ? -50 : 50), 12, W - 12);
        enemies.push({ id: id++, kind, x: ex, y: y - 30, baseX: ex, baseY: y - 30, phase, dead: false, platId: -1 });
      }
    }
  }

  add({ kind: "goal", x: 0, y: -height, w: W });
  return { plats, powers, enemies, height, pageH };
}

export interface Player {
  x: number; y: number; vx: number; vy: number; face: 1 | -1;
  shield: number; glide: number; rocket: number; hurt: number; landed: number;
}
export type EvType = "land" | "spring" | "rocket" | "shield" | "glide" | "hurt" | "stomp" | "break" | "page" | "goal" | "respawn";
export interface Ev { type: EvType; page?: number; kind?: PowerKind }
export interface State {
  level: Level; p: Player; t: number; camY: number; best: number;
  cpY: number; cpX: number; done: boolean; events: Ev[]; falls: number; collected: number;
}

export function createState(level: Level): State {
  const start = level.plats[0];
  const x = start.x + start.w / 2;
  return {
    level,
    p: { x, y: 0, vx: 0, vy: JUMP_V, face: 1, shield: 0, glide: 0, rocket: 0, hurt: 0, landed: 0 },
    t: 0, camY: -130, best: 0, cpY: 0, cpX: x, done: false, events: [], falls: 0, collected: 0,
  };
}

export const progress = (s: State) => clamp(-s.best / s.level.height, 0, 1);

export function stepWorld(s: State, dir: -1 | 0 | 1, dt: number) {
  const { level: lv, p } = s;
  s.t += dt;
  s.events = [];

  for (const pl of lv.plats) {
    if (pl.kind !== "moving") continue;
    pl.x += pl.vx * dt;
    if (pl.x < pl.minX) { pl.x = pl.minX; pl.vx = -pl.vx; }
    else if (pl.x > pl.maxX) { pl.x = pl.maxX; pl.vx = -pl.vx; }
  }
  for (const e of lv.enemies) {
    if (e.dead) continue;
    if (e.kind === "bat") {
      e.x = e.baseX + Math.sin(s.t * 1.1 + e.phase) * (W / 2 - 12);
      e.y = e.baseY + Math.sin(s.t * 3 + e.phase) * 5;
    } else if (e.kind === "blob") {
      e.y = e.baseY + Math.sin(s.t * 2.2 + e.phase) * 3;
    } else if (e.kind === "ghost") {
      if (e.y > s.camY && e.y < s.camY + H) e.x += Math.sign(p.x - e.x) * 16 * dt;
      e.y = e.baseY + Math.sin(s.t * 1.7 + e.phase) * 4;
    } else {
      const host = lv.plats.find((pl) => pl.id === e.platId);
      if (host) { e.x = host.x + 14 + Math.sin(s.t * 0.6 + e.phase) * 10; e.y = host.y - 7; }
    }
  }

  p.shield = p.shield > 0 ? p.shield - dt : 0;
  p.glide = Math.max(0, p.glide - dt);
  p.hurt = Math.max(0, p.hurt - dt);
  p.landed = Math.max(0, p.landed - dt);

  p.vx += (dir * MOVE - p.vx) * Math.min(1, 14 * dt);
  p.x += p.vx * dt;
  if (dir !== 0) p.face = dir > 0 ? 1 : -1;
  if (p.x < -PW / 2) p.x = W + PW / 2;
  else if (p.x > W + PW / 2) p.x = -PW / 2;

  const prevY = p.y;
  if (p.rocket > 0) {
    p.rocket -= dt;
    p.vy = ROCKET_VY;
  } else {
    p.vy += (p.glide > 0 && p.vy > 0 ? GRAV * 0.25 : GRAV) * dt;
    if (p.glide > 0 && p.vy > 110) p.vy = 110;
  }
  p.y += p.vy * dt;

  if (p.vy > 0 && p.rocket <= 0) {
    for (const pl of lv.plats) {
      if (pl.broken) continue;
      if (prevY <= pl.y + 0.001 && p.y >= pl.y && p.x + PW / 2 > pl.x && p.x - PW / 2 < pl.x + pl.w) {
        p.y = pl.y;
        p.vy = JUMP_V;
        p.landed = 0.12;
        s.events.push({ type: "land" });
        if (pl.kind === "breaking") { pl.broken = true; s.events.push({ type: "break" }); }
        if ((pl.kind === "page" || pl.kind === "start") && pl.y < s.cpY + 0.5 && pl.y !== s.cpY) {
          s.cpY = pl.y;
          s.cpX = pl.kind === "page" ? W / 2 : pl.x + pl.w / 2;
          s.events.push({ type: "page", page: pl.page });
        }
        if (pl.kind === "goal") { s.done = true; s.events.push({ type: "goal" }); }
        break;
      }
    }
  }

  const px0 = p.x - PW / 2;
  const py0 = p.y - PH;
  for (const pw of lv.powers) {
    if (pw.taken) continue;
    if (px0 < pw.x + POWER_SIZE && px0 + PW > pw.x && py0 < pw.y + POWER_SIZE && py0 + PH > pw.y) {
      pw.taken = true;
      s.collected++;
      if (pw.kind === "keyword") { p.vy = SPRING_V; s.events.push({ type: "spring", kind: pw.kind }); }
      else if (pw.kind === "speed") { p.rocket = 1.1; s.events.push({ type: "rocket", kind: pw.kind }); }
      else if (pw.kind === "reviews") { p.shield = 10; s.events.push({ type: "shield", kind: pw.kind }); }
      else { p.glide = 6; s.events.push({ type: "glide", kind: pw.kind }); }
    }
  }

  for (const e of lv.enemies) {
    if (e.dead) continue;
    const ex = e.x - ENEMY_SIZE / 2;
    const ey = e.y - ENEMY_SIZE / 2;
    if (px0 < ex + ENEMY_SIZE && px0 + PW > ex && py0 < ey + ENEMY_SIZE && py0 + PH > ey) {
      if (p.rocket > 0) { e.dead = true; s.events.push({ type: "stomp" }); }
      else if (p.vy > 0 && prevY <= ey + 4) { e.dead = true; p.vy = JUMP_V * 0.95; s.events.push({ type: "stomp" }); }
      else if (p.hurt <= 0) {
        if (p.shield > 0) { p.shield = 0; e.dead = true; s.events.push({ type: "hurt" }); }
        else { p.hurt = 1; p.vy = Math.max(p.vy, 140); s.events.push({ type: "hurt" }); }
      }
    }
  }

  if (p.y < s.best) s.best = p.y;
  if (p.y - 95 < s.camY) s.camY = p.y - 95;

  if (p.y > s.camY + H + 24) {
    s.falls++;
    p.y = s.cpY;
    p.x = s.cpX;
    p.vx = 0;
    p.vy = JUMP_V;
    p.rocket = 0;
    s.camY = p.y - 130;
    s.events.push({ type: "respawn" });
  }
}
