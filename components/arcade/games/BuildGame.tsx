"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { GameShell, type GameProps } from "./GameShell";
import { BuildWorld, VH, VW, T, type Ghost } from "./BuildWorld";
import { PartsDesk } from "./PartsDesk";
import { LabBackdrop } from "./LabBackdrop";
import { PixelSprite } from "./PixelSprite";
import { PART_ART } from "./buildArt";
import { useDrag } from "./useDrag";
import { COLS, ROWS, STAGES, buildGrid, canPlace, cellsOf, simulate, startHero, stepHero, type Hero, type Outcome, type Piece, type Placed } from "./buildLogic";

type Mode = "build" | "run" | "result";
interface Bubble { text: string; key: number; bad: boolean; x: number; y: number }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }

// A 2:1 panorama: as wide as the screen allows, and no taller than fits above the desk.
const WIDTH = "min(100%, calc((100svh - 330px) * 2), 1120px)";
const SUBTITLE = "The kid who played games is now designing them in university.";

const HINTS: Partial<Record<Outcome, string>> = {
  spike: "He fell into the pit. Fill the gap, or lay a bridge over it.",
  stuck: "Something blocked him and he turned around. Try a spring over tall walls, or a step up.",
  fall: "He fell out of the world.",
};
const LINES: Partial<Record<Outcome, string>> = {
  spike: "OUCH! Spikes!",
  stuck: "...Is this the whole level? I'm just pacing.",
  fall: "Whoaaa—",
  win: "Flag! Ship it!",
};

const remainingOf = (inventory: Record<Piece, number>, placed: Placed[]): Record<Piece, number> => ({
  block: inventory.block - placed.filter((p) => p.piece === "block").length,
  bridge: inventory.bridge - placed.filter((p) => p.piece === "bridge").length,
  spring: inventory.spring - placed.filter((p) => p.piece === "spring").length,
});

const CSS = `
@keyframes bg-bubble { 0%{transform:translate(-50%,-100%) scale(0.6);opacity:0} 20%{transform:translate(-50%,-100%) scale(1.05);opacity:1} 100%{transform:translate(-50%,-100%) scale(1);opacity:1} }
@keyframes bg-ticket { 0%,100%{transform:rotate(2.5deg)} 50%{transform:rotate(1.5deg)} }
@keyframes bg-banner { from{transform:translateY(10px);opacity:0} to{transform:translateY(0);opacity:1} }
`;

