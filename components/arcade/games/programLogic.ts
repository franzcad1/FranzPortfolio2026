export type Cmd = "F" | "L" | "R" | "CALL";
export interface Slot { cmd: Cmd; n: number }
// 0 = east, 1 = south, 2 = west, 3 = north
export type Dir = 0 | 1 | 2 | 3;
export interface Pose { x: number; y: number; dir: Dir }

export const COLS = 8;
export const ROWS = 5;
export const MAX_REPEAT = 6;
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

export interface Stage {
  id: string;
  title: string;
  intro: string;
  map: string[];
  startDir: Dir;
  mainSlots: number;
  routineSlots: number;
  counts: boolean;
  call: boolean;
  // Keep the player's program when this stage starts (used for the change request).
  keepProgram?: boolean;
}

const STAIRS = [
  "....D...",
  ".....#..",
  "....##..",
  "...##...",
  "S.##....",
];

export const STAGES: Stage[] = [
  {
    id: "sequence", title: "STAGE 1: SEQUENCE",
    intro: "Drag commands into the program, then press RUN. Get to the lab door.",
    map: ["........", "....D...", "..#...#.", ".S#..#..", "........"],
    startDir: 0, mainSlots: 8, routineSlots: 0, counts: false, call: false,
  },
  {
    id: "loops", title: "STAGE 2: LOOPS",
    intro: "Not enough slots for every step. Tap a block to repeat it (x2, x3...).",
    map: ["......#D", "..#..#..", "........", "....##..", "S...#..."],
    startDir: 0, mainSlots: 8, routineSlots: 0, counts: true, call: false,
  },
  {
    id: "routines", title: "STAGE 3: ROUTINES",
    intro: "This path repeats one pattern. Build it once in the ROUTINE, then call it.",
    map: STAIRS,
    startDir: 0, mainSlots: 3, routineSlots: 4, counts: true, call: true,
  },
  {
    id: "change", title: "CHANGE REQUEST",
    intro: "The lab just moved! Update your program instead of starting over.",
    map: STAIRS.map((r, y) => (y === 0 ? "......D." : r)),
    startDir: 0, mainSlots: 3, routineSlots: 4, counts: true, call: true, keepProgram: true,
  },
];

export function findTile(map: string[], ch: string): [number, number] {
  for (let y = 0; y < map.length; y++) {
    const x = map[y].indexOf(ch);
    if (x >= 0) return [x, y];
  }
  throw new Error(`missing ${ch}`);
}

export const isBlocked = (map: string[], x: number, y: number) =>
  x < 0 || y < 0 || x >= COLS || y >= ROWS || map[y][x] === "#";

export interface Step { action: "F" | "L" | "R"; main: number; routine: number | null }

export function expand(main: (Slot | null)[], routine: (Slot | null)[]): Step[] {
  const steps: Step[] = [];
  const run = (slot: Slot, main: number, routineIdx: number | null) => {
    for (let i = 0; i < slot.n; i++) steps.push({ action: slot.cmd as "F" | "L" | "R", main, routine: routineIdx });
  };
  main.forEach((slot, mi) => {
    if (!slot) return;
    if (slot.cmd === "CALL") {
      for (let rep = 0; rep < slot.n; rep++) {
        routine.forEach((rs, ri) => {
          if (rs && rs.cmd !== "CALL") run(rs, mi, ri);
        });
      }
    } else {
      run(slot, mi, null);
    }
  });
  return steps;
}

export function applyStep(map: string[], pose: Pose, action: "F" | "L" | "R"): { pose: Pose; bonk: boolean } {
  if (action === "L") return { pose: { ...pose, dir: ((pose.dir + 3) % 4) as Dir }, bonk: false };
  if (action === "R") return { pose: { ...pose, dir: ((pose.dir + 1) % 4) as Dir }, bonk: false };
  const x = pose.x + DX[pose.dir];
  const y = pose.y + DY[pose.dir];
  if (isBlocked(map, x, y)) return { pose, bonk: true };
  return { pose: { ...pose, x, y }, bonk: false };
}

export type Outcome = "won" | "bonk" | "short";

// Runs a whole program instantly. Arriving on the door ends the run as a win.
export function simulate(stage: Stage, steps: Step[]): Outcome {
  const [dx, dy] = findTile(stage.map, "D");
  const [sx, sy] = findTile(stage.map, "S");
  let pose: Pose = { x: sx, y: sy, dir: stage.startDir };
  for (const s of steps) {
    const r = applyStep(stage.map, pose, s.action);
    if (r.bonk) return "bonk";
    pose = r.pose;
    if (pose.x === dx && pose.y === dy) return "won";
  }
  return "short";
}
