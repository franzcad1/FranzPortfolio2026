"use client";
import { PixelSprite } from "./PixelSprite";
import { PATIENTS, SLOT_LABELS } from "./clinicArt";

export const VW = 160;
export const VH = 80;

// The corridor: the back wall (with the four doors) sits between these edges; the rest is perspective.
const BX0 = 28;
const BX1 = 132;
const BY0 = 6;
const BY1 = 44;
const DOOR_W = 19;
const DOOR_X = [33, 58, 83, 108];
const DOOR_TOP = 15;
const SEAT_X = [28, 64, 100, 136];
const SEAT_Y = 76;
const MID = VW / 2;
const INK = "#141318";

// "9:00 AM" -> "9AM": the pixel font is wide, so the plaques use the short form.
const shortLabel = (label: string) => label.replace(":00 ", "");

export interface Bubble { id: string; text: string; bad: boolean; key: number }

interface Props {
  placed: Record<string, number>;
  movingId: string | null;
  selectedId: string | null;
  overSlot: number | null;
  flashSlot: number | null;
  stomp: { id: string; key: number } | null;
  opened: number[];
  playing: boolean;
  sunGo: boolean;
  accent: string;
  bubble: Bubble | null;
  onDown: (e: React.PointerEvent, id: string) => void;
  onDoor: (slot: number) => void;
}

const CSS = `
@keyframes cl-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-0.5px)} }
@keyframes cl-stomp { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-1.6px)} 40%{transform:translateX(1.6px)} 60%{transform:translateX(-1.2px)} 80%{transform:translateX(1.2px)} }
@keyframes cl-pop { 0%{transform:scale(0);opacity:0} 40%{transform:scale(1.3);opacity:1} 100%{transform:scale(1) translateY(-4px);opacity:0} }
@keyframes cl-flicker { 0%,100%{opacity:1} 47%{opacity:1} 50%{opacity:0.45} 53%{opacity:1} }
@keyframes cl-pulse { 0%,100%{opacity:0.55} 50%{opacity:1} }
@keyframes cl-sway { 0%,100%{transform:rotate(-2deg)} 50%{transform:rotate(2deg)} }
@keyframes cl-hand { to{transform:rotate(360deg)} }
@keyframes cl-bubble { 0%{transform:translate(-50%,-100%) scale(0.6);opacity:0} 20%{transform:translate(-50%,-100%) scale(1.05);opacity:1} 100%{transform:translate(-50%,-100%) scale(1);opacity:1} }
@media (prefers-reduced-motion: reduce) { .cl * { animation-duration: .01s !important; transition-duration: .01s !important; } }
`;

export function positionOf(id: string, placed: Record<string, number>) {
  const pi = PATIENTS.findIndex((p) => p.id === id);
  const slot = placed[id];
  if (slot !== undefined) return { x: DOOR_X[slot] + DOOR_W / 2, y: 47, s: 1, slot };
  return { x: SEAT_X[pi], y: SEAT_Y, s: 1.9, slot: undefined as number | undefined };
}

// A point on a side wall by fraction along the corridor (s) and height (v).
const side = (left: boolean, s: number, v: number): [number, number] => {
  const x = left ? BX0 * s : VW - (VW - BX1) * s;
  const top = BY0 * s;
  const bot = VH - (VH - BY1) * s;
  return [x, bot - (bot - top) * v];
};
const poly = (pts: [number, number][]) => pts.map((p) => p.join(",")).join(" ");

