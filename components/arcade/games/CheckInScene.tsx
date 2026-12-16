"use client";
import { PixelSprite } from "./PixelSprite";
import { AGENT, TRAVELERS, packById } from "./packArt";

export const VW = 160;
export const VH = 80;

const BX0 = 32;
const BX1 = 128;
const BY0 = 8;
const BY1 = 46;
const INK = "#141318";
const AGENT_X = 112;
const AGENT_Y = 56;
const AGENT_S = 2;
const QUEUE: [number, number, number][] = [[112, 68, 1.3], [131, 73, 1.6], [150, 78, 1.9]];

interface Props {
  shown: number;
  limit: number;
  overweight: boolean;
  approved: boolean;
  packed: string[];
  binOver: boolean;
  binFlash: boolean;
  settleKey: number;
  agentLine: string;
  agentKey: number;
  queueBubble: { text: string; key: number } | null;
}

const CSS = `
@keyframes ck-drop { 0%{transform:translateY(-22px)} 60%{transform:translateY(2px)} 100%{transform:translateY(0)} }
@keyframes ck-blink { 0%,100%{opacity:1} 50%{opacity:0.25} }
@keyframes ck-pop { 0%{transform:translateY(0)} 40%{transform:translateY(-3px)} 100%{transform:translateY(0)} }
@keyframes ck-stamp { 0%{transform:scale(2.4) rotate(-12deg);opacity:0} 60%{transform:scale(1) rotate(-12deg);opacity:1} 100%{transform:scale(1) rotate(-12deg);opacity:1} }
@keyframes ck-slide { 0%{transform:translate(-6px,-4px);opacity:0} 100%{transform:translate(0,0);opacity:1} }
@keyframes ck-lid { 0%{transform:rotate(0)} 100%{transform:rotate(-28deg)} }
@keyframes ck-alarm { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.35;transform:scale(0.8)} }
@keyframes ck-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-0.6px)} }
@keyframes ck-flicker { 0%,100%{opacity:1} 48%{opacity:1} 50%{opacity:0.4} 52%{opacity:1} }
@keyframes ck-bubble { 0%{transform:translate(-50%,-100%) scale(0.6);opacity:0} 20%{transform:translate(-50%,-100%) scale(1.05);opacity:1} 100%{transform:translate(-50%,-100%) scale(1);opacity:1} }
@media (prefers-reduced-motion: reduce) { .ck * { animation-duration: .01s !important; transition-duration: .01s !important; } }
`;

const side = (left: boolean, s: number, v: number): [number, number] => {
  const x = left ? BX0 * s : VW - (VW - BX1) * s;
  const top = BY0 * s;
  const bot = VH - (VH - BY1) * s;
  return [x, bot - (bot - top) * v];
};
const poly = (pts: [number, number][]) => pts.map((p) => p.join(",")).join(" ");

