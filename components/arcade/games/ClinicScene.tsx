"use client";
import { PixelSprite } from "./PixelSprite";
import { PATIENTS, SLOT_LABELS } from "./clinicArt";

interface Props {
  placed: Record<string, number>;
  movingId: string | null;
  overSlot: number | null;
  flashSlot: number | null;
  stomp: { id: string; key: number } | null;
  opened: number[];
  playing: boolean;
  sunGo: boolean;
  accent: string;
  onDown: (e: React.PointerEvent, id: string) => void;
}

const CSS = `
@keyframes cl-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-0.6px)} }
@keyframes cl-stomp { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-1.6px)} 40%{transform:translateX(1.6px)} 60%{transform:translateX(-1.2px)} 80%{transform:translateX(1.2px)} }
@keyframes cl-pop { 0%{transform:scale(0);opacity:0} 40%{transform:scale(1.3);opacity:1} 100%{transform:scale(1) translateY(-4px);opacity:0} }
@keyframes cl-life { 0%{opacity:0} 15%{opacity:1} 80%{opacity:1} 100%{opacity:0} }
@media (prefers-reduced-motion: reduce) { .cl * { animation-duration: .01s !important; transition-duration: .01s !important; } }
`;

const DOOR_X = [6, 28, 50, 72];
const DOOR_Y = 7;
const INK = "#141318";
const origin = { transformBox: "fill-box" as const, transformOrigin: "center" };

