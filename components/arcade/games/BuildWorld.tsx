"use client";
import { PixelSprite } from "./PixelSprite";
import { PART_ART } from "./buildArt";
import { COLS, ROWS, cellsOf, findMark, type Placed, type RunResult, type Stage } from "./buildLogic";

export const T = 8;
export const VW = COLS * T;
export const VH = ROWS * T;

export interface Ghost { piece: Placed["piece"]; cells: [number, number][]; valid: boolean }

interface Props {
  stage: Stage;
  placed: Placed[];
  ghost: Ghost | null;
  showGrid: boolean;
  trace: RunResult | null;
  movingIdx: number | null;
  onPieceDown: (e: React.PointerEvent, idx: number) => void;
  accent: string;
}

const CSS = `
@keyframes bw-cloud { from{transform:translateX(0)} to{transform:translateX(-200px)} }
@keyframes bw-wave { 0%,100%{transform:skewY(0deg) scaleX(1)} 50%{transform:skewY(-6deg) scaleX(0.86)} }
@keyframes bw-glow { 0%,100%{opacity:0.45;transform:scale(1)} 50%{opacity:0.9;transform:scale(1.15)} }
@keyframes bw-twinkle { 0%,100%{opacity:0.2} 50%{opacity:1} }
@keyframes bw-drop { 0%{transform:translateY(-6px);opacity:0} 60%{transform:translateY(1px);opacity:1} 100%{transform:translateY(0)} }
@keyframes bw-dash { to{stroke-dashoffset:-8} }
@keyframes bw-pad { 0%,100%{opacity:0.5} 50%{opacity:1} }
@keyframes bw-mist { 0%{transform:translate(0,0);opacity:0} 30%{opacity:0.5} 100%{transform:translate(2px,-14px);opacity:0} }
@media (prefers-reduced-motion: reduce) { .bw * { animation: none !important; } }
`;

const INK = "#141318";
const origin = { transformBox: "fill-box" as const, transformOrigin: "center" };

