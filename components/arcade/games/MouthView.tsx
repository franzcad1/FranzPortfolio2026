"use client";
import { PixelSprite } from "./PixelSprite";
import { GLOVE, byId } from "./dentalArt";

export interface MouthAnim {
  kind: string;
  tool: string;
  key: number;
  text?: string;
}

interface Props {
  // How many of the nine steps are finished (0-9).
  completed: number;
  // 0-100, how far the etch has worked while the gauge is running.
  etchPct: number;
  anim: MouthAnim | null;
}

const W = 96;
const H = 64;
const TOOTH_W = 11;
const TOOTH_H = 15;
const TOP = 22;
const LEFT = 12;
const STEP = 12;
const TARGET = 2;
const TX = LEFT + TARGET * STEP;
const CX = TX + TOOTH_W / 2;
const TIES = ["#e04070", "#3f6fb5", "#5cc060", "#f0c04a", "#a57ae0", "#e0833a"];
const INK = "#141318";

const CSS = `
@keyframes mv-life { 0%{opacity:0} 10%{opacity:1} 85%{opacity:1} 100%{opacity:0} }
@keyframes mv-slide { 0%{transform:translate(-26px,-18px)} 70%,100%{transform:translate(0,0)} }
@keyframes mv-jiggle { 0%,100%{transform:translate(0,0) rotate(0)} 25%{transform:translate(1.5px,1px) rotate(-6deg)} 50%{transform:translate(-1.5px,0) rotate(5deg)} 75%{transform:translate(1px,-1px) rotate(-4deg)} }
@keyframes mv-fall { 0%{transform:translateY(0);opacity:0} 20%{opacity:1} 100%{transform:translateY(16px);opacity:0} }
@keyframes mv-twinkle { 0%,100%{opacity:0;transform:scale(.4)} 50%{opacity:1;transform:scale(1.3)} }
@keyframes mv-grow { from{transform:scale(0)} to{transform:scale(1)} }
@keyframes mv-swipe { 0%,100%{transform:translateX(-4px)} 50%{transform:translateX(6px)} }
@keyframes mv-place { 0%{transform:translate(16px,12px)} 60%{transform:translate(0,0)} 80%{transform:translate(0,1.5px)} 100%{transform:translate(0,0)} }
@keyframes mv-pulse { 0%,100%{opacity:.1} 50%{opacity:.6} }
@keyframes mv-jab { 0%{transform:translate(12px,0)} 30%{transform:translate(0,0)} 45%{transform:translate(2px,0)} 100%{transform:translate(0,0)} }
@keyframes mv-bubble { 0%{transform:scale(0)} 40%{transform:scale(1.25)} 100%{transform:scale(1)} }
@keyframes mv-shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-1.5px)} 75%{transform:translateX(1.5px)} }
@media (prefers-reduced-motion: reduce) { .mv * { animation-duration: .01s !important; transition-duration: .01s !important; } }
`;

const box = { transformBox: "fill-box" as const, transformOrigin: "center" };

