"use client";
import { PixelSprite } from "./PixelSprite";
import { MOM, packById } from "./packArt";

export type CloseStage = "open" | "lid" | "sit";

interface Props {
  packed: string[];
  lastId: string | null;
  lastKey: number;
  // 0 = fine, 1 = airline overweight, 2 = too full to close
  tier: 0 | 1 | 2;
  closeStage: CloseStage;
  momKey: number;
  shakeKey: number;
}

const CSS = `
@keyframes pk-drop { 0%{transform:translateY(-30px);opacity:0} 35%{opacity:1} 70%{transform:translateY(2px)} 100%{transform:translateY(0)} }
@keyframes pk-squash { 0%,100%{transform:scale(1,1)} 35%{transform:scale(1.03,.93)} }
@keyframes pk-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
@keyframes pk-shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-1.5px)} 75%{transform:translateX(1.5px)} }
@keyframes pk-strain { 0%,100%{transform:translateX(0)} 50%{transform:translateX(0.7px)} }
@keyframes pk-sit { 0%,100%{transform:scale(1,1)} 50%{transform:scale(1.02,0.9)} }
@keyframes pk-pop { 0%{transform:scale(0)} 40%{transform:scale(1.2)} 100%{transform:scale(1)} }
@keyframes pk-life { 0%{opacity:0} 10%{opacity:1} 80%{opacity:1} 100%{opacity:0} }
@media (prefers-reduced-motion: reduce) { .pk * { animation-duration: .01s !important; transition-duration: .01s !important; } }
`;

const SLOTS: [number, number][] = [
  [29, 19], [36, 19], [43, 19], [50, 19], [31, 24], [38, 24], [45, 24], [52, 24], [29, 29], [36, 29], [43, 29], [50, 29],
];
const RED = "#d4572f";
const DARK = "#a8501f";
const INK = "#141318";
const box = { transformBox: "fill-box" as const, transformOrigin: "center" };