// The game world: a parallax sky, grass-topped terrain, pits with spikes, your pieces, and the flag.
export function BuildWorld({ stage, placed, ghost, showGrid, trace, movingIdx, onPieceDown, accent }: Props) {
  const map = stage.map;
  const [sx, sy] = findMark(map, "S");
  const [fx, fy] = findMark(map, "F");
  const solid = (c: number, r: number) => r >= 0 && r < ROWS && c >= 0 && c < COLS && map[r][c] === "#";

  return (
    <svg className="bw" viewBox={`0 0 ${VW} ${VH}`} width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="Side-scrolling level with a start, a flag, and room for your pieces" style={{ display: "block" }}>
      <style>{CSS}</style>
      <defs>
        <linearGradient id="bw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f5f9a" />
          <stop offset="55%" stopColor="#6fa8dc" />
          <stop offset="100%" stopColor="#f3c98b" />
        </linearGradient>
        <linearGradient id="bw-void" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b0f1c" />
          <stop offset="100%" stopColor="#2a0f1a" />
        </linearGradient>
        <radialGradient id="bw-flagglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe28a" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffe28a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bw-vig" cx="50%" cy="48%" r="75%">
          <stop offset="58%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.5" />
        </radialGradient>
      </defs>

      {/* Sky, sun, parallax hills and drifting clouds */}
      <rect width={VW} height={VH} fill="url(#bw-sky)" />
      <circle cx={132} cy={16} r={12} fill="#fff3c4" opacity={0.25} />
      <circle cx={132} cy={16} r={7} fill="#ffe28a" />
      <polygon points="0,56 0,40 18,30 34,42 52,28 74,44 96,32 118,46 140,34 160,44 160,56" fill="#4a7f93" />
      <polygon points="0,56 0,46 22,38 44,48 70,36 100,50 126,40 160,50 160,56" fill="#3d7d5a" />
      {[10, 28, 64, 92, 122, 150].map((x, i) => (
        <g key={x}>
          <polygon points={`${x},${54 - (i % 2) * 2} ${x + 4},${54 - (i % 2) * 2} ${x + 2},${44 - (i % 2) * 2}`} fill="#2d6a4a" />
          <rect x={x + 1.4} y={54 - (i % 2) * 2} width={1.2} height={2} fill="#4a3322" />
        </g>
      ))}
      {[[10, 14, 1], [64, 8, 0.8], [112, 22, 1.2]].map(([cx, cy, s], i) => (
        <g key={i} style={{ animation: `bw-cloud ${52 + i * 14}s linear infinite`, animationDelay: `${-i * 14}s` }}>
          <g transform={`translate(${cx} ${cy}) scale(${s})`}>
            <rect x={0} y={4} width={24} height={5} fill="#fff" opacity={0.85} />
            <rect x={4} y={1} width={12} height={4} fill="#fff" opacity={0.85} />
            <rect x={14} y={3} width={8} height={3} fill="#fff" opacity={0.85} />
          </g>
          <g transform={`translate(${cx + 200} ${cy}) scale(${s})`}>
            <rect x={0} y={4} width={24} height={5} fill="#fff" opacity={0.85} />
            <rect x={4} y={1} width={12} height={4} fill="#fff" opacity={0.85} />
          </g>
        </g>
      ))}

      {/* Terrain, pits and spikes */}
      {map.flatMap((row, r) =>
        row.split("").map((ch, c) => {
          const x = c * T;
          const y = r * T;
          if (ch === "#") {
            const grass = !solid(c, r - 1);
            const deep = r >= 8;
            return (
              <g key={`${c}-${r}`}>
                <rect x={x} y={y} width={T} height={T} fill={deep ? "#4f3524" : "#6b4a33"} />
                <rect x={x + 1} y={y + 3} width={2} height={1} fill={deep ? "#3f2a1c" : "#5a3d2a"} />
                <rect x={x + 5} y={y + 6} width={2} height={1} fill={deep ? "#3f2a1c" : "#5a3d2a"} />
                <rect x={x + 4} y={y + 1} width={1} height={1} fill="#8a6644" />
                {grass && (
                  <g>
                    <rect x={x} y={y} width={T} height={3} fill="#5cc060" />
                    <rect x={x} y={y} width={T} height={1} fill="#8ee08a" />
                    <rect x={x + 1} y={y + 3} width={1} height={1} fill="#5cc060" />
                    <rect x={x + 5} y={y + 3} width={2} height={1} fill="#5cc060" />
                  </g>
                )}
                {!solid(c - 1, r) && c > 0 && <rect x={x} y={y} width={1} height={T} fill="rgba(0,0,0,0.25)" />}
                {!solid(c + 1, r) && c < COLS - 1 && <rect x={x + T - 1} y={y} width={1} height={T} fill="rgba(0,0,0,0.25)" />}
              </g>
            );
          }
          if (r >= 7 && (ch === "." || ch === "^")) {
            return (
              <g key={`${c}-${r}`}>
                <rect x={x} y={y} width={T} height={T} fill="url(#bw-void)" />
                {ch === "^" && (
                  <g>
                    <polygon points={`${x},${y + T} ${x + 2},${y + 1} ${x + 4},${y + T}`} fill="#c3c2ce" stroke={INK} strokeWidth={0.4} />
                    <polygon points={`${x + 4},${y + T} ${x + 6},${y + 1} ${x + 8},${y + T}`} fill="#c3c2ce" stroke={INK} strokeWidth={0.4} />
                    <rect x={x + 1.6} y={y + 4} width={0.6} height={4} fill="#fff" opacity={0.7} />
                    <rect x={x + 5.6} y={y + 4} width={0.6} height={4} fill="#fff" opacity={0.7} />
                  </g>
                )}
                {r === 8 && c % 2 === 0 && <rect x={x + 3} y={y + 5} width={1} height={1} fill="#ff7a5a" style={{ animation: `bw-mist 3s ${(c % 5) * 0.5}s ease-out infinite` }} />}
              </g>
            );
          }
          return null;
        }),
      )}

      {/* Start pad and flag */}
      <rect x={sx * T + 1} y={(sy + 1) * T - 1} width={T - 2} height={1.4} fill="#1fd6e8" style={{ animation: "bw-pad 1.4s ease-in-out infinite" }} />
      <polygon points={`${sx * T - 2},${(sy + 1) * T - 4} ${sx * T - 5},${(sy + 1) * T - 4} ${sx * T - 5},${(sy + 1) * T - 7} ${sx * T - 2},${(sy + 1) * T - 7} ${sx * T},${(sy + 1) * T - 5.5}`} fill="#1fd6e8" stroke={INK} strokeWidth={0.4} />
      <circle cx={fx * T + 4} cy={fy * T + 1} r={14} fill="url(#bw-flagglow)" style={{ animation: "bw-glow 2.2s ease-in-out infinite", ...origin }} />
      <rect x={fx * T + 3.4} y={fy * T - 9} width={1.2} height={17} fill="#e8e8f0" stroke={INK} strokeWidth={0.4} />
      <circle cx={fx * T + 4} cy={fy * T - 9.6} r={1.2} fill="#f0c04a" stroke={INK} strokeWidth={0.4} />
      <g style={{ transformOrigin: `${fx * T + 4.6}px ${fy * T - 6}px`, animation: "bw-wave 0.9s ease-in-out infinite" }}>
        <polygon points={`${fx * T + 4.6},${fy * T - 8.6} ${fx * T + 13},${fy * T - 6.4} ${fx * T + 4.6},${fy * T - 3.6}`} fill="#e04070" stroke={INK} strokeWidth={0.4} />
        <rect x={fx * T + 6.4} y={fy * T - 6.8} width={1.4} height={1.4} fill="#fff" />
      </g>
      {[[-6, -12, 0], [12, -10, 0.6], [14, 0, 1.2]].map(([dx, dy, d], i) => (
        <rect key={i} x={fx * T + 4 + dx} y={fy * T + dy} width={1.2} height={1.2} fill="#fff6c8" style={{ animation: `bw-twinkle 1.6s ${d}s ease-in-out infinite` }} />
      ))}

      {/* Build grid while placing */}
      {showGrid &&
        Array.from({ length: ROWS * COLS }, (_, i) => {
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          if (map[r][c] !== "." || r > 7) return null;
          return <rect key={i} x={c * T + 0.4} y={r * T + 0.4} width={T - 0.8} height={T - 0.8} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={0.3} />;
        })}

      {/* Predicted path */}
      {trace && (
        <g style={{ pointerEvents: "none" }}>
          <polyline points={trace.path.map((p) => `${(p[0] * T).toFixed(1)},${(p[1] * T).toFixed(1)}`).join(" ")} fill="none" stroke={trace.outcome === "win" ? "#5cc060" : "#ffffff"} strokeWidth={0.9} strokeDasharray="1.2 2.8" strokeLinecap="round" opacity={0.85} style={{ animation: "bw-dash 0.7s linear infinite" }} />
          {trace.failAt && (
            <g transform={`translate(${trace.failAt[0] * T} ${trace.failAt[1] * T})`} style={{ animation: "bw-pad 0.9s ease-in-out infinite" }}>
              <rect x={-3} y={-0.6} width={6} height={1.2} fill="#ff4a4a" transform="rotate(45)" />
              <rect x={-3} y={-0.6} width={6} height={1.2} fill="#ff4a4a" transform="rotate(-45)" />
            </g>
          )}
        </g>
      )}

      {/* Your pieces */}
      {placed.map((p, i) => {
        const x = p.x * T;
        const y = p.y * T;
        const w = cellsOf(p).length * T;
        return (
          <g key={`${p.piece}-${p.x}-${p.y}`} onPointerDown={(e) => onPieceDown(e, i)} style={{ cursor: "grab", touchAction: "none", opacity: movingIdx === i ? 0.25 : 1 }}>
            <g style={{ animation: "bw-drop 0.35s ease-out" }}>
              <ellipse cx={x + w / 2} cy={y + T + 0.5} rx={w / 2 - 0.5} ry={0.9} fill="rgba(0,0,0,0.25)" />
              {p.piece === "bridge" ? (
                <g>
                  <rect x={x} y={y + 1.6} width={w} height={3.4} fill="#836a49" stroke={INK} strokeWidth={0.5} />
                  <rect x={x} y={y + 1.6} width={w} height={1} fill="#a88a5e" />
                  {[1, 2].map((k) => <rect key={k} x={x + k * T - 0.3} y={y + 1.6} width={0.6} height={3.4} fill="#5a472f" />)}
                  <rect x={x} y={y + 5} width={w} height={1.2} fill="#5a472f" />
                  <rect x={x + 0.4} y={y - 1} width={1} height={3} fill="#5a472f" />
                  <rect x={x + w - 1.4} y={y - 1} width={1} height={3} fill="#5a472f" />
                  <rect x={x + 0.4} y={y - 1} width={w - 0.8} height={0.8} fill="#c8b07a" />
                </g>
              ) : (
                <g transform={`translate(${x} ${y})`}>
                  <PixelSprite rows={PART_ART[p.piece]} scale={0.5} />
                </g>
              )}
              <rect x={x} y={y} width={w} height={T} fill="rgba(0,0,0,0.001)" />
            </g>
          </g>
        );
      })}

      {/* Placement preview */}
      {ghost && ghost.cells.map(([c, r]) => (
        <rect key={`${c}-${r}`} x={c * T} y={r * T} width={T} height={T} fill={ghost.valid ? "rgba(92,192,96,0.4)" : "rgba(224,64,112,0.5)"} stroke={ghost.valid ? "#5cc060" : "#e04070"} strokeWidth={0.5} style={{ pointerEvents: "none" }} />
      ))}
      {ghost && ghost.valid && ghost.piece !== "bridge" && (
        <g transform={`translate(${ghost.cells[0][0] * T} ${ghost.cells[0][1] * T})`} opacity={0.7} style={{ pointerEvents: "none" }}>
          <PixelSprite rows={PART_ART[ghost.piece]} scale={0.5} />
        </g>
      )}

      <rect width={VW} height={VH} fill="url(#bw-vig)" style={{ pointerEvents: "none" }} />
      <rect width={VW} height={VH} fill="none" stroke={accent} strokeWidth={0.4} opacity={0.4} style={{ pointerEvents: "none" }} />
    </svg>
  );
}