function Tool({ id, x, y, rotate = 0 }: { id: string; x: number; y: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate} 8 8)`}>
      <g transform="translate(6 6)"><PixelSprite rows={GLOVE} scale={1} /></g>
      <PixelSprite rows={byId[id].art} scale={1} />
    </g>
  );
}

function Action({ anim }: { anim: MouthAnim }) {
  const { kind, tool } = anim;
  const life = { animation: `mv-life ${kind === "cure" ? 2.4 : 1.1}s linear forwards` };
  return (
    <g key={anim.key} style={life}>
      {kind === "retract" && (
        <g style={{ animation: "mv-slide 0.9s ease-out forwards" }}>
          <Tool id={tool} x={2} y={16} />
        </g>
      )}
      {kind === "polish" && (
        <>
          <g style={{ animation: "mv-jiggle 0.35s linear infinite", ...box }}>
            <Tool id={tool} x={CX - 8} y={14} rotate={-20} />
          </g>
          {[[-4, 4], [4, 1], [0, 9], [6, 8]].map(([dx, dy], i) => (
            <rect key={i} x={CX + dx} y={TOP + dy} width={2} height={2} fill="#fff" style={{ animation: `mv-twinkle 0.5s ${i * 0.15}s infinite`, ...box }} />
          ))}
        </>
      )}
      {kind === "rinse" && (
        <>
          <Tool id={tool} x={CX - 2} y={4} rotate={20} />
          {[-5, -2, 1, 4, 7, 10].map((dx, i) => (
            <rect key={i} x={CX + dx - 3} y={TOP - 2} width={2} height={3} fill="#1fd6e8" style={{ animation: `mv-fall 0.8s ${i * 0.1}s infinite` }} />
          ))}
        </>
      )}
      {kind === "etch" && (
        <>
          <Tool id={tool} x={CX - 2} y={8} rotate={15} />
          <rect x={TX + 1} y={TOP + 4} width={9} height={7} fill="#1fd6e8" opacity={0.75} style={{ animation: "mv-grow 0.8s ease-out forwards", ...box }} />
        </>
      )}
      {kind === "adhesive" && (
        <g style={{ animation: "mv-swipe 0.5s ease-in-out infinite" }}>
          <Tool id={tool} x={CX - 8} y={12} rotate={-10} />
        </g>
      )}
      {kind === "bracket" && (
        <g style={{ animation: "mv-place 1s ease-out forwards" }}>
          <Tool id={tool} x={CX - 7} y={14} rotate={-15} />
        </g>
      )}
      {kind === "scaler" && (
        <>
          <g style={{ animation: "mv-swipe 0.3s ease-in-out infinite" }}>
            <Tool id={tool} x={CX - 2} y={12} rotate={10} />
          </g>
          {[[-4, 5], [6, 3], [5, 9]].map(([dx, dy], i) => (
            <rect key={i} x={CX + dx} y={TOP + dy} width={1.5} height={1.5} fill="#f0c04a" style={{ animation: `mv-twinkle 0.4s ${i * 0.12}s infinite`, ...box }} />
          ))}
        </>
      )}
      {kind === "cure" && (
        <>
          <Tool id={tool} x={CX - 1} y={8} rotate={5} />
          <polygon points={`${CX + 5},${TOP - 1} ${CX - 6},${TOP + 13} ${CX + 12},${TOP + 13}`} fill="#1fd6e8" style={{ animation: "mv-pulse 0.5s ease-in-out infinite" }} />
        </>
      )}
      {kind === "ouch" && (
        <>
          <g style={{ animation: "mv-jab 0.5s ease-out forwards" }}>
            <Tool id={tool} x={CX - 6} y={16} rotate={-15} />
          </g>
          <g style={{ animation: "mv-bubble 0.4s ease-out forwards", ...box }}>
            <rect x={58} y={5} width={34} height={12} fill="#fff" stroke={INK} strokeWidth={1} />
            <text x={75} y={13.5} textAnchor="middle" fontSize={5} fill="#e04070" style={{ fontFamily: "var(--font-pixel)" }}>
              {anim.text ?? "OW!"}
            </text>
          </g>
        </>
      )}
    </g>
  );
}

// Close-up of Leo's upper teeth. Everything here is drawn from rects so it stays crisp.
export function MouthView({ completed, etchPct, anim }: Props) {
  const open = completed >= 1;
  const frost = completed === 4 ? etchPct / 100 : completed >= 5 ? 1 : 0;
  const dirty = completed < 2;
  const bracketOn = completed >= 7;

  return (
    <svg
      className="mv"
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="100%"
      shapeRendering="crispEdges"
      role="img"
      aria-label="Close-up of Leo's teeth"
      style={{ display: "block", animation: anim?.kind === "ouch" ? "mv-shake 0.3s" : undefined }}
    >
      <style>{CSS}</style>
      <rect width={W} height={H} fill="#2a0c14" />

      {/* Gums + lower teeth */}
      <rect x={8} y={10} width={80} height={13} fill="#d9677a" />
      <rect x={8} y={50} width={80} height={14} fill="#d9677a" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={LEFT + 6 + i * STEP} y={42} width={TOOTH_W} height={10} fill="#e8e2d4" stroke={INK} strokeWidth={1} />
      ))}

      {/* Upper teeth */}
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={LEFT + i * STEP} y={TOP} width={TOOTH_W} height={TOOTH_H} fill="#f2eee2" stroke={INK} strokeWidth={1} />
      ))}

      {/* Target tooth surface */}
      {dirty && (
        <g>
          <rect x={TX + 2} y={TOP + 5} width={7} height={5} fill="#d8c070" />
          <rect x={TX + 1} y={TOP + 1} width={2} height={2} fill="#c8a24a" />
          <rect x={TX + 8} y={TOP + 2} width={2} height={2} fill="#9a7a3a" />
          <rect x={TX + 2} y={TOP + 11} width={3} height={2} fill="#c8a24a" />
        </g>
      )}
      <rect x={TX} y={TOP} width={TOOTH_W} height={TOOTH_H} fill="#ffffff" opacity={frost * 0.85} />
      {frost > 0 &&
        [[1, 2], [4, 1], [8, 3], [2, 6], [6, 8], [9, 11], [3, 12], [7, 13]].map(([dx, dy], i) => (
          <rect key={i} x={TX + dx} y={TOP + dy} width={1.5} height={1.5} fill="#c3c2ce" opacity={frost} />
        ))}
      {completed === 4 && <rect x={TX + 1} y={TOP + 4} width={9} height={7} fill="#1fd6e8" opacity={0.55} />}
      {completed === 6 && (
        <g>
          <rect x={TX + 1} y={TOP + 4} width={9} height={7} fill="#f0c04a" opacity={0.55} />
          <rect x={TX + 2} y={TOP + 5} width={3} height={1} fill="#fff" opacity={0.9} />
        </g>
      )}

      {/* Archwire, brackets, and the popped one */}
      <rect x={10} y={29} width={76} height={1} fill="#c3c2ce" />
      {Array.from({ length: 6 }, (_, i) => {
        if (i === TARGET && !bracketOn) return null;
        const x = LEFT + i * STEP + 3;
        const placed = i === TARGET;
        return (
          <g key={i}>
            <rect x={x} y={27} width={5} height={4} fill={placed ? "#e8e8f0" : "#a8a7b5"} stroke={INK} strokeWidth={1} />
            <rect x={x + 1.5} y={28.5} width={2} height={1} fill={INK} />
            {(!placed || completed >= 9) && <rect x={x + 0.5} y={27.5} width={1} height={1} fill={TIES[i]} />}
          </g>
        );
      })}
      {completed === 7 && (
        <g>
          <rect x={TX + 1} y={TOP + 3} width={9} height={8} fill="#f0c04a" opacity={0.85} />
          <rect x={TX} y={TOP + 6} width={1.5} height={3} fill="#f0c04a" />
          <rect x={TX + 9.5} y={TOP + 5} width={1.5} height={4} fill="#f0c04a" />
        </g>
      )}
      {!bracketOn && (
        <g>
          <rect x={CX} y={30} width={1} height={3} fill="#e04070" />
          <g transform={`rotate(25 ${CX} 33)`}>
            <rect x={CX - 2.5} y={33} width={5} height={4} fill="#a8a7b5" stroke={INK} strokeWidth={1} />
            <rect x={CX - 1} y={34.5} width={2} height={1} fill={INK} />
          </g>
        </g>
      )}
      {completed >= 9 && (
        <rect x={TX - 1} y={TOP + 1} width={TOOTH_W + 2} height={TOOTH_H - 2} fill="#1fd6e8" opacity={0.12} />
      )}

      {/* Lips slide away when the retractor goes in */}
      <g style={{ transform: `translateY(${open ? -19 : 0}px)`, transition: "transform 0.8s ease-out" }}>
        <polygon points="0,-6 96,-6 96,26 72,30 48,32 24,30 0,26" fill="#c85a6a" />
        <rect x={0} y={-6} width={96} height={9} fill="#f0b88a" />
        <rect x={24} y={29} width={48} height={1} fill="#e0808c" />
      </g>
      <g style={{ transform: `translateY(${open ? 14 : 0}px)`, transition: "transform 0.8s ease-out" }}>
        <polygon points="0,70 96,70 96,48 72,45 48,44 24,45 0,48" fill="#c85a6a" />
        <rect x={24} y={45} width={48} height={1} fill="#e0808c" />
      </g>

      {/* Cheeks and the retractor */}
      <polygon points="0,0 10,0 6,20 4,32 6,44 10,64 0,64" fill="#f0b88a" />
      <polygon points="96,0 86,0 90,20 92,32 90,44 86,64 96,64" fill="#f0b88a" />
      <g style={{ opacity: open ? 1 : 0, transition: "opacity 0.5s 0.3s" }}>
        <rect x={3} y={14} width={3} height={36} fill="#dfdde8" stroke={INK} strokeWidth={1} />
        <rect x={3} y={13} width={11} height={3} fill="#dfdde8" stroke={INK} strokeWidth={1} />
        <rect x={3} y={48} width={11} height={3} fill="#dfdde8" stroke={INK} strokeWidth={1} />
        <rect x={90} y={14} width={3} height={36} fill="#dfdde8" stroke={INK} strokeWidth={1} />
        <rect x={82} y={13} width={11} height={3} fill="#dfdde8" stroke={INK} strokeWidth={1} />
        <rect x={82} y={48} width={11} height={3} fill="#dfdde8" stroke={INK} strokeWidth={1} />
      </g>

      {anim && <Action anim={anim} />}
    </svg>
  );
}
