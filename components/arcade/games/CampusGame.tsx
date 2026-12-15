"use client";
import { useEffect, useRef, useState } from "react";
import { GameShell, type GameProps } from "./GameShell";
import { PixelSprite } from "./PixelSprite";
import { DOOR, FACADE, ICONS, LABELS, LAWN, PAVER_A, PAVER_B, START_PAD, objectAt } from "./campusArt";
import { COLS, MAX_REPEAT, ROWS, STAGES, applyStep, expand, findTile, type Cmd, type Pose, type Slot, type Stage } from "./programLogic";

type StripName = "main" | "routine";
type Target = { strip: StripName; i: number } | "palette" | null;
type Status = "idle" | "running" | "won" | "bonk" | "short";

interface Drag {
  cmd: Cmd;
  n: number;
  from: { strip: StripName; i: number } | null;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
  target: Target;
}

const STEP_MS = 380;
const DRAG_THRESHOLD = 6;
const BLOCK_PX = 44;

const startPose = (st: Stage): Pose => {
  const [x, y] = findTile(st.map, "S");
  return { x, y, dir: st.startDir };
};
const emptySlots = (n: number): (Slot | null)[] => Array.from({ length: n }, () => null);

const hitTest = (x: number, y: number): Target => {
  for (const el of document.elementsFromPoint(x, y)) {
    const ds = (el as HTMLElement).dataset;
    if (ds?.slot) {
      const [strip, i] = ds.slot.split(":");
      return { strip: strip as StripName, i: Number(i) };
    }
    if (ds?.palette) return "palette";
  }
  return null;
};