const bubbleBox = (text: string, tone: "agent" | "queue") => (
  <>
    <div style={{ background: "#fff", color: "#141318", border: `3px solid ${tone === "queue" ? "#e04070" : "#141318"}`, borderRadius: 8, padding: "6px 9px", boxShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
      <p style={{ fontFamily: "var(--font-pixel)", fontSize: 7, color: tone === "queue" ? "#e04070" : "#3f6fb5", marginBottom: 3 }}>{tone === "queue" ? "TRAVELER" : "AGENT"}</p>
      <p style={{ fontSize: 13, lineHeight: 1.3 }}>{text}</p>
    </div>
    <div style={{ width: 12, height: 12, background: "#fff", borderRight: `3px solid ${tone === "queue" ? "#e04070" : "#141318"}`, borderBottom: `3px solid ${tone === "queue" ? "#e04070" : "#141318"}`, transform: "translateX(-50%) rotate(45deg)", marginLeft: "50%", marginTop: -7 }} />
  </>
);

// The airline check-in hall: a counter and scale, the agent, a queue of impatient travelers, and a trolley for what you leave behind.
export function CheckInScene({ shown, limit, overweight, approved, packed, binOver, binFlash, settleKey, agentLine, agentKey, queueBubble }: Props) {
  const color = approved ? "#5cc060" : overweight ? "#ff4a4a" : "#f0c04a";
  const over = Math.max(0, shown - limit);

  return (
    <div className="ck relative w-full h-full">
      <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="Airline check-in hall with a luggage scale" style={{ display: "block" }}>
        <style>{CSS}</style>
        <defs>
          <radialGradient id="ck-cone" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8f4ff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#e8f4ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ck-vig" cx="50%" cy="46%" r="75%">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.6" />
          </radialGradient>
          <linearGradient id="ck-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3a4a58" />
            <stop offset="100%" stopColor="#6a7a88" />
          </linearGradient>
        </defs>

        {/* Hall in perspective */}
        <polygon points={`0,0 ${VW},0 ${BX1},${BY0} ${BX0},${BY0}`} fill="#1d2630" />
        <polygon points={`0,0 ${BX0},${BY0} ${BX0},${BY1} 0,${VH}`} fill="#2c4452" />
        <polygon points={`${VW},0 ${BX1},${BY0} ${BX1},${BY1} ${VW},${VH}`} fill="#27404d" />
        <polygon points={`${BX0},${BY0} ${BX1},${BY0} ${BX1},${BY1} ${BX0},${BY1}`} fill="#35505f" />
        <polygon points={`0,${VH} ${VW},${VH} ${BX1},${BY1} ${BX0},${BY1}`} fill="url(#ck-floor)" />
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={(i / 12) * VW} y1={VH} x2={BX0 + (i / 12) * (BX1 - BX0)} y2={BY1} stroke="#27343f" strokeWidth={0.35} opacity={0.7} />
        ))}
        {[0.1, 0.24, 0.4, 0.58, 0.78].map((t) => {
          const y = BY1 + (VH - BY1) * t;
          const xl = BX0 - BX0 * t;
          return <line key={t} x1={xl} y1={y} x2={VW - xl} y2={y} stroke="#27343f" strokeWidth={0.35} opacity={0.7} />;
        })}

        {/* Side walls: departures board on the left, tarmac windows on the right */}
        <polygon points={poly([side(true, 0.18, 0.4), side(true, 0.7, 0.4), side(true, 0.7, 0.9), side(true, 0.18, 0.9)])} fill="#0b1626" stroke={INK} strokeWidth={0.5} />
        {[0.5, 0.62, 0.74, 0.86].map((v, i) => (
          <polyline key={i} points={poly([side(true, 0.24, v), side(true, 0.6 - i * 0.04, v)])} fill="none" stroke={i === 0 ? "#f0c04a" : "#5bc8ff"} strokeWidth={0.7} />
        ))}
        {[0.12, 0.42].map((s0) => (
          <g key={s0}>
            <polygon points={poly([side(false, s0, 0.35), side(false, s0 + 0.24, 0.35), side(false, s0 + 0.24, 0.9), side(false, s0, 0.9)])} fill="#e0833a" stroke={INK} strokeWidth={0.6} />
            <polygon points={poly([side(false, s0, 0.35), side(false, s0 + 0.24, 0.35), side(false, s0 + 0.24, 0.55), side(false, s0, 0.55)])} fill="#1b3a2a" />
            <polygon points={poly([side(false, s0 + 0.04, 0.62), side(false, s0 + 0.2, 0.62), side(false, s0 + 0.2, 0.66), side(false, s0 + 0.04, 0.66)])} fill="#dfdde8" />
          </g>
        ))}

        {/* Sign over the counters */}
        <rect x={62} y={10} width={36} height={7} fill={INK} />
        <rect x={64} y={11.4} width={32} height={4.2} fill="#137a8a" />
        <text x={80} y={14.8} textAnchor="middle" fontSize={3.2} fill="#fff" style={{ fontFamily: "var(--font-pixel)" }}>CHECK-IN</text>

        {/* Lights and cones */}
        {[0.25, 0.55, 0.85].map((t, i) => {
          const y = BY0 * t;
          const hw = 22 * (1 - t) + 5;
          const h = 2.2 * (1 - t) + 0.6;
          return <polygon key={i} points={`${80 - hw},${y} ${80 + hw},${y} ${80 + hw * 0.8},${y + h} ${80 - hw * 0.8},${y + h}`} fill="#eef6ff" style={{ animation: i === 2 ? "ck-flicker 7s linear infinite" : undefined }} />;
        })}
        {[[44, 62, 28, 3.6], [116, 62, 28, 3.6], [80, 72, 42, 4.6]].map(([cx, cy, rx, ry], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#ck-cone)" />
        ))}

        {/* Wall-mounted weight display */}
        <rect x={37} y={14} width={26} height={17} fill={INK} />
        <rect x={39} y={16} width={22} height={13} fill="#06120a" />
        <text x={50} y={24.2} textAnchor="middle" fontSize={7} fill={color} style={{ fontFamily: "var(--font-pixel)", animation: overweight && !approved ? "ck-blink 0.7s steps(2) infinite" : undefined }}>
          {shown.toFixed(1)}
        </text>
        <text x={50} y={28} textAnchor="middle" fontSize={2.4} fill={color} style={{ fontFamily: "var(--font-pixel)" }}>
          {overweight && !approved ? `OVER +${over.toFixed(1)}` : `LIMIT ${limit} KG`}
        </text>
        {overweight && !approved && (
          <circle cx={50} cy={11} r={2.2} fill="#ff4a4a" stroke={INK} strokeWidth={0.5} style={{ animation: "ck-alarm 0.5s ease-in-out infinite", transformBox: "fill-box", transformOrigin: "center", filter: "drop-shadow(0 0 3px #ff4a4a)" }} />
        )}

        {/* Agent behind the counter */}
        <ellipse cx={AGENT_X} cy={AGENT_Y + 0.8} rx={9} ry={2} fill="rgba(0,0,0,0.3)" />
        <g transform={`translate(${AGENT_X - 8 * AGENT_S} ${AGENT_Y - 16 * AGENT_S}) scale(${AGENT_S})`}>
          <PixelSprite rows={AGENT} scale={1} />
        </g>

        {/* Counter */}
        <polygon points="34,44 126,44 128,46 32,46" fill="#dfdde8" />
        <rect x={32} y={46} width={96} height={18} fill="#6b7d88" stroke={INK} strokeWidth={0.7} />
        <rect x={32} y={46} width={96} height={1.4} fill="#a8b4be" />
        <rect x={36} y={52} width={26} height={7} fill="#137a8a" opacity={0.7} />
        <text x={49} y={57} textAnchor="middle" fontSize={2.8} fill="#fff" style={{ fontFamily: "var(--font-pixel)" }}>SKYWAYS</text>
        <rect x={96} y={52} width={26} height={7} fill="#2c3a44" />
        <rect x={62} y={43.2} width={36} height={1.6} fill="#c3c2ce" stroke={INK} strokeWidth={0.4} />

        {/* Suitcase on the scale */}
        <g key={settleKey} style={{ animation: "ck-drop 0.5s ease-out" }}>
          {overweight && (
            <g>
              {packed.slice(0, 3).map((id, i) => (
                <g key={id} transform={`translate(${66 + i * 10} ${13 + (i % 2) * 2})`}>
                  <g style={{ animation: `ck-pop 0.6s ${i * 0.1}s ease-in-out infinite` }}>
                    <PixelSprite rows={packById[id].art} scale={1} />
                  </g>
                </g>
              ))}
            </g>
          )}
          <rect x={65} y={27} width={30} height={16} fill="#d4572f" stroke={INK} strokeWidth={0.8} />
          <rect x={65} y={27} width={30} height={2} fill="#a8501f" />
          <rect x={65} y={40} width={30} height={3} fill="#8a3a1f" />
          {!overweight && <rect x={75} y={24} width={10} height={3} fill={INK} />}
          <rect x={69} y={31} width={4} height={4} fill="#1fd6e8" />
          <rect x={88} y={34} width={4} height={4} fill="#f0c04a" />
          <rect x={77} y={33} width={5} height={4} fill="#f0c04a" stroke={INK} strokeWidth={0.8} />
          {overweight && (
            <g style={{ animation: "ck-lid 0.4s ease-out forwards", transformOrigin: "65px 27px" }}>
              <rect x={65} y={23} width={30} height={4} fill="#a8501f" stroke={INK} strokeWidth={0.8} />
            </g>
          )}
          <rect x={69} y={43} width={4} height={2} fill={INK} />
          <rect x={88} y={43} width={4} height={2} fill={INK} />
        </g>

        {/* Approved stamp + boarding pass */}
        {approved && (
          <g>
            <g style={{ animation: "ck-stamp 0.5s ease-out forwards", transformBox: "fill-box", transformOrigin: "center" }}>
              <rect x={64} y={14} width={34} height={11} fill="rgba(6,18,10,0.6)" stroke="#5cc060" strokeWidth={1.4} />
              <text x={81} y={21.4} textAnchor="middle" fontSize={4} fill="#5cc060" style={{ fontFamily: "var(--font-pixel)" }}>APPROVED</text>
            </g>
            <g style={{ animation: "ck-slide 0.6s 0.5s ease-out both" }}>
              <rect x={98} y={56} width={20} height={7} fill="#fff" stroke={INK} strokeWidth={0.7} />
              <rect x={98} y={56} width={20} height={2.4} fill="#137a8a" />
              <rect x={100} y={60} width={9} height={0.8} fill={INK} />
              <rect x={100} y={61.6} width={13} height={0.8} fill="#a8a7b5" />
            </g>
          </g>
        )}

        {/* Queue behind a rope */}
        {[104, 122, 140].map((x, i) => {
          const y = 64 + i * 5;
          return (
            <g key={x}>
              <ellipse cx={x} cy={y + 9} rx={2.4} ry={0.9} fill="rgba(0,0,0,0.4)" />
              <rect x={x - 0.7} y={y} width={1.4} height={9} fill="#b0ae9f" stroke={INK} strokeWidth={0.3} />
              <circle cx={x} cy={y - 0.4} r={1.2} fill="#b98a24" stroke={INK} strokeWidth={0.3} />
            </g>
          );
        })}
        <polyline points="104,63.6 122,68.6 140,73.6" fill="none" stroke="#e04070" strokeWidth={0.8} />
        {QUEUE.map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g transform={`scale(${s})`}>
              <ellipse cx={0} cy={0.6} rx={6.5} ry={1.6} fill="rgba(0,0,0,0.4)" />
              <g style={{ animation: `ck-bob ${1.3 + i * 0.25}s ease-in-out infinite` }}>
                <g transform="translate(-8 -16)">
                  <PixelSprite rows={TRAVELERS[i % TRAVELERS.length]} scale={1} />
                </g>
              </g>
            </g>
          </g>
        ))}

        {/* The trolley for what you leave behind */}
        <ellipse cx={22} cy={78} rx={20} ry={2.4} fill="rgba(0,0,0,0.4)" />
        <rect x={5} y={54} width={34} height={5} fill="#b8312d" stroke={INK} strokeWidth={0.6} />
        <text x={22} y={57.6} textAnchor="middle" fontSize={2.5} fill="#fff" style={{ fontFamily: "var(--font-pixel)" }}>LEAVE BEHIND</text>
        <rect x={6} y={60} width={32} height={15} fill={binOver ? "#8a3a3a" : "#5b6874"} stroke={binFlash ? "#fff" : INK} strokeWidth={0.8} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={8 + i * 4.4} y={61} width={0.8} height={13} fill="#3a4550" />)}
        {[0, 1, 2].map((i) => <rect key={i} x={7} y={63 + i * 4.4} width={30} height={0.8} fill="#3a4550" />)}
        <rect x={4} y={50} width={2} height={25} fill="#a8a7b5" stroke={INK} strokeWidth={0.4} />
        <rect x={4} y={50} width={14} height={2} fill="#a8a7b5" stroke={INK} strokeWidth={0.4} />
        <circle cx={10} cy={77} r={2.2} fill={INK} />
        <circle cx={34} cy={77} r={2.2} fill={INK} />
        {binOver && <rect x={3} y={53} width={37} height={24} fill="none" stroke="#ff8a8a" strokeWidth={1} strokeDasharray="2 1" style={{ filter: "drop-shadow(0 0 3px #ff4a4a)" }} />}
        <rect data-drop="leave" x={0} y={48} width={44} height={32} fill="rgba(0,0,0,0.001)" />

        <rect width={VW} height={VH} fill="url(#ck-vig)" style={{ pointerEvents: "none" }} />
      </svg>

      {/* The agent talks above the counter */}
      {agentLine && (
        <div
          key={agentKey}
          className="gm-bubble absolute pointer-events-none"
          style={{
            left: `${((AGENT_X - 2) / VW) * 100}%`, top: `${((AGENT_Y - 16 * AGENT_S - 2) / VH) * 100}%`, maxWidth: 240, zIndex: 5,
            transform: "translate(-50%, -100%)", animation: "ck-bubble 0.3s ease-out forwards",
          }}
        >
          {bubbleBox(agentLine, "agent")}
        </div>
      )}

      {/* An impatient traveler */}
      {queueBubble && (
        <div
          key={queueBubble.key}
          className="gm-bubble absolute pointer-events-none"
          style={{
            left: `${(QUEUE[1][0] / VW) * 100}%`, top: `${((QUEUE[1][1] - 16 * QUEUE[1][2] - 2) / VH) * 100}%`, maxWidth: 200, zIndex: 6,
            transform: "translate(-50%, -100%)", animation: "ck-bubble 0.3s ease-out forwards",
          }}
        >
          {bubbleBox(queueBubble.text, "queue")}
        </div>
      )}
    </div>
  );
}
