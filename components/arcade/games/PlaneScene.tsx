"use client";

const CSS = `
@keyframes pl-cloud { from{transform:translateX(30px)} to{transform:translateX(-70px)} }
@keyframes pl-land { from{transform:translateX(0)} to{transform:translateX(-46px)} }
@keyframes pl-blink { 0%,45%{opacity:1} 50%,95%{opacity:0.15} 100%{opacity:1} }
@keyframes pl-fade { from{opacity:0} to{opacity:1} }
@keyframes pl-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(0.6px)} }
@media (prefers-reduced-motion: reduce) { .pl * { animation-duration: .01s !important; } }
`;
const INK = "#141318";

// Looking out of the plane window as home slides away.
export function PlaneScene() {
  return (
    <div className="pl relative w-full h-full" style={{ animation: "pl-fade 0.8s ease-out" }}>
      <svg viewBox="0 0 96 64" width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="Looking out of the airplane window as the Philippines fades behind" style={{ display: "block" }}>
        <style>{CSS}</style>
        <defs>
          <clipPath id="pl-window"><rect x={26} y={8} width={44} height={38} rx={6} /></clipPath>
        </defs>

        {/* Cabin wall */}
        <rect width={96} height={64} fill="#cfd2da" />
        <rect y={0} width={96} height={4} fill="#a8a7b5" />
        <rect y={52} width={96} height={12} fill="#3f6fb5" />
        <rect y={52} width={96} height={2} fill="#6f9be0" />
        <rect x={20} y={2} width={56} height={46} rx={8} fill="#a8a7b5" stroke={INK} strokeWidth={1} />

        {/* Sky, sun, sea, drifting island and clouds */}
        <g clipPath="url(#pl-window)">
          <rect x={24} y={6} width={48} height={42} fill="#2b2f5a" />
          <rect x={24} y={20} width={48} height={10} fill="#5b3a6b" />
          <rect x={24} y={28} width={48} height={8} fill="#b8523a" />
          <rect x={24} y={34} width={48} height={14} fill="#244877" />
          <circle cx={58} cy={35} r={5} fill="#f0c04a" />
          {[[34, 40], [44, 43], [54, 41], [62, 44]].map(([x, y]) => <rect key={x} x={x} y={y} width={5} height={1} fill="#6f9be0" />)}

          <g style={{ animation: "pl-land 7s linear forwards" }}>
            <rect x={30} y={34} width={12} height={3} fill="#1b3a2a" />
            <rect x={33} y={32} width={7} height={2} fill="#1b3a2a" />
            <rect x={44} y={35} width={6} height={2} fill="#1b3a2a" />
          </g>
          <g style={{ animation: "pl-cloud 9s linear infinite" }}>
            <rect x={60} y={14} width={12} height={3} fill="#e8e2d4" opacity={0.9} />
            <rect x={63} y={12} width={7} height={2} fill="#e8e2d4" opacity={0.9} />
          </g>
          <g style={{ animation: "pl-cloud 13s -5s linear infinite" }}>
            <rect x={60} y={24} width={10} height={2} fill="#e8e2d4" opacity={0.75} />
            <rect x={62} y={22} width={5} height={2} fill="#e8e2d4" opacity={0.75} />
          </g>
          {/* Wing */}
          <g style={{ animation: "pl-bob 2.4s ease-in-out infinite" }}>
            <polygon points="46,48 72,38 72,48" fill="#cfd2da" stroke={INK} strokeWidth={1} />
            <rect x={68} y={38} width={2} height={2} fill="#ff4a4a" style={{ animation: "pl-blink 1.2s steps(1) infinite" }} />
          </g>
        </g>
        <rect x={26} y={8} width={44} height={38} rx={6} fill="none" stroke={INK} strokeWidth={1.5} />

        {/* Caption */}
        <rect x={22} y={55} width={52} height={7} fill={INK} />
        <text x={48} y={60.2} textAnchor="middle" fontSize={3.8} fill="#ffe600" style={{ fontFamily: "var(--font-pixel)" }}>MANILA → TORONTO</text>
      </svg>

      {/* You, by the window */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/sprites/Level1Idle.gif"
        alt=""
        aria-hidden="true"
        style={{ position: "absolute", height: "40%", left: "4%", bottom: "0%", imageRendering: "pixelated", pointerEvents: "none" }}
      />
    </div>
  );
}