export function CampusGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [stageIdx, setStageIdx] = useState(0);
  const [main, setMain] = useState<(Slot | null)[]>(() => emptySlots(STAGES[0].mainSlots));
  const [routine, setRoutine] = useState<(Slot | null)[]>(() => emptySlots(STAGES[0].routineSlots));
  const [pose, setPose] = useState<Pose>(() => startPose(STAGES[0]));
  const [status, setStatus] = useState<Status>("idle");
  const [active, setActive] = useState<{ main: number; routine: number | null } | null>(null);
  const [msg, setMsg] = useState("");
  const [drag, setDragState] = useState<Drag | null>(null);

  const stage = STAGES[stageIdx];
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const handlers = useRef<{ move: (e: PointerEvent) => void; up: () => void }>({ move: () => {}, up: () => {} });

  const setDrag = (d: Drag | null) => {
    dragRef.current = d;
    setDragState(d);
  };

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => clearTimer, []);

  const reset = () => {
    clearTimer();
    setPose(startPose(stage));
    setStatus("idle");
    setActive(null);
    setMsg("");
  };

  const clearAll = () => {
    if (status === "running") return;
    reset();
    setMain(emptySlots(stage.mainSlots));
    setRoutine(emptySlots(stage.routineSlots));
  };

  const loadStage = (idx: number) => {
    const st = STAGES[idx];
    clearTimer();
    setStageIdx(idx);
    if (!st.keepProgram) {
      setMain(emptySlots(st.mainSlots));
      setRoutine(emptySlots(st.routineSlots));
    }
    setPose(startPose(st));
    setStatus("idle");
    setActive(null);
    setMsg("");
  };

  const run = () => {
    if (status === "running") return;
    const steps = expand(main, routine);
    if (!steps.length) {
      setMsg("Add some commands first.");
      return;
    }
    clearTimer();
    let cur = startPose(stage);
    setPose(cur);
    setStatus("running");
    setMsg("");
    const [dx, dy] = findTile(stage.map, "D");
    let i = 0;
    const tick = () => {
      const s = steps[i];
      setActive({ main: s.main, routine: s.routine });
      const r = applyStep(stage.map, cur, s.action);
      if (r.bonk) {
        setStatus("bonk");
        setMsg("Bonk! Something is in the way. Fix the highlighted block.");
        return;
      }
      cur = r.pose;
      setPose(cur);
      if (cur.x === dx && cur.y === dy) {
        setStatus("won");
        setActive(null);
        return;
      }
      i++;
      if (i >= steps.length) {
        setStatus("short");
        setActive(null);
        setMsg("Out of instructions before reaching the door.");
        return;
      }
      timer.current = setTimeout(tick, STEP_MS);
    };
    timer.current = setTimeout(tick, 200);
  };

  const startDrag = (e: React.PointerEvent, cmd: Cmd, n: number, from: Drag["from"]) => {
    if (status === "running" || status === "won") return;
    e.preventDefault();
    if (status !== "idle") reset();
    setDrag({ cmd, n, from, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, moved: false, target: null });
  };

  const move = (e: PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const moved = d.moved || Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > DRAG_THRESHOLD;
    setDrag({ ...d, x: e.clientX, y: e.clientY, moved, target: moved ? hitTest(e.clientX, e.clientY) : null });
  };

  const up = () => {
    const d = dragRef.current;
    if (!d) return;
    setDrag(null);
    const m = [...main];
    const r = [...routine];
    const arr = (s: StripName) => (s === "main" ? m : r);

    if (!d.moved) {
      if (!d.from) {
        const free = m.findIndex((s) => s === null);
        if (free >= 0) {
          m[free] = { cmd: d.cmd, n: 1 };
          setMain(m);
        }
      } else if (stage.counts) {
        const cur = arr(d.from.strip)[d.from.i];
        if (cur) {
          arr(d.from.strip)[d.from.i] = { ...cur, n: (cur.n % MAX_REPEAT) + 1 };
          setMain(m);
          setRoutine(r);
        }
      }
      return;
    }

    const target = d.target;
    const item: Slot = { cmd: d.cmd, n: d.n };
    if (target && target !== "palette") {
      if (target.strip === "routine" && d.cmd === "CALL") return;
      if (target.strip === "routine" && stage.routineSlots === 0) return;
      if (d.from) arr(d.from.strip)[d.from.i] = null;
      const dst = arr(target.strip);
      const prev = dst[target.i];
      dst[target.i] = item;
      if (d.from && prev && !(d.from.strip === "routine" && prev.cmd === "CALL")) arr(d.from.strip)[d.from.i] = prev;
    } else if (d.from) {
      arr(d.from.strip)[d.from.i] = null;
    }
    setMain(m);
    setRoutine(r);
  };

  useEffect(() => {
    handlers.current = { move, up };
  });

  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => handlers.current.move(e);
    const onUp = () => handlers.current.up();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging]);

  const removeSlot = (strip: StripName, i: number) => {
    if (status === "running") return;
    if (status !== "idle") reset();
    if (strip === "main") setMain((s) => s.map((v, k) => (k === i ? null : v)));
    else setRoutine((s) => s.map((v, k) => (k === i ? null : v)));
  };

  const [doorX, doorY] = findTile(stage.map, "D");
  const [startX, startY] = findTile(stage.map, "S");
  const used = main.filter(Boolean).length + routine.filter(Boolean).length;
  const palette: Cmd[] = stage.call ? ["F", "L", "R", "CALL"] : ["F", "L", "R"];
  const lastStage = stageIdx === STAGES.length - 1;
  const TW = 100 / COLS;
  const TH = 100 / ROWS;

  const slotView = (strip: StripName, slots: (Slot | null)[]) => (
    <div className="flex flex-wrap gap-2">
      {slots.map((slot, i) => {
        const isActive = active && (strip === "main" ? active.main === i : active.routine === i);
        const isTarget = typeof drag?.target === "object" && drag.target?.strip === strip && drag.target.i === i;
        const beingDragged = drag?.moved && drag.from?.strip === strip && drag.from.i === i;
        return (
          <div
            key={i}
            data-slot={`${strip}:${i}`}
            onPointerDown={(e) => slot && startDrag(e, slot.cmd, slot.n, { strip, i })}
            className="relative flex items-center justify-center"
            style={{
              width: BLOCK_PX, height: BLOCK_PX,
              background: isTarget ? `${accentColor}33` : slot ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)",
              border: `2px ${slot ? "solid" : "dashed"} ${isActive ? (status === "bonk" ? "#ff2d78" : accentColor) : isTarget ? accentColor : "rgba(255,255,255,0.25)"}`,
              boxShadow: isActive ? `0 0 10px ${status === "bonk" ? "#ff2d78" : accentColor}` : "none",
              cursor: slot ? "grab" : "default",
              opacity: beingDragged ? 0.3 : 1,
              touchAction: "none",
            }}
          >
            {slot && <PixelSprite rows={ICONS[slot.cmd]} scale={3} />}
            {slot && stage.counts && (
              <span className="absolute text-[9px]" style={{ right: 2, bottom: 0, fontFamily: "var(--font-pixel)", color: accentColor, textShadow: "0 1px 0 #000" }}>
                ×{slot.n}
              </span>
            )}
            {slot && (
              <button
                aria-label="Remove block"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => removeSlot(strip, i)}
                className="absolute text-[9px] leading-none"
                style={{ right: 1, top: 1, color: "var(--fg-muted)", background: "none", border: "none", cursor: "pointer", padding: 1 }}
              >
                ✕
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

  const label = (text: string, extra?: string) => (
    <p className="text-[9px] mb-2" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>
      {text} {extra && <span style={{ color: "var(--fg-muted)" }}>{extra}</span>}
    </p>
  );

  return (
    <GameShell
      title={stage.title}
      instructions={stage.intro}
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
    >
      <div className="w-full flex flex-col md:flex-row gap-4 items-start select-none" style={{ maxWidth: 640 }}>
        {/* Campus */}
        <div className="w-full md:w-[330px] shrink-0">
          <div
            style={{
              border: `4px solid ${status === "bonk" ? "#ff2d78" : "#141318"}`,
              boxShadow: `0 0 0 2px ${accentColor}55, 0 6px 0 rgba(0,0,0,0.4)`,
              background: "#a8a7b5",
              transform: status === "bonk" ? "translateX(3px)" : "none",
              transition: "transform 0.1s",
            }}
          >
          {/* Academic building along the top of the quad */}
          <div className="relative" style={{ aspectRatio: "64 / 10", borderBottom: "3px solid #141318" }}>
            <PixelSprite rows={FACADE} />
            <span
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-2 text-[6px] whitespace-nowrap"
              style={{ fontFamily: "var(--font-pixel)", color: "#ffe600", background: "#141318", border: "1px solid #ffe60099" }}
            >
              COMPUTER SCIENCE
            </span>
          </div>
          <div className="relative" style={{ aspectRatio: `${COLS} / ${ROWS}` }}>
            {stage.map.flatMap((row, y) =>
              row.split("").map((ch, x) => {
                const pos: React.CSSProperties = { position: "absolute", left: `${x * TW}%`, top: `${y * TH}%`, width: `${TW}%`, height: `${TH}%` };
                const isObstacle = ch === "#";
                const base = isObstacle ? LAWN : x === startX && y === startY ? START_PAD : (x + y) % 2 ? PAVER_A : PAVER_B;
                return (
                  <div key={`${x}-${y}`} style={pos}>
                    <PixelSprite rows={base} />
                    {isObstacle && (
                      <div style={{ position: "absolute", inset: 0 }}>
                        <PixelSprite rows={objectAt(x, y)} />
                      </div>
                    )}
                    {x === doorX && y === doorY && (
                      <div style={{ position: "absolute", inset: 0 }}>
                        <PixelSprite rows={DOOR} />
                      </div>
                    )}
                  </div>
                );
              }),
            )}

            {/* Facing marker */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute", left: `${pose.x * TW}%`, top: `${pose.y * TH}%`, width: `${TW}%`, height: `${TH}%`,
                transition: `left ${STEP_MS * 0.8}ms linear, top ${STEP_MS * 0.8}ms linear`, pointerEvents: "none",
              }}
            >
              <svg viewBox="0 0 10 10" width="100%" height="100%" style={{ transform: `rotate(${pose.dir * 90}deg)`, transition: "transform 0.15s" }}>
                <polygon points="9.4,5 7.4,3.4 7.4,6.6" fill={accentColor} />
              </svg>
            </div>

            {/* Shadow */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: `${(pose.x + 0.5) * TW}%`,
                bottom: `${(ROWS - pose.y - 1) * TH + TH * 0.05}%`,
                width: `${TW * 0.6}%`,
                height: `${TH * 0.14}%`,
                transform: "translateX(-50%)",
                background: "rgba(0,0,0,0.35)",
                borderRadius: "50%",
                transition: `left ${STEP_MS * 0.8}ms linear, bottom ${STEP_MS * 0.8}ms linear`,
                pointerEvents: "none",
              }}
            />

            {/* Character */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sprites/Level2Idle.gif"
              alt=""
              aria-hidden="true"
              style={{
                position: "absolute",
                left: `${(pose.x + 0.5) * TW}%`,
                bottom: `${(ROWS - pose.y - 1) * TH}%`,
                height: `${TH * 1.7}%`,
                transform: `translateX(-50%) scaleX(${pose.dir === 2 ? -1 : 1})`,
                transition: `left ${STEP_MS * 0.8}ms linear, bottom ${STEP_MS * 0.8}ms linear`,
                imageRendering: "pixelated",
                pointerEvents: "none",
              }}
            />
          </div>
          </div>
          <p className="text-[9px] mt-3" style={{ fontFamily: "var(--font-pixel)", color: accentColor, textShadow: "0 1px 0 #000" }}>
            STAGE {stageIdx + 1}/{STAGES.length}
          </p>
        </div>

        {/* Program */}
        <div
          className="flex-1 w-full min-w-0 rounded p-3"
          style={{ background: "rgba(10,10,18,0.88)", border: "3px solid #141318", boxShadow: `inset 0 0 0 2px ${accentColor}66` }}
        >
          {label("PROGRAM", `${main.filter(Boolean).length}/${stage.mainSlots} slots`)}
          {slotView("main", main)}

          {stage.routineSlots > 0 && (
            <div className="mt-3">
              {label("ROUTINE", `${routine.filter(Boolean).length}/${stage.routineSlots} slots`)}
              {slotView("routine", routine)}
            </div>
          )}

          <div className="mt-3" data-palette="1">
            {label("BLOCKS", "drag into a slot, or tap to add")}
            <div className="flex flex-wrap gap-2">
              {palette.map((cmd) => (
                <div
                  key={cmd}
                  onPointerDown={(e) => startDrag(e, cmd, 1, null)}
                  className="flex flex-col items-center justify-center gap-1"
                  style={{ width: BLOCK_PX + 8, padding: 4, background: "rgba(255,255,255,0.06)", border: "2px solid #141318", cursor: "grab", touchAction: "none" }}
                >
                  <PixelSprite rows={ICONS[cmd]} scale={3} />
                  <span className="text-[7px]" style={{ fontFamily: "var(--font-pixel)", color: "var(--fg-muted)" }}>{LABELS[cmd]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button
              onClick={run}
              disabled={status === "running"}
              className="px-3 py-2"
              style={{ fontFamily: "var(--font-pixel)", fontSize: 8, color: "var(--bg)", background: accentColor, border: "2px solid #141318", opacity: status === "running" ? 0.5 : 1, cursor: "pointer" }}
            >
              ▶ RUN
            </button>
            <button
              onClick={reset}
              className="px-3 py-2"
              style={{ fontFamily: "var(--font-pixel)", fontSize: 8, color: "var(--fg)", background: "rgba(255,255,255,0.08)", border: "2px solid #141318", cursor: "pointer" }}
            >
              RESET
            </button>
            <button
              onClick={clearAll}
              disabled={status === "running" || used === 0}
              className="px-3 py-2"
              style={{
                fontFamily: "var(--font-pixel)", fontSize: 8, color: "var(--fg)", background: "rgba(255,255,255,0.08)",
                border: "2px solid #141318", cursor: "pointer", opacity: status === "running" || used === 0 ? 0.4 : 1,
              }}
            >
              CLEAR
            </button>
          </div>
          <p className="text-xs mt-3" style={{ color: "var(--fg-muted)", minHeight: "2.4em" }}>{msg}</p>
        </div>
      </div>

      {drag?.moved && (
        <div
          aria-hidden="true"
          className="flex items-center justify-center"
          style={{
            position: "fixed", left: drag.x - BLOCK_PX / 2, top: drag.y - BLOCK_PX / 2, width: BLOCK_PX, height: BLOCK_PX,
            background: "rgba(40,40,60,0.95)", border: `2px solid ${accentColor}`, pointerEvents: "none", zIndex: 60,
            boxShadow: "0 6px 0 rgba(0,0,0,0.35)",
          }}
        >
          <PixelSprite rows={ICONS[drag.cmd]} scale={3} />
        </div>
      )}

      {status === "won" && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center" style={{ background: "rgba(5,5,12,0.9)" }}>
          <p className="text-[10px] mb-3" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>
            {lastStage ? "BUILD COMPLETE" : "STAGE CLEAR"} · {used} BLOCK{used === 1 ? "" : "S"} USED
          </p>
          <p className="text-sm mb-6" style={{ color: "var(--fg)", maxWidth: 440 }}>
            {lastStage
              ? "You broke it into small pieces, reused what worked, and adapted when the requirements changed."
              : stageIdx === 2
                ? "One routine, called four times. But requirements never stay put..."
                : "Nice. Next one adds a new idea."}
          </p>
          <button
            onClick={() => (lastStage ? onComplete() : loadStage(stageIdx + 1))}
            className="px-6 py-3 transition-opacity hover:opacity-80"
            style={{ fontFamily: "var(--font-pixel)", fontSize: 10, background: accentColor, color: "var(--bg)", border: "3px solid #141318", cursor: "pointer" }}
          >
            {lastStage ? "CONTINUE >" : "NEXT STAGE >"}
          </button>
        </div>
      )}
    </GameShell>
  );
}
