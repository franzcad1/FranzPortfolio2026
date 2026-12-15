"use client";
import { PixelSprite } from "./PixelSprite";
import { AGENT, packById } from "./packArt";

interface Props {
  shown: number;
  limit: number;
  overweight: boolean;
  approved: boolean;
  packed: string[];
  binOver: boolean;
  binFlash: number;
  settleKey: number;
}

const CSS = `
@keyframes ck-drop { 0%{transform:translateY(-26px)} 60%{transform:translateY(2px)} 100%{transform:translateY(0)} }
@keyframes ck-blink { 0%,100%{opacity:1} 50%{opacity:0.25} }
@keyframes ck-pop { 0%{transform:translateY(0)} 40%{transform:translateY(-3px)} 100%{transform:translateY(0)} }
@keyframes ck-stamp { 0%{transform:scale(2.4) rotate(-12deg);opacity:0} 60%{transform:scale(1) rotate(-12deg);opacity:1} 100%{transform:scale(1) rotate(-12deg);opacity:1} }
@keyframes ck-slide { 0%{transform:translateY(8px);opacity:0} 100%{transform:translateY(0);opacity:1} }
@keyframes ck-lid { 0%{transform:rotate(0)} 100%{transform:rotate(-28deg)} }
@media (prefers-reduced-motion: reduce) { .ck * { animation-duration: .01s !important; } }
`;
const box = { transformBox: "fill-box" as const, transformOrigin: "center" };
const INK = "#141318";