export function BuildGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [stageIdx, setStageIdx] = useState(0);
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [selected, setSelected] = useState<Piece | null>(null);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [mode, setMode] = useState<Mode>("build");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [trace, setTrace] = useState(true);
  const [hoverPart, setHoverPart] = useState<Piece | null>(null);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [finished, setFinished] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<Hero | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const stage = STAGES[stageIdx];
  const remaining = remainingOf(stage.inventory, placed);
  const lastStage = stageIdx === STAGES.length - 1;
  // After a failed run you can go straight back to editing: any change returns to build mode.
  const editable = mode === "build" || (mode === "result" && outcome !== "win");
  const leaveResult = () => {
    if (mode !== "result") return;
    setMode("build");
    setOutcome(null);
    setBubble(null);
  };

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const cellAt = (cx: number, cy: number): [number, number] | null => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return null;
    const c = Math.floor(((cx - r.left) / r.width) * COLS);
    const row = Math.floor(((cy - r.top) / r.height) * ROWS);
    if (c < 0 || c >= COLS || row < 0 || row >= ROWS) return null;
    return [c, row];
  };

  const placeHero = (h: Pick<Hero, "x" | "y" | "dir" | "vy">) => {
    const img = heroImgRef.current;
    if (!img) return;
    img.style.left = `${((h.x - 0.45) / COLS) * 100}%`;
    img.style.top = `${((h.y - 1.8) / ROWS) * 100}%`;
    img.style.transform = `scaleX(${h.dir}) ${h.vy < -8 ? "scale(0.9,1.12)" : ""}`;
  };

  // In build mode the hero waits on the start pad.
  useEffect(() => {
    if (mode !== "build") return;
    const img = heroImgRef.current;
    if (img) img.style.opacity = "1";
    placeHero(startHero(stage));
  }, [mode, stage]);

  const makeGhost = (piece: Piece | null, cell: [number, number] | null): Ghost | null => {
    if (!piece || !cell) return null;
    const p: Placed = { piece, x: piece === "bridge" ? cell[0] - 1 : cell[0], y: cell[1] };
    return { piece, cells: cellsOf(p), valid: canPlace(stage, placed, p) };
  };

  const place = (piece: Piece, cell: [number, number] | null, fromIdx?: number) => {
    if (!editable || !cell) return;
    leaveResult();
    const base = fromIdx !== undefined ? placed.filter((_, i) => i !== fromIdx) : placed;
    if (fromIdx === undefined && remaining[piece] <= 0) return;
    const p: Placed = { piece, x: piece === "bridge" ? cell[0] - 1 : cell[0], y: cell[1] };
    if (!canPlace(stage, base, p)) return;
    setPlaced([...base, p]);
    setSelected(null);
  };

  const { drag, startDrag } = useDrag<{ piece: Piece; idx?: number }>(
    (p, target, pt) => {
      setHoverCell(null);
      if (!editable) return;
      if (target === "stage") place(p.piece, cellAt(pt.x, pt.y), p.idx);
      else if (p.idx !== undefined) {
        leaveResult();
        setPlaced((list) => list.filter((_, i) => i !== p.idx));
      }
    },
    (p) => {
      if (!editable) return;
      leaveResult();
      if (p.idx !== undefined) setPlaced((list) => list.filter((_, i) => i !== p.idx));
      else setSelected((s) => (s === p.piece ? null : p.piece));
    },
  );

  const movingPiece = drag?.moved ? drag.payload.piece : null;
  const movingIdx = drag?.moved && drag.payload.idx !== undefined ? drag.payload.idx : null;
  const ghost = mode === "build" ? makeGhost(movingPiece ?? selected, hoverCell) : null;
  const traceRes = useMemo(() => (trace && mode === "build" ? simulate(stage, placed) : null), [trace, mode, stage, placed]);

  const run = () => {
    if (!editable) return;
    setSelected(null);
    setBubble(null);
    setOutcome(null);
    setMode("run");
  };

  // Cancel a run at any time and go back to building.
  const stop = () => {
    if (mode !== "run") return;
    particlesRef.current.length = 0;
    canvasRef.current?.getContext("2d")?.clearRect(0, 0, VW, VH);
    setMode("build");
    setBubble(null);
    setOutcome(null);
  };

  // Hero test run (and the celebration afterwards).
  useEffect(() => {
    if (mode === "build") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.imageSmoothingEnabled = false;
    const parts = particlesRef.current;
    const grid = buildGrid(stage, placed);
    const STEP = 1 / 60;
    // Playback speed only. The physics step is unchanged, so jumps and the trace stay identical.
    const SPEED = 2;
    let hero: Hero;
    let done = mode === "result";
    if (mode === "run") {
      hero = startHero(stage);
      heroRef.current = hero;
      parts.length = 0;
      if (heroImgRef.current) heroImgRef.current.style.opacity = "1";
    } else {
      hero = heroRef.current ?? startHero(stage);
    }

    const emit = (x: number, y: number, n: number, colors: string[], speed: number) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.4 + Math.random() * 0.6);
        parts.push({ x: x * T, y: y * T, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.4, life: 0.5 + Math.random() * 0.5, color: colors[i % colors.length], size: 1 + Math.random() * 1.2 });
      }
    };

    const finish = (out: Outcome) => {
      done = true;
      const key = Date.now();
      const bx = Math.min(Math.max(hero.x, 2), COLS - 2);
      const by = Math.min(hero.y, ROWS - 2);
      setOutcome(out);
      setMode("result");
      setBubble({ text: LINES[out] ?? "", key, bad: out !== "win", x: bx, y: by });
      if (out === "spike" || out === "fall") {
        emit(hero.x, hero.y - 0.5, 18, ["#ff4a4a", "#f0c04a", "#ffffff"], 90);
        if (heroImgRef.current) heroImgRef.current.style.opacity = "0";
      } else if (out === "win") {
        emit(hero.x, hero.y - 1, 60, ["#f0c04a", "#e04070", "#1fd6e8", "#5cc060", "#ffffff"], 110);
        if (lastStage) timers.current.push(setTimeout(() => setFinished(true), 1800));
      }
    };

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      acc += Math.min(0.05, (now - last) / 1000) * SPEED;
      last = now;
      while (acc >= STEP) {
        if (!done) {
          const wasAir = !hero.onGround;
          const out = stepHero(grid, hero, STEP);
          if (hero.springCool > 0.22) emit(hero.x, hero.y, 10, ["#e04070", "#fff"], 70);
          else if (wasAir && hero.onGround) emit(hero.x, hero.y, 4, ["#c8b07a", "#8a6644"], 30);
          if (out !== "running") finish(out);
        }
        for (const p of parts) { p.x += p.vx * STEP; p.y += p.vy * STEP; p.vy += 140 * STEP; p.life -= STEP; }
        for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
        acc -= STEP;
      }
      if (!done || (mode === "result" && heroImgRef.current?.style.opacity !== "0")) placeHero(hero);
      ctx.clearRect(0, 0, VW, VH);
      for (const p of parts) {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      if (mode === "result" && parts.length === 0) return;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // The run reads the stage and pieces as they were when it started.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const retry = () => {
    setMode("build");
    setOutcome(null);
    setBubble(null);
  };

  const nextStage = () => {
    const next = STAGES[stageIdx + 1];
    setStageIdx(stageIdx + 1);
    if (!next.keep) setPlaced([]);
    setMode("build");
    setOutcome(null);
    setBubble(null);
  };

  const onPartDown = (e: React.PointerEvent, piece: Piece) => startDrag(e, { piece });
  const onPieceDown = (e: React.PointerEvent, idx: number) => {
    if (editable) startDrag(e, { piece: placed[idx].piece, idx });
  };

  const px = { fontFamily: "var(--font-pixel)" } as const;
  const hint = mode === "build" ? stage.intro : mode === "run" ? "Running the build..." : outcome === "win" ? "Level clear!" : HINTS[outcome ?? "stuck"] ?? "";

  return (
    <GameShell
      title="LEVEL 2: BUILD THE LEVEL"
      instructions={hint}
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
      backdrop={<LabBackdrop />}
      subtitle={SUBTITLE}
      contentWidth={WIDTH}
    >
      <style>{CSS}</style>
      {/* The level runs on a lab monitor */}
      <div
        className="select-none flex flex-col items-center"
        style={{
          width: WIDTH, padding: "12px 12px 8px", borderRadius: 14, border: "4px solid #0b0c11",
          background: "linear-gradient(180deg, #2c303c 0%, #1a1c25 100%)",
          boxShadow: `0 0 0 2px ${accentColor}33, 0 30px 60px rgba(0,0,0,0.65), inset 0 2px 0 rgba(255,255,255,0.12)`,
        }}
      >
        <div
          ref={stageRef}
          data-drop="stage"
          className="relative w-full overflow-hidden"
          style={{
            aspectRatio: "2 / 1", border: "3px solid #05060a", borderRadius: 4,
            boxShadow: `0 0 28px ${accentColor}33, inset 0 0 0 1px rgba(255,255,255,0.08)`, background: "#2f5f9a", touchAction: "none",
            cursor: selected ? "copy" : "default",
          }}
          onPointerMove={(e) => setHoverCell(cellAt(e.clientX, e.clientY))}
          onPointerLeave={() => setHoverCell(null)}
          onClick={(e) => { if (editable && selected) place(selected, cellAt(e.clientX, e.clientY)); }}
        >
          <BuildWorld
            stage={stage}
            placed={placed}
            ghost={ghost}
            showGrid={mode === "build" && (selected !== null || movingPiece !== null)}
            trace={traceRes}
            movingIdx={movingIdx}
            onPieceDown={onPieceDown}
            accent={accentColor}
          />
          <canvas ref={canvasRef} width={VW} height={VH} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", imageRendering: "pixelated", pointerEvents: "none" }} />

          {/* The hero is your own character */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={heroImgRef}
            src="/sprites/Level2Idle.gif"
            alt=""
            aria-hidden="true"
            style={{ position: "absolute", left: "5%", top: "50%", width: `${(0.9 / COLS) * 100}%`, height: `${(1.8 / ROWS) * 100}%`, objectFit: "contain", imageRendering: "pixelated", pointerEvents: "none", transformOrigin: "50% 100%", zIndex: 3 }}
          />

          <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 1px, transparent 1px 3px)", zIndex: 4 }} />

          <span className="absolute left-2 top-2 text-[8px] px-1.5 py-0.5" style={{ ...px, color: accentColor, background: "rgba(0,0,0,0.65)", zIndex: 6 }}>
            {stage.title}
          </span>

          {mode === "run" && (
            <button
              onClick={stop}
              className="absolute left-1/2"
              style={{ top: "4%", transform: "translateX(-50%)", zIndex: 8, fontFamily: "var(--font-pixel)", fontSize: 9, color: "#fff", background: "#e04070", border: "3px solid #141318", padding: "8px 14px", cursor: "pointer", boxShadow: "0 6px 0 rgba(0,0,0,0.4)" }}
            >
              ■ STOP
            </button>
          )}

          {stage.ticket && mode === "build" && (
            <div className="gm-ticket absolute right-3 top-3" style={{ zIndex: 6, maxWidth: 210, animation: "bg-ticket 4s ease-in-out infinite", background: "#f6e27a", color: "#3b2a0b", padding: "10px 12px", boxShadow: "0 8px 0 rgba(0,0,0,0.35)", border: "2px solid #b98a24" }}>
              <div aria-hidden="true" style={{ position: "absolute", left: "50%", top: -7, width: 36, height: 12, transform: "translateX(-50%)", background: "rgba(255,255,255,0.55)" }} />
              <p style={{ ...px, fontSize: 7, color: "#b02a2a", marginBottom: 4 }}>NEW TICKET</p>
              <p style={{ fontSize: 12, lineHeight: 1.3, fontWeight: 600 }}>{stage.ticket}</p>
            </div>
          )}

          {bubble && (
            <div
              key={bubble.key}
              className="gm-bubble absolute pointer-events-none"
              style={{
                left: `${(bubble.x / COLS) * 100}%`, top: `${((bubble.y - 2) / ROWS) * 100}%`, maxWidth: 230, zIndex: 7,
                transform: "translate(-50%, -100%)", animation: "bg-bubble 0.3s ease-out forwards",
              }}
            >
              <div style={{ background: "#fff", color: "#141318", border: `3px solid ${bubble.bad ? "#e04070" : "#141318"}`, borderRadius: 8, padding: "6px 9px", boxShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
                <p style={{ ...px, fontSize: 7, color: bubble.bad ? "#e04070" : "#3f6fb5", marginBottom: 3 }}>YOU</p>
                <p style={{ fontSize: 13, lineHeight: 1.3 }}>{bubble.text}</p>
              </div>
              <div style={{ width: 12, height: 12, background: "#fff", borderRight: `3px solid ${bubble.bad ? "#e04070" : "#141318"}`, borderBottom: `3px solid ${bubble.bad ? "#e04070" : "#141318"}`, transform: "translateX(-50%) rotate(45deg)", marginLeft: "50%", marginTop: -7 }} />
            </div>
          )}

          {mode === "result" && (
            <div className="absolute inset-x-0 flex flex-col items-center gap-2" style={{ top: "20%", zIndex: 8, animation: "bg-banner 0.4s ease-out" }}>
              {outcome === "win" ? (
                <>
                  <p style={{ ...px, fontSize: 14, color: "#f0c04a", textShadow: "0 2px 0 #000" }}>LEVEL CLEAR!</p>
                  {!lastStage && (
                    <button onClick={nextStage} style={{ ...px, fontSize: 10, color: "var(--bg)", background: accentColor, border: "3px solid #141318", padding: "10px 16px", cursor: "pointer" }}>
                      NEXT LEVEL ▶
                    </button>
                  )}
                </>
              ) : (
                <button onClick={retry} style={{ ...px, fontSize: 10, color: "var(--bg)", background: accentColor, border: "3px solid #141318", padding: "10px 16px", cursor: "pointer" }}>
                  ↺ TRY AGAIN
                </button>
              )}
            </div>
          )}
        </div>

        {/* Monitor chin: lab label and a power light */}
        <div className="flex items-center justify-between w-full px-1 pt-2">
          <span style={{ ...px, fontSize: 7, color: "#6b7385" }}>CS LAB · STATION 07</span>
          <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: mode === "run" ? "#f0c04a" : accentColor, boxShadow: `0 0 8px ${mode === "run" ? "#f0c04a" : accentColor}` }} />
        </div>
      </div>

      <PartsDesk
        remaining={remaining}
        selected={selected}
        movingPiece={movingPiece}
        hoverPart={hoverPart}
        setHoverPart={setHoverPart}
        onDown={onPartDown}
        accent={accentColor}
        locked={!editable}
        running={mode === "run"}
        onStop={stop}
        trace={trace}
        onTrace={() => setTrace((t) => !t)}
        placedCount={placed.length}
        onRun={run}
        onClear={() => { leaveResult(); setPlaced([]); }}
      />

      {drag?.moved && (
        <div
          aria-hidden="true"
          style={{ position: "fixed", left: drag.x - 26, top: drag.y - 26, width: 52, height: 52, pointerEvents: "none", zIndex: 60, filter: `drop-shadow(0 0 4px ${accentColor}) drop-shadow(0 10px 0 rgba(0,0,0,0.35))` }}
        >
          <PixelSprite rows={PART_ART[drag.payload.piece]} />
        </div>
      )}

      {finished && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center" style={{ background: "rgba(5,5,12,0.96)" }}>
          <p className="text-[10px] mb-3" style={{ ...px, color: accentColor }}>BUILD SHIPPED</p>
          <p className="text-sm mb-2" style={{ color: "var(--fg)", maxWidth: 480 }}>
            A level is a system: gaps, springs, rules, and a hero who follows them without asking.
          </p>
          <p className="text-sm mb-6" style={{ color: "var(--fg)", maxWidth: 480 }}>
            Studying game design and software development taught me to think that way: break a problem into small pieces, build it, and test it until it works. Co-op showed me the same is true in the real world, where the requirements change and the system has to bend.
          </p>
          <button onClick={onComplete} className="px-6 py-3 transition-opacity hover:opacity-80" style={{ ...px, fontSize: 10, background: accentColor, color: "var(--bg)", border: "3px solid #141318", cursor: "pointer" }}>
            CONTINUE &gt;
          </button>
        </div>
      )}
    </GameShell>
  );
}