// A clinic hallway: four operatory doors on the wall, a waiting room along the floor.
export function ClinicScene({ placed, movingId, overSlot, flashSlot, stomp, opened, playing, sunGo, accent, onDown }: Props) {
  return (
    <svg className="cl" viewBox="0 0 96 64" width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="Clinic hallway with four appointment doors and a waiting room" style={{ display: "block" }}>
      <style>{CSS}</style>

      {/* Wall and floor */}
      <rect width={96} height={64} fill="#2f4552" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 8} y={0} width={1} height={36} fill="#365060" />)}
      <rect y={34} width={96} height={2} fill="#a8a7b5" />
      <rect y={36} width={96} height={28} fill="#41505a" />
      {[16, 32, 48, 64, 80].map((x) => <rect key={x} x={x} y={36} width={1} height={28} fill="#38464f" />)}
      <rect y={50} width={96} height={1} fill="#38464f" />

      {/* Door drop zones (under everything else) */}
      {DOOR_X.map((x, i) => <rect key={i} data-drop={`slot:${i}`} x={x - 3} y={0} width={22} height={38} fill="rgba(0,0,0,0.001)" />)}

      {/* Operatory doors */}
      {DOOR_X.map((x, i) => {
        const open = opened.includes(i);
        const over = overSlot === i;
        const flash = flashSlot === i;
        return (
          <g key={i}>
            <rect x={x - 1} y={DOOR_Y - 1} width={18} height={29} fill={flash ? "#ff4a4a" : over ? accent : INK} />
            <rect x={x} y={DOOR_Y} width={16} height={27} fill={open ? "#1d2c36" : "#5a472f"} />
            {open ? (
              <g>
                <rect x={x + 3} y={DOOR_Y + 14} width={10} height={7} fill="#3f6fb5" stroke={INK} strokeWidth={0.6} />
                <rect x={x + 10} y={DOOR_Y + 5} width={4} height={6} fill="#f0c04a" opacity={0.6} />
                <rect x={x + 3} y={DOOR_Y + 21} width={10} height={2} fill="#244877" />
              </g>
            ) : (
              <g>
                <rect x={x + 3} y={DOOR_Y + 3} width={10} height={7} fill="#2b2f5a" />
                <rect x={x + 3} y={DOOR_Y + 13} width={4} height={10} fill="#6b4a33" />
                <rect x={x + 9} y={DOOR_Y + 13} width={4} height={10} fill="#6b4a33" />
                <rect x={x + 13} y={DOOR_Y + 16} width={1} height={2} fill="#f0c04a" />
              </g>
            )}
            <rect x={x} y={0} width={16} height={5} fill={INK} />
            <text x={x + 8} y={4} textAnchor="middle" fontSize={3.2} fill="#ffe600" style={{ fontFamily: "var(--font-pixel)" }}>
              {SLOT_LABELS[i].replace(" ", "")}
            </text>
            <rect x={x + 5} y={DOOR_Y + 25} width={6} height={1} fill={open ? "#5cc060" : "#6b6a7c"} />
          </g>
        );
      })}

      {/* Waiting-room chairs */}
      {[0, 1, 2, 3].map((i) => {
        const x = 4 + i * 22;
        return (
          <g key={i}>
            <rect x={x + 2} y={42} width={20} height={7} fill="#3f6fb5" stroke={INK} strokeWidth={0.7} />
            <rect x={x + 1} y={49} width={22} height={6} fill="#244877" stroke={INK} strokeWidth={0.7} />
            <rect x={x + 3} y={55} width={2} height={3} fill={INK} />
            <rect x={x + 19} y={55} width={2} height={3} fill={INK} />
          </g>
        );
      })}
      <text x={48} y={62} textAnchor="middle" fontSize={2.6} fill="#a8a7b5" style={{ fontFamily: "var(--font-pixel)" }}>WAITING ROOM</text>

      {/* Patients */}
      {PATIENTS.map((p, pi) => {
        const slot = placed[p.id];
        const placedAt = slot !== undefined;
        const x = placedAt ? DOOR_X[slot] : 4 + pi * 22 - 1;
        const y = placedAt ? DOOR_Y + 9 : 33;
        const s = placedAt ? 1 : 1.5;
        const gone = placedAt && opened.includes(slot);
        const stomping = stomp?.id === p.id;
        return (
          <g
            key={p.id}
            onPointerDown={(e) => { if (!placedAt && !playing) onDown(e, p.id); }}
            style={{
              transform: `translate(${x}px, ${y}px)`,
              transition: "transform 0.8s ease-in-out",
              cursor: placedAt || playing ? "default" : "grab",
              touchAction: "none",
              opacity: movingId === p.id ? 0.25 : gone ? 0 : 1,
              ...(gone ? { transitionProperty: "transform, opacity", transitionDuration: "0.8s, 0.6s", transitionDelay: "0s, 0.5s" } : {}),
            }}
          >
            <g style={{ transform: `scale(${s})`, transformOrigin: "0 0", transition: "transform 0.8s ease-in-out" }}>
              <g key={stomping ? stomp.key : 0} style={{ animation: stomping ? "cl-stomp 0.5s linear" : !placedAt ? "cl-bob 1.6s ease-in-out infinite" : undefined }}>
                <PixelSprite rows={p.art} scale={1} />
              </g>
            </g>
            {stomping && (
              <g key={`b${stomp.key}`} style={{ animation: "cl-life 1.2s linear forwards" }}>
                <rect x={9} y={-5} width={7} height={7} fill="#fff" stroke={INK} strokeWidth={0.8} />
                <text x={12.5} y={0.4} textAnchor="middle" fontSize={5} fill="#e04070" style={{ fontFamily: "var(--font-pixel)" }}>!</text>
              </g>
            )}
          </g>
        );
      })}

      {/* Hearts when a patient is seen */}
      {opened.map((i) => (
        <g key={i} transform={`translate(${DOOR_X[i] + 5.5} 1)`}>
          <g style={{ animation: "cl-pop 1.2s ease-out forwards", ...origin }}>
            <rect x={0} y={0} width={2} height={1} fill="#e04070" />
            <rect x={3} y={0} width={2} height={1} fill="#e04070" />
            <rect x={0} y={1} width={5} height={2} fill="#e04070" />
            <rect x={1} y={3} width={3} height={1} fill="#e04070" />
            <rect x={2} y={4} width={1} height={1} fill="#e04070" />
          </g>
        </g>
      ))}

      {/* Day bar with a sun that crosses it during playback */}
      <rect x={6} y={59} width={84} height={1} fill="#6b6a7c" />
      {playing && (
        <g style={{ transform: `translateX(${sunGo ? 84 : 0}px)`, transition: sunGo ? "transform 7s linear" : "none" }}>
          <circle cx={6} cy={59.5} r={2.4} fill="#f0c04a" stroke={INK} strokeWidth={0.6} />
        </g>
      )}
    </svg>
  );
}
