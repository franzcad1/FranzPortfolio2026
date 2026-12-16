"use client";
import { useState } from "react";
import { PixelSprite } from "./PixelSprite";
import { MOM, packById } from "./packArt";

export type CloseStage = "open" | "lid" | "sit";
export interface SceneBubble { text: string; bad: boolean; key: number }

export const VW = 160;
export const VH = 80;

// The suitcase sits on the bed: local coordinates (0..44 x 0..47), placed here.
const CX = 58;
const CY = 17;
const SLOTS: [number, number][] = [
  [3, 9], [10, 9], [17, 9], [24, 9], [5, 14], [12, 14], [19, 14], [26, 14], [3, 19], [10, 19], [17, 19], [24, 19],
];
export const slotCenter = (i: number): [number, number] => {
  const [sx, sy] = SLOTS[i % SLOTS.length];
  return [CX + sx + 8, CY + sy + 8];
};

const MOM_X = 134;
const MOM_Y = 73;
const MOM_S = 1.9;

interface Props {
  packed: string[];
  lastId: string | null;
  lastKey: number;
  hiddenId: string | null;
  weight: number;
  // 0 = fine, 1 = airline overweight, 2 = too full to close
  tier: 0 | 1 | 2;
  closeStage: CloseStage;
  bubble: SceneBubble | null;
  accent: string;
  onZip: () => void;
}

const CSS = `
@keyframes pk-drop { 0%{transform:translateY(-10px);opacity:0} 40%{opacity:1} 70%{transform:translateY(1px)} 100%{transform:translateY(0)} }
@keyframes pk-squash { 0%,100%{transform:scale(1,1)} 35%{transform:scale(1.03,.94)} }
@keyframes pk-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
@keyframes pk-strain { 0%,100%{transform:translateX(0)} 50%{transform:translateX(0.6px)} }
@keyframes pk-sit { 0%,100%{transform:scale(1,1)} 50%{transform:scale(1.02,0.9)} }
@keyframes pk-pop { 0%{transform:scale(0)} 40%{transform:scale(1.2)} 100%{transform:scale(1)} }
@keyframes pk-fan { to{transform:rotate(360deg)} }
@keyframes pk-mote { 0%{transform:translate(0,0);opacity:0} 20%{opacity:0.9} 100%{transform:translate(3px,-9px);opacity:0} }
@keyframes pk-lamp { 0%,100%{opacity:0.75} 50%{opacity:1} }
@keyframes pk-swing { 0%,100%{transform:rotate(-5deg)} 50%{transform:rotate(5deg)} }
@keyframes pk-tagshake { 0%,100%{transform:rotate(-9deg)} 50%{transform:rotate(9deg)} }
@keyframes pk-pulse { 0%,100%{opacity:0.5} 50%{opacity:1} }
@keyframes pk-bubble { 0%{transform:translate(-50%,-100%) scale(0.6);opacity:0} 20%{transform:translate(-50%,-100%) scale(1.05);opacity:1} 100%{transform:translate(-50%,-100%) scale(1);opacity:1} }
@media (prefers-reduced-motion: reduce) { .pk * { animation-duration: .01s !important; transition-duration: .01s !important; } }
`;

const RED = "#d4572f";
const DARK = "#a8501f";
const INK = "#141318";
const box = { transformBox: "fill-box" as const, transformOrigin: "center" };