// The airline check-in counter: bag on the scale, the agent, and a bin for what you leave behind.
export function CheckInScene({ shown, limit, overweight, approved, packed, binOver, binFlash, settleKey }: Props) {
  const color = approved ? "#5cc060" : overweight ? "#ff4a4a" : "#f0c04a";
  const over = Math.max(0, shown - limit);
  return (
    <svg className="ck" viewBox="0 0 96 64" width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="Airline check-in counter with a luggage scale" style={{ display: "block" }}>
      <style>{CSS}</style>

      {/* Hall */}
      <rect width={96} height={64} fill="#2f4552" />
      <rect y={36} width={96} height={28} fill="#41505a" />
      {[16, 32, 48, 64, 80].map((x) => <rect key={x} x={x} y={36} width={1} height={28} fill="#38464f" />)}
      <rect x={26} y={3} width={44} height={9} fill={INK} />
      <rect x={28} y={5} width={40} height={5} fill="#137a8a" />
      <text x={48} y={9.2} textAnchor="middle" fontSize={4.2} fill="#fff" style={{ fontFamily: "var(--font-pixel)" }}>CHECK-IN</text>
      {[8, 84].map((x) => (
        <g key={x}>
          <rect x={x} y={14} width={6} height={22} fill="#1b2a4a" />
          <rect x={x + 1} y={15} width={4} height={8} fill="#1fd6e8" opacity={0.5} />
        </g>
      ))}

      {/* Agent behind the counter */}
      <g transform="translate(70 14)"><PixelSprite rows={AGENT} scale={1.5} /></g>

      {/* Weight display */}
      <rect x={42} y={14} width={28} height={16} fill={INK} />
      <rect x={44} y={16} width={24} height={12} fill="#06120a" />
      <text x={56} y={24.5} textAnchor="middle" fontSize={7.5} fill={color} style={{ fontFamily: "var(--font-pixel)", animation: overweight && !approved ? "ck-blink 0.7s steps(2) infinite" : undefined }}>
        {shown.toFixed(1)}
      </text>
      <text x={66} y={27} textAnchor="end" fontSize={3} fill={color} style={{ fontFamily: "var(--font-pixel)" }}>KG</text>
      <text x={56} y={13} textAnchor="middle" fontSize={3} fill="#c3c2ce" style={{ fontFamily: "var(--font-pixel)" }}>LIMIT {limit} KG</text>

      {/* Counter */}
      <rect y={38} width={96} height={26} fill="#a8a7b5" />
      <rect y={38} width={96} height={3} fill="#dfdde8" />
      <rect y={46} width={96} height={18} fill="#6b7d88" />
      <rect y={46} width={96} height={1} fill="#141318" />

      {/* Scale */}
      <rect x={24} y={41} width={44} height={2} fill="#c3c2ce" />
      <rect x={24} y={43} width={44} height={4} fill="#3a394a" />

      {/* Suitcase on the scale */}
      <g key={settleKey} style={{ animation: "ck-drop 0.5s ease-out" }}>
        {overweight && (
          <g>
            {packed.slice(0, 3).map((id, i) => (
              <g key={id} transform={`translate(${30 + i * 10} ${14 + (i % 2) * 2})`}>
                <g style={{ animation: `ck-pop 0.6s ${i * 0.1}s ease-in-out infinite` }}>
                  <PixelSprite rows={packById[id].art} scale={1} />
                </g>
              </g>
            ))}
          </g>
        )}
        <rect x={28} y={24} width={36} height={17} fill="#d4572f" stroke={INK} strokeWidth={1} />
        <rect x={28} y={24} width={36} height={2} fill="#a8501f" />
        <rect x={28} y={38} width={36} height={3} fill="#8a3a1f" />
        {!overweight && <rect x={40} y={21} width={12} height={3} fill={INK} />}
        <rect x={32} y={28} width={5} height={4} fill="#1fd6e8" />
        <rect x={55} y={31} width={5} height={5} fill="#f0c04a" />
        <rect x={44} y={30} width={5} height={4} fill="#f0c04a" stroke={INK} strokeWidth={1} />
        {overweight && (
          <g style={{ animation: "ck-lid 0.4s ease-out forwards", transformOrigin: "28px 24px" }}>
            <rect x={28} y={20} width={36} height={4} fill="#a8501f" stroke={INK} strokeWidth={1} />
          </g>
        )}
        <rect x={31} y={41} width={4} height={3} fill={INK} />
        <rect x={57} y={41} width={4} height={3} fill={INK} />
      </g>

      {/* Over-the-limit banner */}
      {overweight && !approved && (
        <g>
          <rect x={4} y={3} width={36} height={13} fill="#ff4a4a" stroke={INK} strokeWidth={1} />
          <text x={22} y={8.6} textAnchor="middle" fontSize={3.6} fill="#fff" style={{ fontFamily: "var(--font-pixel)" }}>OVERWEIGHT</text>
          <text x={22} y={13.6} textAnchor="middle" fontSize={4} fill="#fff" style={{ fontFamily: "var(--font-pixel)" }}>+{over.toFixed(1)} KG</text>
        </g>
      )}

      {/* Approved stamp + boarding pass */}
      {approved && (
        <g>
          <g style={{ animation: "ck-stamp 0.5s ease-out forwards", ...box }}>
            <rect x={6} y={4} width={34} height={12} fill="none" stroke="#5cc060" strokeWidth={1.5} />
            <text x={23} y={12} textAnchor="middle" fontSize={4.4} fill="#5cc060" style={{ fontFamily: "var(--font-pixel)" }}>APPROVED</text>
          </g>
          <g style={{ animation: "ck-slide 0.6s 0.5s ease-out both" }}>
            <rect x={70} y={48} width={22} height={9} fill="#fff" stroke={INK} strokeWidth={1} />
            <rect x={70} y={48} width={22} height={3} fill="#137a8a" />
            <rect x={72} y={53} width={10} height={1} fill={INK} />
            <rect x={72} y={55} width={14} height={1} fill="#a8a7b5" />
          </g>
        </g>
      )}

      {/* Leave-behind bin */}
      <rect x={4} y={49} width={20} height={13} fill={binOver ? "rgba(255,74,74,0.35)" : "rgba(0,0,0,0.35)"} stroke={binFlash ? "#ffffff" : "#ff4a4a"} strokeWidth={1} strokeDasharray="2 1" />
      <text x={14} y={54.5} textAnchor="middle" fontSize={2.6} fill="#ff8a8a" style={{ fontFamily: "var(--font-pixel)" }}>LEAVE</text>
      <text x={14} y={58.5} textAnchor="middle" fontSize={2.6} fill="#ff8a8a" style={{ fontFamily: "var(--font-pixel)" }}>BEHIND</text>
      <rect data-drop="leave" x={0} y={46} width={28} height={18} fill="rgba(0,0,0,0.001)" />
    </svg>
  );
}