// Your bedroom, the night before: bed, open suitcase, Mom, and you.
export function PackScene({ packed, lastId, lastKey, tier, closeStage, momKey, shakeKey }: Props) {
  const closed = closeStage !== "open";
  const sitting = closeStage === "sit";
  const bagAnim = sitting
    ? "pk-sit 0.35s ease-in-out infinite"
    : tier === 2 && !closed
      ? "pk-strain 0.12s linear infinite"
      : undefined;

  return (
    <div className="pk relative w-full h-full">
      <svg viewBox="0 0 96 64" width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="Your bedroom with an open suitcase on the bed" style={{ display: "block" }}>
        <style>{CSS}</style>

        {/* Wall + floor */}
        <rect width={96} height={64} fill="#3a2f45" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 8} y={0} width={1} height={38} fill="#43374f" />)}
        <rect x={0} y={34} width={96} height={4} fill="#5a472f" />
        <rect x={0} y={38} width={96} height={26} fill="#6b4a33" />
        {[44, 50, 56].map((y) => <rect key={y} x={0} y={y} width={96} height={1} fill="#5a3d2a" />)}

        {/* Window with palm tree at sunset */}
        <rect x={4} y={3} width={24} height={26} fill={INK} />
        <rect x={6} y={5} width={20} height={22} fill="#5b3a6b" />
        <rect x={6} y={14} width={20} height={7} fill="#b8523a" />
        <rect x={6} y={21} width={20} height={6} fill="#e0833a" />
        <circle cx={22} cy={22} r={3} fill="#f0c04a" />
        <rect x={13} y={14} width={2} height={13} fill="#1b1520" />
        <rect x={8} y={11} width={12} height={2} fill="#1b3a2a" />
        <rect x={10} y={9} width={9} height={2} fill="#1b3a2a" />
        <rect x={7} y={13} width={4} height={2} fill="#1b3a2a" />
        <rect x={17} y={13} width={5} height={2} fill="#1b3a2a" />
        <rect x={15} y={5} width={1} height={22} fill={INK} />

        {/* Posters */}
        <rect x={74} y={5} width={16} height={20} fill={INK} />
        <rect x={76} y={7} width={12} height={16} fill="#1b2a4a" />
        <rect x={79} y={11} width={6} height={2} fill="#5cc060" />
        <rect x={78} y={13} width={8} height={3} fill="#5cc060" />
        <rect x={80} y={13} width={1} height={1} fill={INK} />
        <rect x={83} y={13} width={1} height={1} fill={INK} />
        <rect x={77} y={19} width={10} height={2} fill="#e04070" />

        {/* Bed */}
        <rect x={20} y={28} width={56} height={4} fill="#5a472f" />
        <rect x={20} y={30} width={56} height={26} fill="#5a472f" />
        <rect x={22} y={28} width={52} height={24} fill="#e8e2d4" />
        <rect x={22} y={38} width={52} height={14} fill="#3f6fb5" />
        <rect x={22} y={42} width={52} height={2} fill="#244877" />
        <rect x={22} y={38} width={52} height={1} fill="#6f9be0" />
        <rect x={23} y={25} width={14} height={7} fill="#fff" stroke={INK} strokeWidth={1} />
        <rect x={20} y={55} width={4} height={4} fill={INK} />
        <rect x={72} y={55} width={4} height={4} fill={INK} />

        {/* Suitcase */}
        <ellipse cx={48} cy={55} rx={26} ry={3} fill="rgba(0,0,0,0.3)" />
        <g style={{ animation: bagAnim, ...box }}>
          <g key={`b${lastKey}`} style={{ animation: lastKey ? "pk-squash 0.4s ease-out" : undefined, ...box }}>
            {/* open lid + lining */}
            <g style={{ opacity: closed ? 0 : 1, transition: "opacity 0.1s 0.5s" }}>
              <rect x={26} y={10} width={44} height={28} fill={RED} stroke={INK} strokeWidth={1} />
              <rect x={28} y={12} width={40} height={24} fill="#2b2a3a" />
              {Array.from({ length: 10 }, (_, i) => <rect key={i} x={28 + i * 4} y={12} width={1} height={24} fill="#33324a" />)}
              <rect x={26} y={10} width={44} height={2} fill={DARK} />
            </g>

            {/* packed items */}
            <g style={{ opacity: closed ? 0 : 1, transition: "opacity 0.1s 0.5s" }}>
              {packed.map((id, i) => {
                const [x, y] = SLOTS[i % SLOTS.length];
                const fresh = id === lastId;
                return (
                  <g key={`${id}-${fresh ? lastKey : 0}`} transform={`translate(${x} ${y})`}>
                    <g style={{ animation: fresh ? "pk-drop 0.5s ease-out" : undefined }}>
                      <PixelSprite rows={packById[id].art} scale={1} />
                    </g>
                  </g>
                );
              })}
            </g>

            {/* front of the case */}
            {!closed && (
              <g>
                <rect x={26} y={40} width={44} height={14} fill={RED} stroke={INK} strokeWidth={1} />
                <rect x={26} y={40} width={44} height={2} fill={DARK} />
                {Array.from({ length: 11 }, (_, i) => <rect key={i} x={28 + i * 4} y={41} width={2} height={1} fill="#c3c2ce" />)}
                <rect x={26} y={52} width={44} height={2} fill="#8a3a1f" />
                <rect x={36} y={45} width={5} height={4} fill="#f0c04a" stroke={INK} strokeWidth={1} />
                <rect x={55} y={45} width={5} height={4} fill="#f0c04a" stroke={INK} strokeWidth={1} />
                <rect x={30} y={44} width={4} height={6} fill="#1fd6e8" opacity={0.9} />
                <rect x={62} y={44} width={5} height={5} fill="#f0c04a" opacity={0.9} />
                {tier >= 1 && (
                  <g>
                    <rect x={25} y={38} width={46} height={3} fill={RED} stroke={INK} strokeWidth={1} />
                    {[32, 48, 64].map((x) => <rect key={x} x={x} y={42} width={1} height={4} fill="#8a3a1f" />)}
                  </g>
                )}
              </g>
            )}

            {/* closed case */}
            <g style={{ transform: closed ? "scaleY(1)" : "scaleY(0.05)", transformOrigin: "48px 54px", transition: "transform 0.5s ease-in" }}>
              <rect x={26} y={24} width={44} height={30} fill={RED} stroke={INK} strokeWidth={1} />
              <rect x={26} y={24} width={44} height={3} fill={DARK} />
              <rect x={26} y={51} width={44} height={3} fill="#8a3a1f" />
              <rect x={26} y={38} width={44} height={1} fill="#c3c2ce" />
              <rect x={41} y={20} width={14} height={4} fill={INK} />
              <rect x={30} y={30} width={5} height={4} fill="#1fd6e8" />
              <rect x={60} y={42} width={5} height={5} fill="#f0c04a" />
              <rect x={44} y={36} width={8} height={5} fill="#f0c04a" stroke={INK} strokeWidth={1} />
            </g>
            <rect x={30} y={54} width={4} height={3} fill={INK} />
            <rect x={62} y={54} width={4} height={3} fill={INK} />
          </g>
        </g>

        {/* Mom */}
        <g key={`m${momKey}`} style={{ animation: momKey ? "pk-bounce 0.4s ease-out" : undefined }}>
          <g transform="translate(74 29)"><PixelSprite rows={MOM} scale={1.4} /></g>
        </g>

        {/* Floating call-outs */}
        {shakeKey > 0 && !closed && (
          <g key={`s${shakeKey}`} style={{ animation: "pk-life 1.4s linear forwards" }}>
            <g style={{ animation: "pk-pop 0.3s ease-out", ...box }}>
              <rect x={30} y={2} width={36} height={9} fill="#fff" stroke={INK} strokeWidth={1} />
              <text x={48} y={8.6} textAnchor="middle" fontSize={4.4} fill="#e04070" style={{ fontFamily: "var(--font-pixel)" }}>WON&apos;T CLOSE!</text>
            </g>
          </g>
        )}
        {sitting && (
          <g style={{ animation: "pk-pop 0.3s ease-out", ...box }}>
            <rect x={36} y={4} width={24} height={9} fill="#fff" stroke={INK} strokeWidth={1} />
            <text x={48} y={10.6} textAnchor="middle" fontSize={4.6} fill="#3f6fb5" style={{ fontFamily: "var(--font-pixel)" }}>SQUISH!</text>
          </g>
        )}
      </svg>

      {/* You */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/sprites/Level1Idle.gif"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          height: sitting ? "42%" : "62%",
          left: sitting ? "40%" : "0%",
          bottom: sitting ? "44%" : "1%",
          transition: "left 0.5s ease-out, bottom 0.5s ease-out, height 0.5s ease-out",
          imageRendering: "pixelated",
          pointerEvents: "none",
          animation: sitting ? "pk-bounce 0.35s ease-in-out infinite" : undefined,
        }}
      />
    </div>
  );
}