export function ClinicScene({ placed, movingId, selectedId, overSlot, flashSlot, stomp, opened, playing, sunGo, accent, bubble, onDown, onDoor }: Props) {
  const ordered = [...PATIENTS].sort((a, b) => positionOf(a.id, placed).y - positionOf(b.id, placed).y);
  const w = DOOR_W;

  return (
    <div className="cl relative w-full h-full">
      <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="Clinic hallway with four appointment doors and a waiting room" style={{ display: "block" }}>
        <style>{CSS}</style>
        <defs>
          <radialGradient id="cl-cone" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff6c8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fff6c8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cl-vig" cx="50%" cy="46%" r="75%">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.62" />
          </radialGradient>
          <linearGradient id="cl-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2b3946" />
            <stop offset="100%" stopColor="#566676" />
          </linearGradient>
        </defs>

        {/* Ceiling, walls, floor */}
        <polygon points={`0,0 ${VW},0 ${BX1},${BY0} ${BX0},${BY0}`} fill="#1d2630" />
        <polygon points={`0,0 ${BX0},${BY0} ${BX0},${BY1} 0,${VH}`} fill="#2f4552" />
        <polygon points={`${VW},0 ${BX1},${BY0} ${BX1},${BY1} ${VW},${VH}`} fill="#2a3e4a" />
        <polygon points={`${BX0},${BY0} ${BX1},${BY0} ${BX1},${BY1} ${BX0},${BY1}`} fill="#37505e" />
        <polygon points={`0,${VH} ${VW},${VH} ${BX1},${BY1} ${BX0},${BY1}`} fill="url(#cl-floor)" />

        {/* Floor tiles converging on the back wall */}
        {Array.from({ length: 13 }, (_, i) => (
          <line key={`v${i}`} x1={(i / 12) * VW} y1={VH} x2={BX0 + (i / 12) * (BX1 - BX0)} y2={BY1} stroke="#1d2933" strokeWidth={0.35} opacity={0.7} />
        ))}
        {[0.08, 0.2, 0.34, 0.5, 0.68, 0.86].map((t) => {
          const y = BY1 + (VH - BY1) * t;
          const xl = BX0 - BX0 * t;
          return <line key={`h${t}`} x1={xl} y1={y} x2={VW - xl} y2={y} stroke="#1d2933" strokeWidth={0.35} opacity={0.7} />;
        })}

        {/* Wall rails, baseboards and posters in perspective */}
        {[true, false].map((left) => (
          <g key={String(left)}>
            <polyline points={poly([side(left, 0, 0.3), side(left, 1, 0.3)])} fill="none" stroke="#6b7d88" strokeWidth={0.9} />
            <polyline points={poly([side(left, 0, 0.02), side(left, 1, 0.02)])} fill="none" stroke="#141f27" strokeWidth={1.2} />
            <polygon points={poly([side(left, 0.2, 0.45), side(left, 0.62, 0.45), side(left, 0.62, 0.85), side(left, 0.2, 0.85)])} fill={left ? "#e8e2d4" : "#cfe3ea"} stroke={INK} strokeWidth={0.5} />
            <polygon points={poly([side(left, 0.27, 0.55), side(left, 0.52, 0.55), side(left, 0.52, 0.62), side(left, 0.27, 0.62)])} fill={left ? "#3f6fb5" : "#e04070"} />
            <polygon points={poly([side(left, 0.27, 0.68), side(left, 0.46, 0.68), side(left, 0.46, 0.72), side(left, 0.27, 0.72)])} fill="#a8a7b5" />
          </g>
        ))}

        {/* Back wall details: baseboard and a wall clock on the right wall */}
        <rect x={BX0} y={BY1 - 1.4} width={BX1 - BX0} height={1.4} fill="#1d2933" />
        <circle cx={147} cy={26} r={3.6} fill="#fff" stroke={INK} strokeWidth={0.6} />
        <g style={{ transformOrigin: "147px 26px", animation: "cl-hand 60s linear infinite" }}><rect x={146.7} y={23.2} width={0.6} height={3} fill={INK} /></g>
        <g style={{ transformOrigin: "147px 26px", animation: `cl-hand ${playing ? 3.5 : 720}s linear infinite` }}><rect x={146.7} y={24.2} width={0.6} height={2.2} fill="#e04070" /></g>

        {/* Doors on the back wall */}
        {DOOR_X.map((x, i) => {
          const open = opened.includes(i);
          const over = overSlot === i;
          const flash = flashSlot === i;
          const armed = selectedId !== null;
          return (
            <g key={i}>
              <rect data-drop={`slot:${i}`} x={x - 3} y={0} width={w + 6} height={52} fill="rgba(0,0,0,0.001)" onClick={() => onDoor(i)} style={{ cursor: armed ? "pointer" : "default" }} />
              {(over || flash || (armed && !playing)) && (
                <rect x={x - 1.6} y={DOOR_TOP - 1.6} width={w + 3.2} height={BY1 - DOOR_TOP + 1.6} fill="none" stroke={flash ? "#ff4a4a" : accent} strokeWidth={over ? 1.4 : 0.8} style={{ animation: over || flash ? undefined : "cl-pulse 1.2s ease-in-out infinite", filter: `drop-shadow(0 0 2px ${flash ? "#ff4a4a" : accent})` }} />
              )}
              <rect x={x - 1} y={DOOR_TOP - 1} width={w + 2} height={BY1 - DOOR_TOP + 1} fill={INK} />
              <rect x={x} y={DOOR_TOP} width={w} height={BY1 - DOOR_TOP} fill={open ? "#16222b" : "#5a472f"} />
              {open ? (
                <g>
                  <rect x={x + w * 0.2} y={DOOR_TOP + 17} width={w * 0.6} height={7} fill="#3f6fb5" stroke={INK} strokeWidth={0.5} />
                  <rect x={x + w * 0.6} y={DOOR_TOP + 4} width={w * 0.26} height={6} fill="#f0c04a" opacity={0.55} />
                  <rect x={x + w * 0.2} y={DOOR_TOP + 24} width={w * 0.6} height={2} fill="#244877" />
                </g>
              ) : (
                <g>
                  <rect x={x + w * 0.2} y={DOOR_TOP + 3} width={w * 0.6} height={8} fill="#2b2f5a" />
                  <rect x={x + w * 0.2} y={DOOR_TOP + 3} width={w * 0.6} height={2} fill="#4a4f8a" opacity={0.6} />
                  <rect x={x + w * 0.17} y={DOOR_TOP + 14} width={w * 0.3} height={11} fill="#6b4a33" />
                  <rect x={x + w * 0.53} y={DOOR_TOP + 14} width={w * 0.3} height={11} fill="#6b4a33" />
                  <rect x={x + w * 0.85} y={DOOR_TOP + 17} width={1.2} height={2.6} fill="#f0c04a" />
                </g>
              )}
              {/* Brass plaque */}
              <rect x={x} y={8} width={w} height={5.6} fill="#b98a24" stroke={INK} strokeWidth={0.5} />
              <rect x={x + 0.6} y={8.6} width={w - 1.2} height={1} fill="#f0d78a" />
              <text x={x + w / 2} y={12.3} textAnchor="middle" fontSize={2.9} fill="#2a1d08" style={{ fontFamily: "var(--font-pixel)" }}>
                {shortLabel(SLOT_LABELS[i])}
              </text>
              <rect x={x + w * 0.2} y={BY1 - 2.2} width={w * 0.6} height={0.9} fill={open ? "#5cc060" : "#4b5a66"} />
            </g>
          );
        })}

        {/* Ceiling lights, light cones and a flickering tube */}
        {[0.2, 0.5, 0.8].map((t, i) => {
          const y = BY0 * t;
          const hw = 20 * (1 - t) + 5;
          const h = 2.2 * (1 - t) + 0.6;
          return (
            <polygon
              key={i}
              points={`${MID - hw},${y} ${MID + hw},${y} ${MID + hw * 0.8},${y + h} ${MID - hw * 0.8},${y + h}`}
              fill="#f5f0c8"
              style={{ animation: i === 1 ? "cl-flicker 6s linear infinite" : undefined }}
            />
          );
        })}
        {[[46, 58, 28, 3.4], [114, 58, 28, 3.4], [MID, 70, 40, 4.4], [MID, 49, 24, 2.6]].map(([cx, cy, rx, ry], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#cl-cone)" />
        ))}

        {/* Waiting-room chairs */}
        {SEAT_X.map((x, i) => (
          <g key={i}>
            <ellipse cx={x} cy={SEAT_Y + 1} rx={14} ry={2.6} fill="rgba(0,0,0,0.35)" />
            <rect x={x - 11} y={SEAT_Y - 27} width={22} height={14} fill="#3f6fb5" stroke={INK} strokeWidth={0.7} />
            <rect x={x - 12} y={SEAT_Y - 14} width={24} height={9} fill="#244877" stroke={INK} strokeWidth={0.7} />
            <rect x={x - 10} y={SEAT_Y - 5} width={2.4} height={5} fill={INK} />
            <rect x={x + 7.6} y={SEAT_Y - 5} width={2.4} height={5} fill={INK} />
          </g>
        ))}

        {/* A plant in the corner */}
        <g style={{ transformOrigin: "9px 70px", animation: "cl-sway 4s ease-in-out infinite" }}>
          <rect x={6} y={58} width={2} height={12} fill="#2d7a3a" />
          <rect x={9} y={55} width={2} height={15} fill="#3f9a4a" />
          <rect x={12} y={59} width={2} height={11} fill="#2d7a3a" />
          <rect x={4} y={61} width={5} height={2} fill="#3f9a4a" />
          <rect x={11} y={58} width={5} height={2} fill="#3f9a4a" />
        </g>
        <rect x={5} y={70} width={10} height={7} fill="#a8501f" stroke={INK} strokeWidth={0.6} />

        {/* Patients */}
        {ordered.map((p) => {
          const pos = positionOf(p.id, placed);
          const placedAt = pos.slot !== undefined;
          const gone = placedAt && opened.includes(pos.slot as number);
          const stomping = stomp?.id === p.id;
          const selected = selectedId === p.id;
          return (
            <g
              key={p.id}
              onPointerDown={(e) => { if (!placedAt && !playing) onDown(e, p.id); }}
              style={{
                transform: `translate(${pos.x}px, ${gone ? 41 : pos.y}px)`,
                transition: gone ? "transform 0.8s ease-in, opacity 0.6s 0.4s" : "transform 1.1s ease-in-out",
                cursor: placedAt || playing ? "default" : "grab",
                touchAction: "none",
                opacity: movingId === p.id ? 0.25 : gone ? 0 : 1,
              }}
            >
              <g style={{ transform: `scale(${pos.s})`, transformOrigin: "0 0", transition: "transform 1.1s ease-in-out" }}>
                <ellipse cx={0} cy={0.6} rx={7} ry={1.8} fill="rgba(0,0,0,0.4)" />
                {selected && <ellipse cx={0} cy={0.6} rx={9} ry={2.6} fill="none" stroke={accent} strokeWidth={0.7} style={{ animation: "cl-pulse 0.9s ease-in-out infinite", filter: `drop-shadow(0 0 2px ${accent})` }} />}
                <g key={stomping ? stomp.key : 0} style={{ animation: stomping ? "cl-stomp 0.5s linear" : !placedAt ? "cl-bob 1.7s ease-in-out infinite" : undefined }}>
                  <g transform="translate(-8 -16)">
                    <PixelSprite rows={p.art} scale={1} />
                  </g>
                </g>
              </g>
            </g>
          );
        })}

        {/* Hearts when a patient is seen */}
        {opened.map((i) => (
          <g key={i} transform={`translate(${DOOR_X[i] + w / 2 - 3} 1.5)`}>
            <g style={{ animation: "cl-pop 1.2s ease-out forwards", transformBox: "fill-box", transformOrigin: "center" }}>
              <rect x={0} y={0} width={2.4} height={1.2} fill="#e04070" />
              <rect x={3.6} y={0} width={2.4} height={1.2} fill="#e04070" />
              <rect x={0} y={1.2} width={6} height={2.4} fill="#e04070" />
              <rect x={1.2} y={3.6} width={3.6} height={1.2} fill="#e04070" />
              <rect x={2.4} y={4.8} width={1.2} height={1.2} fill="#e04070" />
            </g>
          </g>
        ))}

        {/* Time of day: the light warms toward evening during playback */}
        <rect width={VW} height={VH} fill={sunGo ? "#ff7a3a" : "#ffe2a8"} opacity={sunGo ? 0.2 : 0.06} style={{ pointerEvents: "none", transition: "fill 3.2s linear, opacity 3.2s linear" }} />
        <rect width={VW} height={VH} fill="url(#cl-vig)" style={{ pointerEvents: "none" }} />
      </svg>

      {/* Speech bubble above whoever is talking */}
      {bubble && (() => {
        const pos = positionOf(bubble.id, placed);
        return (
          <div
            key={bubble.key}
            className="gm-bubble absolute pointer-events-none"
            style={{
              left: `${(pos.x / VW) * 100}%`, top: `${((pos.y - 16 * pos.s - 2) / VH) * 100}%`, maxWidth: 220, zIndex: 5,
              transform: "translate(-50%, -100%)", animation: "cl-bubble 0.3s ease-out forwards",
            }}
          >
            <div style={{ background: "#fff", color: "#141318", border: `3px solid ${bubble.bad ? "#e04070" : "#141318"}`, borderRadius: 8, padding: "6px 9px", boxShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
              <p style={{ fontFamily: "var(--font-pixel)", fontSize: 7, color: bubble.bad ? "#e04070" : "#3f6fb5", marginBottom: 3 }}>
                {PATIENTS.find((p) => p.id === bubble.id)?.name.toUpperCase()}
              </p>
              <p style={{ fontSize: 13, lineHeight: 1.3 }}>{bubble.text}</p>
            </div>
            <div style={{ width: 12, height: 12, background: "#fff", borderRight: `3px solid ${bubble.bad ? "#e04070" : "#141318"}`, borderBottom: `3px solid ${bubble.bad ? "#e04070" : "#141318"}`, transform: "translateX(-50%) rotate(45deg)", marginLeft: "50%", marginTop: -7 }} />
          </div>
        );
      })()}
    </div>
  );
}
