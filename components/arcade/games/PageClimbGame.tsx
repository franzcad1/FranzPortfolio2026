"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { GameShell, type GameProps } from "./GameShell";
import { ART, toCanvas } from "./jumpArt";
import { ENEMY_SIZE, H, PH, PLAT_W, POWER_SIZE, W, createState, makeLevel, progress, stepWorld, type EnemyKind, type PowerKind, type State } from "./jumpLogic";
import { SearchVictory } from "./SearchVictory";
import { projects } from "@/content/content";

type Mode = "intro" | "play" | "victory";

const HEIGHT = 3000;
const PAGE_H = 600;
const SEED = 11;
const OPTS = { movingRate: 0.14, breakRate: 0.3, powerRate: 0.45, enemyRate: 0.16 };
const QUERY = "orthodontist near me";

const POWER_NAMES: Record<PowerKind, string> = {
  keyword: "KEYWORD BOOST!",
  speed: "PAGE SPEED BOOST!",
  reviews: "5-STAR SHIELD!",
  schema: "SCHEMA GLIDE!",
};

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string }

// Portrait stage, as tall as the level allows.
const WIDTH = "min(100%, calc((100svh - 195px) * 3 / 4), 500px)";
const BAR = 26;

export function PageClimbGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [mode, setMode] = useState<Mode>("intro");
  const [toast, setToast] = useState<{ text: string; key: number; bad: boolean } | null>(null);
  const [hud, setHud] = useState({ rank: 50, traffic: 80, areas: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dirRef = useRef<-1 | 0 | 1>(0);
  const keys = useRef({ left: false, right: false });
  // Touch steering: how far (in game pixels) the player still has to travel to match the thumb.
  const touch = useRef<{ id: number; lastX: number; pending: number } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const modeRef = useRef<Mode>("intro");
  useEffect(() => {
    modeRef.current = mode;
  });

  const showToast = (text: string, bad = false) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ text, key: Date.now(), bad });
    toastTimer.current = setTimeout(() => setToast(null), 1400);
  };

  const startPlay = useCallback(() => setMode("play"), []);

  // Keyboard. Captured so arrow keys don't also advance the level's dialogue box behind the game.
  useEffect(() => {
    const sync = () => {
      dirRef.current = keys.current.left === keys.current.right ? 0 : keys.current.left ? -1 : 1;
    };
    const down = (e: KeyboardEvent) => {
      const k = e.key;
      const left = k === "ArrowLeft" || k === "a" || k === "A";
      const right = k === "ArrowRight" || k === "d" || k === "D";
      const go = k === "Enter" || k === " ";
      if (!left && !right && !go) return;
      // On the final screen, leave the keyboard alone so its buttons work.
      if (modeRef.current === "victory") return;
      e.preventDefault();
      e.stopPropagation();
      if (left) keys.current.left = true;
      if (right) keys.current.right = true;
      sync();
      if (modeRef.current === "intro") startPlay();
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === "ArrowLeft" || k === "a" || k === "A") keys.current.left = false;
      if (k === "ArrowRight" || k === "d" || k === "D") keys.current.right = false;
      sync();
    };
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    return () => {
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [startPlay]);

  const pointerDir = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    dirRef.current = e.clientX - rect.left < rect.width / 2 ? -1 : 1;
  };

  // On touch, drag anywhere on the screen and the character follows the thumb.
  useEffect(() => {
    if (mode !== "play") return;
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || touch.current) return;
      if ((e.target as Element | null)?.closest?.("button, a")) return;
      touch.current = { id: e.pointerId, lastX: e.clientX, pending: 0 };
    };
    const move = (e: PointerEvent) => {
      const t = touch.current;
      const w = stageRef.current?.getBoundingClientRect().width;
      if (!t || t.id !== e.pointerId || !w) return;
      const dx = ((e.clientX - t.lastX) * W * 1.5) / w;
      t.lastX = e.clientX;
      // Reversing drops any leftover travel so a direction change is instant.
      if (dx * t.pending < 0) t.pending = 0;
      t.pending = Math.max(-W / 2, Math.min(W / 2, t.pending + dx));
    };
    const up = (e: PointerEvent) => {
      if (touch.current?.id === e.pointerId) touch.current = null;
    };
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      touch.current = null;
    };
  }, [mode]);

  // The game loop.
  useEffect(() => {
    if (mode !== "play") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.imageSmoothingEnabled = false;
    const family = getComputedStyle(canvas).getPropertyValue("--font-pixel").trim() || "monospace";

    const sprites = {
      cards: ART.cards.map(toCanvas),
      client: toCanvas(ART.client),
      ad: toCanvas(ART.ad),
      power: Object.fromEntries(Object.entries(ART.power).map(([k, v]) => [k, toCanvas(v)])) as Record<PowerKind, HTMLCanvasElement>,
      enemy: Object.fromEntries(Object.entries(ART.enemy).map(([k, v]) => [k, toCanvas(v)])) as Record<EnemyKind, HTMLCanvasElement>,
    };

    const state: State = createState(makeLevel(SEED, HEIGHT, PAGE_H, OPTS));
    const parts: Particle[] = [];
    const emit = (x: number, y: number, n: number, colors: string[], speed: number) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.4 + Math.random() * 0.6);
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.3, life: 0.5 + Math.random() * 0.4, color: colors[i % colors.length] });
      }
    };

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let hudT = 0;
    let shake = 0;
    let finished = false;
    const STEP = 1 / 60;

    const handle = (s: State) => {
      const p = s.p;
      for (const ev of s.events) {
        if (ev.type === "land") emit(p.x, p.y, 3, ["#c3c2ce", "#a8a7b5"], 40);
        else if (ev.type === "break") emit(p.x, p.y, 8, ["#e0833a", "#f0c04a"], 70);
        else if (ev.type === "stomp") emit(p.x, p.y - 8, 10, ["#fff", "#f0c04a"], 80);
        else if (ev.type === "spring" || ev.type === "rocket" || ev.type === "shield" || ev.type === "glide") {
          emit(p.x, p.y - 12, 10, ["#1fd6e8", "#f0c04a", "#fff"], 70);
          if (ev.kind) showToast(POWER_NAMES[ev.kind]);
        } else if (ev.type === "hurt") { shake = 0.3; showToast("ALGORITHM UPDATE!", true); }
        else if (ev.type === "respawn") { shake = 0.3; showToast("RANKINGS LOST! BACK TO THE LAST PAGE", true); }
        else if (ev.type === "page") showToast(`PAGE ${5 - (ev.page ?? 0)}`);
        else if (ev.type === "goal") {
          finished = true;
          emit(p.x, p.y - 12, 40, ["#f0c04a", "#e04070", "#1fd6e8", "#5cc060"], 120);
        }
      }
    };

    const drawSearchBar = () => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, BAR);
      ctx.fillStyle = "#dadce0";
      ctx.fillRect(0, BAR, W, 1);
      // Search box with stepped corners
      ctx.fillStyle = "#f1f3f4";
      ctx.fillRect(6, 3, W - 12, 11);
      ctx.fillRect(5, 4, W - 10, 9);
      ctx.fillStyle = "#202124";
      ctx.font = `6px ${family}`;
      ctx.textAlign = "left";
      ctx.fillText(QUERY, 11, 11);
      // Magnifier
      ctx.strokeStyle = "#4285f4";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(W - 15, 8, 2.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(W - 13, 10);
      ctx.lineTo(W - 10.5, 12.5);
      ctx.stroke();
      // Tabs
      ctx.font = `5px ${family}`;
      ctx.fillStyle = "#1a73e8";
      ctx.fillText("All", 8, 22);
      ctx.fillRect(7, 23, 10, 1);
      ctx.fillStyle = "#5f6368";
      ctx.fillText("Maps", 26, 22);
      ctx.fillText("Images", 48, 22);
      ctx.fillText("News", 76, 22);
    };

    const draw = () => {
      const cam = state.camY;
      const p = state.p;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      // Result rows drifting at half speed: favicon, green URL, blue title, grey snippet.
      const off = cam * 0.45;
      for (let k = Math.floor(off / 30) - 1; k <= Math.floor((off + H) / 30) + 1; k++) {
        const y = k * 30 - off;
        ctx.fillStyle = "#e8eaed";
        ctx.fillRect(18, y, 5, 5);
        ctx.fillStyle = "#d3ead6";
        ctx.fillRect(26, y + 1, 36 + ((k * 17) % 30), 2);
        ctx.fillStyle = "#d3dbf6";
        ctx.fillRect(18, y + 8, 66 + ((k * 37) % 40), 3);
        ctx.fillStyle = "#eceef0";
        ctx.fillRect(18, y + 14, 112, 1);
        ctx.fillRect(18, y + 17, 92 + ((k * 13) % 24), 1);
        ctx.fillRect(18, y + 20, 104, 1);
      }

      ctx.font = `6px ${family}`;
      ctx.textAlign = "left";
      ctx.fillStyle = "#bdc1c6";
      for (let i = 0; i <= 10; i++) {
        const sy = -(HEIGHT * i) / 10 - cam;
        if (sy > -8 && sy < H + 8) ctx.fillText(`#${Math.round(50 - (49 * i) / 10)}`, 2, sy + 3);
      }

      for (const pl of state.level.plats) {
        const sy = pl.y - cam;
        if (sy < -60 || sy > H + 20 || pl.broken) continue;
        if (pl.kind === "page") {
          ctx.fillStyle = "#4285f4";
          ctx.fillRect(0, sy, W, 3);
          ctx.font = `5px ${family}`;
          ctx.textAlign = "center";
          const current = 5 - pl.page;
          for (let n = 1; n <= 5; n++) {
            ctx.fillStyle = n === current ? "#1a73e8" : "#9aa0a6";
            ctx.fillText(String(n), W / 2 - 24 + (n - 1) * 12, sy + 11);
          }
          ctx.fillStyle = "#1a73e8";
          ctx.fillRect(W / 2 - 25 + (current - 1) * 12, sy + 12, 5, 1);
        } else if (pl.kind === "goal") {
          // The local pack: a mini map on the left, three listings on the right.
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, sy - 48, W, 48);
          ctx.fillStyle = "#dadce0";
          ctx.fillRect(0, sy - 48, W, 1);
          ctx.font = `5px ${family}`;
          ctx.textAlign = "left";
          ctx.fillStyle = "#5f6368";
          ctx.fillText("Places", 6, sy - 41);
          ctx.fillStyle = "#e8eaed";
          ctx.fillRect(6, sy - 36, 58, 32);
          ctx.fillStyle = "#cfe8d0";
          ctx.fillRect(8, sy - 34, 18, 12);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(6, sy - 24, 58, 3);
          ctx.fillRect(34, sy - 36, 3, 32);
          ctx.fillStyle = "#ea4335";
          for (const [mx, my] of [[18, -28], [48, -16], [44, -30]] as const) ctx.fillRect(mx, sy + my, 4, 5);
          ctx.fillStyle = "#f0c04a";
          ctx.fillRect(20, sy - 18, 5, 6);
          ctx.fillStyle = "#141318";
          ctx.fillRect(21, sy - 16, 3, 2);
          for (let r = 0; r < 3; r++) {
            const ry = sy - 38 + r * 11;
            ctx.fillStyle = r === 0 ? "#fff3cd" : "#f8f9fa";
            ctx.fillRect(70, ry, 74, 9);
            ctx.fillStyle = r === 0 ? "#b98a24" : "#c3c8f2";
            ctx.fillRect(73, ry + 2, r === 0 ? 34 : 26, 2);
            ctx.fillStyle = "#fbbc04";
            ctx.fillRect(73, ry + 6, r === 0 ? 20 : 12, 1);
          }
          ctx.fillStyle = "#141318";
          ctx.fillText("YOUR CLIENT", 110, sy - 33);
          ctx.fillStyle = "#fbbc04";
          ctx.fillRect(0, sy, W, 3);
        } else {
          const sp = pl.kind === "start" ? sprites.client : pl.kind === "breaking" ? sprites.ad : sprites.cards[pl.skin];
          ctx.drawImage(sp, Math.round(pl.x + (pl.w - sp.width) / 2), Math.round(sy));
          if (pl.kind === "moving") {
            ctx.fillStyle = "#141318";
            ctx.fillRect(Math.round(pl.x) - 3, Math.round(sy) + 4, 2, 2);
            ctx.fillRect(Math.round(pl.x) + PLAT_W + 1, Math.round(sy) + 4, 2, 2);
          }
          if (pl.kind === "start") {
            ctx.fillStyle = "#b98a24";
            ctx.font = `5px ${family}`;
            ctx.textAlign = "center";
            ctx.fillText("YOUR CLIENT", pl.x + pl.w / 2, sy + 18);
          }
        }
      }

      for (const pw of state.level.powers) {
        if (pw.taken) continue;
        const sy = pw.y - cam;
        if (sy < -20 || sy > H + 20) continue;
        ctx.drawImage(sprites.power[pw.kind], Math.round(pw.x), Math.round(sy + Math.sin(state.t * 4 + pw.x) * 1.2), POWER_SIZE, POWER_SIZE);
      }
      for (const e of state.level.enemies) {
        if (e.dead) continue;
        const sy = e.y - cam;
        if (sy < -20 || sy > H + 20) continue;
        ctx.drawImage(sprites.enemy[e.kind], Math.round(e.x - ENEMY_SIZE / 2), Math.round(sy - ENEMY_SIZE / 2));
      }

      const feet = p.y - cam;
      if (p.rocket > 0) {
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 ? "#f0c04a" : "#e0833a";
          ctx.fillRect(Math.round(p.x) - 3 + (i % 2), Math.round(feet) + i * 3, 6 - i, 3);
        }
      }
      if (p.glide > 0) {
        ctx.fillStyle = "#a57ae0";
        ctx.fillRect(Math.round(p.x) - 10, Math.round(feet - PH - 9), 20, 3);
        ctx.fillRect(Math.round(p.x) - 8, Math.round(feet - PH - 12), 16, 3);
        ctx.fillStyle = "#6a4fd0";
        ctx.fillRect(Math.round(p.x) - 10, Math.round(feet - PH - 6), 20, 1);
      }
      if (p.shield > 0) {
        ctx.strokeStyle = p.shield < 2 && Math.floor(state.t * 10) % 2 ? "rgba(31,214,232,0.3)" : "rgba(31,170,200,0.95)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, feet - PH / 2, 17, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const pt of parts) {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y - cam), 2, 2);
      }

      drawSearchBar();

      // Character sprite is a DOM image so its idle animation keeps playing.
      const img = imgRef.current;
      if (img) {
        const stretch = p.vy < -220 ? "scale(0.9,1.12)" : p.landed > 0 ? "scale(1.15,0.86)" : "";
        img.style.left = `${((p.x - 7.5) / W) * 100}%`;
        img.style.top = `${((feet - 30) / H) * 100}%`;
        img.style.transform = `scaleX(${p.face}) ${stretch}`;
        img.style.opacity = p.hurt > 0 && Math.floor(state.t * 14) % 2 ? "0.35" : "1";
        // Keep the character behind the search bar when it climbs under it.
        img.style.clipPath = feet - 30 < BAR ? `inset(${((BAR - (feet - 30)) / 30) * 100}% 0 0 0)` : "none";
      }
    };

    const tickParts = () => {
      for (const pt of parts) { pt.x += pt.vx * STEP; pt.y += pt.vy * STEP; pt.vy += 300 * STEP; pt.life -= STEP; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
    };

    const frame = (now: number) => {
      acc += Math.min(0.05, (now - last) / 1000);
      last = now;
      while (acc >= STEP) {
        if (!finished) {
          const t = touch.current;
          const dir = t ? Math.max(-2.2, Math.min(2.2, t.pending / 7)) : dirRef.current;
          const prevX = state.p.x;
          stepWorld(state, dir, STEP);
          if (t) {
            const moved = state.p.x - prevX;
            // A big jump is a screen wrap or a respawn, not travel.
            if (Math.abs(moved) < W / 2) t.pending -= moved;
            if (Math.abs(t.pending) < 0.5) t.pending = 0;
          }
          handle(state);
        }
        tickParts();
        acc -= STEP;
      }
      draw();

      if (shake > 0) {
        shake -= 1 / 60;
        if (stageRef.current) stageRef.current.style.transform = `translate(${(Math.random() - 0.5) * 6}px, ${(Math.random() - 0.5) * 6}px)`;
      } else if (stageRef.current) {
        stageRef.current.style.transform = "none";
      }

      if (now - hudT > 120) {
        hudT = now;
        const pr = progress(state);
        setHud({ rank: Math.max(1, Math.round(50 - 49 * pr)), traffic: Math.round(80 + 420 * pr), areas: pr >= 0.995 ? 31 : Math.floor(31 * pr) });
      }

      if (finished && parts.length === 0) {
        setMode("victory");
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  const px = { fontFamily: "var(--font-pixel)" } as const;
  const site = projects.find((p) => p.id === "cadiente-digital")?.links.live ?? "https://cadientedigital.ca";

  const overlay = (children: React.ReactNode) => (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-5" style={{ background: "rgba(5,5,12,0.88)" }}>
      {children}
    </div>
  );
  const primary: React.CSSProperties = { ...px, fontSize: 9, color: "var(--bg)", background: accentColor, border: "3px solid #141318", padding: "10px 16px", cursor: "pointer" };

  return (
    <GameShell
      title="LEVEL 6: THE FINAL BOSS"
      instructions="Climb from the bottom of the search results to the top. Use the arrow keys, or drag your thumb to steer."
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
      contentWidth={WIDTH}
    >
      <div
        ref={stageRef}
        className="relative select-none overflow-hidden"
        style={{
          width: WIDTH, aspectRatio: "3 / 4", border: "4px solid #141318",
          boxShadow: `0 0 0 2px ${accentColor}55, 0 6px 0 rgba(0,0,0,0.4)`, background: "#fff", touchAction: "none",
        }}
        onPointerDown={(e) => { if (mode === "play" && e.pointerType === "mouse") pointerDir(e); }}
        onPointerMove={(e) => { if (mode === "play" && e.pointerType === "mouse" && e.buttons > 0) pointerDir(e); }}
        onPointerUp={() => { dirRef.current = keys.current.left === keys.current.right ? 0 : keys.current.left ? -1 : 1; }}
        onPointerLeave={() => { dirRef.current = 0; }}
      >
        <canvas ref={canvasRef} width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", imageRendering: "pixelated" }} />

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src="/sprites/Level5Idle.gif"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute", left: "45%", top: "52%", width: "10%", height: "15%", objectFit: "contain",
            imageRendering: "pixelated", pointerEvents: "none", transformOrigin: "50% 100%",
          }}
        />

        {/* HUD sits under the search bar */}
        <div
          className="absolute inset-x-0 flex justify-between px-2 py-1"
          style={{ ...px, top: `${((BAR + 1) / H) * 100}%`, fontSize: 7, color: "#202124", background: "rgba(255,255,255,0.85)", borderBottom: "1px solid #dadce0" }}
        >
          <span style={{ color: "#1a73e8" }}>RANK #{hud.rank}</span>
          <span>{hud.traffic}/MO · {hud.areas}/31 AREAS</span>
        </div>

        {toast && (
          <div key={toast.key} className="absolute inset-x-0 flex justify-center pointer-events-none" style={{ top: `${((BAR + 22) / H) * 100}%` }}>
            <span style={{ ...px, fontSize: 8, color: toast.bad ? "#fff" : "#141318", background: toast.bad ? "#e04070" : "#f0c04a", border: "2px solid #141318", padding: "4px 8px", textAlign: "center" }}>
              {toast.text}
            </span>
          </div>
        )}

        {mode === "intro" && overlay(
          <>
            <p style={{ ...px, fontSize: 10, color: accentColor, marginBottom: 8 }}>PAGE 5 OF THE RESULTS</p>
            <p className="text-sm mb-4" style={{ color: "var(--fg)" }}>
              Your client is buried at the bottom of the search results. Climb to the local top 3. Grab boosts, dodge the algorithm, and don&apos;t trust the ads.
            </p>
            <p className="text-xs mb-5" style={{ color: "var(--fg-muted)" }}>Arrow keys or A / D to steer. On a phone, drag your thumb anywhere to steer.</p>
            <button onClick={startPlay} style={primary}>START CLIMBING</button>
          </>,
        )}
      </div>

      {mode === "victory" && <SearchVictory site={site} accent={accentColor} onContinue={onComplete} />}
    </GameShell>
  );
}