// Your bedroom on the last night: a room in perspective with the open suitcase on the bed.
export function PackScene({ packed, lastId, lastKey, hiddenId, weight, tier, closeStage, bubble, accent, onZip }: Props) {
  const [zipHover, setZipHover] = useState(false);
  const closed = closeStage !== "open";
  const sitting = closeStage === "sit";
  const caseAnim = sitting ? "pk-sit 0.35s ease-in-out infinite" : tier === 2 && !closed ? "pk-strain 0.12s linear infinite" : undefined;
  const tagColor = tier === 2 ? "#ff4a4a" : tier === 1 ? "#f0c04a" : "#5cc060";
  const readyToZip = packed.length > 0 && !closed;

  return (
    <div className="pk relative w-full h-full">
      <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="Your bedroom with an open suitcase on the bed" style={{ display: "block" }}>
        <style>{CSS}</style>
        <defs>
          <linearGradient id="pk-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd08a" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#ffb060" stopOpacity="0.04" />
          </linearGradient>
          <radialGradient id="pk-lamp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe3a0" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffe3a0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="pk-vig" cx="50%" cy="48%" r="75%">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.6" />
          </radialGradient>
          <linearGradient id="pk-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5a3d2a" />
            <stop offset="100%" stopColor="#7a5638" />
          </linearGradient>
        </defs>

        {/* Room shell in perspective */}
        <polygon points={`0,0 ${VW},0 130,4 30,4`} fill="#241c2e" />
        <polygon points="0,0 30,4 30,48 0,80" fill="#33283f" />
        <polygon points={`${VW},0 130,4 130,48 ${VW},80`} fill="#2e2439" />
        <polygon points="30,4 130,4 130,48 30,48" fill="#3a2f45" />
        {Array.from({ length: 13 }, (_, i) => <rect key={i} x={30 + i * 8} y={4} width={1} height={44} fill="#43374f" />)}
        <polygon points={`0,${VH} ${VW},${VH} 130,48 30,48`} fill="url(#pk-floor)" />
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={(i / 12) * VW} y1={VH} x2={30 + (i / 12) * 100} y2={48} stroke="#4b3322" strokeWidth={0.4} opacity={0.8} />
        ))}
        {[0.12, 0.28, 0.46, 0.66, 0.86].map((t) => {
          const y = 48 + 32 * t;
          const xl = 30 - 30 * t;
          return <line key={t} x1={xl} y1={y} x2={VW - xl} y2={y} stroke="#4b3322" strokeWidth={0.4} opacity={0.8} />;
        })}
        <rect x={30} y={44} width={100} height={4} fill="#4a382c" />

        {/* Rug */}
        <polygon points="28,78 132,78 122,56 38,56" fill="#7a2f45" />
        <polygon points="31,76 129,76 120,58 40,58" fill="#963a55" />
        <polygon points="31,76 129,76 120,58 40,58" fill="none" stroke="#c9922a" strokeWidth={0.5} />

        {/* Window with palm tree at sunset, and its light across the floor */}
        <rect x={36} y={10} width={30} height={26} fill={INK} />
        <rect x={38} y={12} width={26} height={22} fill="#5b3a6b" />
        <rect x={38} y={22} width={26} height={7} fill="#b8523a" />
        <rect x={38} y={29} width={26} height={5} fill="#e0833a" />
        <circle cx={58} cy={30} r={3.2} fill="#f0c04a" />
        <rect x={46} y={22} width={2} height={12} fill="#1b1520" />
        <rect x={41} y={19} width={12} height={2} fill="#1b3a2a" />
        <rect x={43} y={17} width={9} height={2} fill="#1b3a2a" />
        <rect x={40} y={21} width={4} height={2} fill="#1b3a2a" />
        <rect x={50} y={21} width={5} height={2} fill="#1b3a2a" />
        <rect x={50} y={12} width={1} height={22} fill={INK} />
        <polygon points="36,34 66,34 58,76 8,76" fill="url(#pk-beam)" style={{ pointerEvents: "none" }} />
        {[[22, 60, 0], [30, 52, 1.1], [38, 44, 2.2], [26, 68, 0.6], [44, 56, 1.7], [18, 72, 2.8]].map(([x, y, d], i) => (
          <rect key={i} x={x} y={y} width={1} height={1} fill="#fff3c4" style={{ animation: `pk-mote 3.6s ${d}s ease-in-out infinite` }} />
        ))}

        {/* TV console with a game poster above it */}
        <rect x={100} y={10} width={22} height={16} fill={INK} />
        <rect x={102} y={12} width={18} height={12} fill="#1b2a4a" />
        <rect x={106} y={15} width={8} height={2} fill="#5cc060" />
        <rect x={104} y={17} width={12} height={3} fill="#5cc060" />
        <rect x={107} y={17} width={1} height={1} fill={INK} />
        <rect x={112} y={17} width={1} height={1} fill={INK} />
        <rect x={103} y={22} width={14} height={1.4} fill="#e04070" />
        <rect x={98} y={36} width={26} height={9} fill="#5a472f" stroke={INK} strokeWidth={0.6} />
        <rect x={102} y={30} width={18} height={7} fill={INK} />
        <rect x={103} y={31} width={16} height={5} fill="#162a3a" />
        <rect x={104} y={32} width={5} height={1.6} fill="#1fd6e8" opacity={0.8} />

        {/* Ceiling fan */}
        <g transform="translate(80 3.4) scale(1 0.24)">
          <g style={{ animation: "pk-fan 1.3s linear infinite" }}>
            {[0, 90, 180, 270].map((a) => (
              <rect key={a} x={0} y={-1.6} width={22} height={3.2} fill="#c3c2ce" stroke={INK} strokeWidth={0.5} transform={`rotate(${a})`} />
            ))}
          </g>
        </g>
        <rect x={79.4} y={0} width={1.2} height={3.4} fill={INK} />

        {/* Bed: headboard, mattress in perspective, blanket, footboard */}
        <ellipse cx={80} cy={70} rx={46} ry={5} fill="rgba(0,0,0,0.35)" />
        <rect x={60} y={24} width={40} height={20} fill="#5a472f" stroke={INK} strokeWidth={0.7} />
        <rect x={62} y={26} width={36} height={16} fill="#6b5538" />
        <polygon points="62,44 98,44 118,66 42,66" fill="#e8e2d4" stroke={INK} strokeWidth={0.7} />
        <polygon points="56,53 104,53 118,66 42,66" fill="#3f6fb5" />
        <polygon points="50,59 110,59 118,66 42,66" fill="#244877" />
        <polygon points="56,53 104,53 105,54.4 55,54.4" fill="#6f9be0" />
        <rect x={66} y={39} width={13} height={7} fill="#fff" stroke={INK} strokeWidth={0.6} />
        <rect x={82} y={39} width={13} height={7} fill="#fff" stroke={INK} strokeWidth={0.6} />
        <rect x={40} y={66} width={80} height={5} fill="#5a472f" stroke={INK} strokeWidth={0.7} />
        <rect x={40} y={66} width={80} height={1.2} fill="#7a5a3c" />
        <rect x={38} y={58} width={4} height={14} fill="#5a472f" stroke={INK} strokeWidth={0.6} />
        <rect x={118} y={58} width={4} height={14} fill="#5a472f" stroke={INK} strokeWidth={0.6} />

        {/* Bedside lamp */}
        <circle cx={52} cy={34} r={11} fill="url(#pk-lamp)" style={{ animation: "pk-lamp 4s ease-in-out infinite" }} />
        <rect x={49} y={40} width={6} height={6} fill="#5a472f" stroke={INK} strokeWidth={0.5} />
        <rect x={51.4} y={33} width={1.2} height={7} fill="#a8a7b5" />
        <polygon points="48,33 56,33 54.5,28 49.5,28" fill="#f0c04a" stroke={INK} strokeWidth={0.5} />

        {/* Suitcase */}
        <g transform={`translate(${CX} ${CY})`}>
          <ellipse cx={22} cy={46} rx={26} ry={3} fill="rgba(0,0,0,0.3)" />
          <g style={{ animation: caseAnim, ...box }}>
            <g key={`b${lastKey}`} style={{ animation: lastKey ? "pk-squash 0.4s ease-out" : undefined, ...box }}>
              <g style={{ opacity: closed ? 0 : 1, transition: "opacity 0.1s 0.5s" }}>
                <rect x={0} y={0} width={44} height={28} fill={RED} stroke={INK} strokeWidth={1} />
                <rect x={2} y={2} width={40} height={24} fill="#2b2a3a" />
                {Array.from({ length: 10 }, (_, i) => <rect key={i} x={2 + i * 4} y={2} width={1} height={24} fill="#33324a" />)}
                <rect x={0} y={0} width={44} height={2} fill={DARK} />
              </g>

              <g style={{ opacity: closed ? 0 : 1, transition: "opacity 0.1s 0.5s" }}>
                {packed.map((id, i) => {
                  if (id === hiddenId) return null;
                  const [x, y] = SLOTS[i % SLOTS.length];
                  const fresh = id === lastId;
                  return (
                    <g key={`${id}-${fresh ? lastKey : 0}`} transform={`translate(${x} ${y})`}>
                      <g style={{ animation: fresh ? "pk-drop 0.45s ease-out" : undefined }}>
                        <PixelSprite rows={packById[id].art} scale={1} />
                      </g>
                    </g>
                  );
                })}
              </g>

              {!closed && (
                <g>
                  <rect x={0} y={30} width={44} height={14} fill={RED} stroke={INK} strokeWidth={1} />
                  <rect x={0} y={30} width={44} height={2} fill={DARK} />
                  {Array.from({ length: 11 }, (_, i) => <rect key={i} x={2 + i * 4} y={31} width={2} height={1} fill="#c3c2ce" />)}
                  <rect x={0} y={42} width={44} height={2} fill="#8a3a1f" />
                  <rect x={10} y={35} width={5} height={4} fill="#f0c04a" stroke={INK} strokeWidth={1} />
                  <rect x={29} y={35} width={5} height={4} fill="#f0c04a" stroke={INK} strokeWidth={1} />
                  <rect x={4} y={34} width={4} height={6} fill="#1fd6e8" opacity={0.9} />
                  <rect x={36} y={34} width={5} height={5} fill="#f0c04a" opacity={0.9} />
                  {tier >= 1 && (
                    <g>
                      <rect x={-1} y={28} width={46} height={3} fill={RED} stroke={INK} strokeWidth={1} />
                      {[6, 22, 38].map((x) => <rect key={x} x={x} y={32} width={1} height={4} fill="#8a3a1f" />)}
                    </g>
                  )}
                </g>
              )}

              {/* Closed case */}
              <g style={{ transform: closed ? "scaleY(1)" : "scaleY(0.05)", transformOrigin: "22px 44px", transition: "transform 0.5s ease-in" }}>
                <rect x={0} y={14} width={44} height={30} fill={RED} stroke={INK} strokeWidth={1} />
                <rect x={0} y={14} width={44} height={3} fill={DARK} />
                <rect x={0} y={41} width={44} height={3} fill="#8a3a1f" />
                <rect x={0} y={28} width={44} height={1} fill="#c3c2ce" />
                <rect x={15} y={10} width={14} height={4} fill={INK} />
                <rect x={4} y={20} width={5} height={4} fill="#1fd6e8" />
                <rect x={34} y={32} width={5} height={5} fill="#f0c04a" />
                <rect x={18} y={26} width={8} height={5} fill="#f0c04a" stroke={INK} strokeWidth={1} />
              </g>
              <rect x={4} y={44} width={4} height={3} fill={INK} />
              <rect x={36} y={44} width={4} height={3} fill={INK} />
            </g>
          </g>

          {/* Luggage tag with the weight on it */}
          <g transform={`translate(${closed ? 40 : 47} ${closed ? 18 : 30})`}>
            <g style={{ transformOrigin: "0 0", animation: tier === 2 ? "pk-tagshake 0.25s ease-in-out infinite" : "pk-swing 3s ease-in-out infinite" }}>
              <rect x={-0.4} y={-3} width={0.8} height={3.4} fill="#a8a7b5" />
              <rect x={-7} y={0} width={14} height={11} fill="#f4efe0" stroke={INK} strokeWidth={0.7} />
              <circle cx={0} cy={1.7} r={0.9} fill="#a8a7b5" stroke={INK} strokeWidth={0.4} />
              <rect x={-6} y={3.4} width={12} height={5.2} fill="#06120a" />
              <text x={0} y={7.4} textAnchor="middle" fontSize={3.2} fill={tagColor} style={{ fontFamily: "var(--font-pixel)" }}>{weight.toFixed(1)}</text>
              <rect x={-6} y={9.4} width={12} height={1} fill="#c3c2ce" />
              <rect x={-6} y={9.4} width={Math.min(12, (weight / 32) * 12)} height={1} fill={tagColor} />
            </g>
          </g>

          {/* Zipper pull */}
          {!closed && (
            <g
              onPointerEnter={() => setZipHover(true)}
              onPointerLeave={() => setZipHover(false)}
              onClick={onZip}
              style={{ cursor: readyToZip ? "pointer" : "default", filter: zipHover && readyToZip ? `drop-shadow(0 0 2px ${accent}) drop-shadow(0 0 5px ${accent})` : undefined }}
            >
              <rect x={14} y={29} width={16} height={6} fill="rgba(0,0,0,0.001)" />
              <rect x={20.5} y={31} width={3} height={5} fill="#f0c04a" stroke={INK} strokeWidth={0.6} style={{ animation: readyToZip && !zipHover ? "pk-pulse 1.3s ease-in-out infinite" : undefined }} />
              <circle cx={22} cy={37.4} r={1.6} fill="none" stroke="#f0c04a" strokeWidth={0.9} />
              {zipHover && !readyToZip && (
                <g>
                  <rect x={11} y={-2} width={22} height={5.6} fill="#fff" stroke={INK} strokeWidth={0.6} />
                  <polygon points="19,3.6 25,3.6 22,6.6" fill="#fff" stroke={INK} strokeWidth={0.5} />
                  <text x={22} y={2} textAnchor="middle" fontSize={2.5} fill="#141318" style={{ fontFamily: "var(--font-pixel)" }}>PACK FIRST</text>
                </g>
              )}
            </g>
          )}
        </g>

        {/* Mom, standing by the bed */}
        <ellipse cx={MOM_X} cy={MOM_Y + 0.8} rx={9} ry={2.2} fill="rgba(0,0,0,0.4)" />
        <g transform={`translate(${MOM_X - 8 * MOM_S} ${MOM_Y - 16 * MOM_S}) scale(${MOM_S})`}>
          <PixelSprite rows={MOM} scale={1} />
        </g>

        <rect width={VW} height={VH} fill="url(#pk-vig)" style={{ pointerEvents: "none" }} />
      </svg>

      {/* You */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/sprites/Level1Idle.gif"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          height: sitting ? "32%" : "38%",
          left: sitting ? "46.5%" : "8%",
          bottom: sitting ? "58%" : "4%",
          transition: "left 0.5s ease-out, bottom 0.5s ease-out, height 0.5s ease-out",
          imageRendering: "pixelated",
          pointerEvents: "none",
          animation: sitting ? "pk-bounce 0.35s ease-in-out infinite" : undefined,
          zIndex: 2,
        }}
      />

      {/* Mom's speech bubble */}
      {bubble && (
        <div
          key={bubble.key}
          className="gm-bubble absolute pointer-events-none"
          style={{
            left: `${((MOM_X - 8) / VW) * 100}%`, top: `${((MOM_Y - 16 * MOM_S - 2) / VH) * 100}%`, maxWidth: 230, zIndex: 5,
            transform: "translate(-50%, -100%)", animation: "pk-bubble 0.3s ease-out forwards",
          }}
        >
          <div style={{ background: "#fff", color: "#141318", border: `3px solid ${bubble.bad ? "#e04070" : "#141318"}`, borderRadius: 8, padding: "6px 9px", boxShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
            <p style={{ fontFamily: "var(--font-pixel)", fontSize: 7, color: bubble.bad ? "#e04070" : "#3f6fb5", marginBottom: 3 }}>MOM</p>
            <p style={{ fontSize: 13, lineHeight: 1.3 }}>{bubble.text}</p>
          </div>
          <div style={{ width: 12, height: 12, background: "#fff", borderRight: `3px solid ${bubble.bad ? "#e04070" : "#141318"}`, borderBottom: `3px solid ${bubble.bad ? "#e04070" : "#141318"}`, transform: "translateX(-50%) rotate(45deg)", marginLeft: "50%", marginTop: -7 }} />
        </div>
      )}
    </div>
  );
}
