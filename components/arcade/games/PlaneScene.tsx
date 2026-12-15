"use client";

const CSS = `
@keyframes pl-far { from{transform:translateX(60px)} to{transform:translateX(-130px)} }
@keyframes pl-near { from{transform:translateX(90px)} to{transform:translateX(-170px)} }
@keyframes pl-land { from{transform:translateX(0)} to{transform:translateX(-58px)} }
@keyframes pl-dusk { from{opacity:0} to{opacity:0.85} }
@keyframes pl-stars { from{opacity:0} to{opacity:1} }
@keyframes pl-blink { 0%,45%{opacity:1} 50%,95%{opacity:0.15} 100%{opacity:1} }
@keyframes pl-fade { from{opacity:0} to{opacity:1} }
@keyframes pl-shake { 0%,100%{transform:translateY(0)} 25%{transform:translateY(0.25px)} 75%{transform:translateY(-0.25px)} }
@keyframes pl-sun { from{transform:translateY(0)} to{transform:translateY(8px)} }
@media (prefers-reduced-motion: reduce) { .pl * { animation-duration: .01s !important; } }
`;
const INK = "#141318";

// Looking out of the plane window as home slides away and the sky goes from sunset to night.
export function PlaneScene() {
  return (
    <div className="pl relative w-full h-full" style={{ animation: "pl-fade 0.8s ease-out" }}>
      <svg viewBox="0 0 160 80" width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="Looking out of the airplane window as the Philippines fades behind and night falls" style={{ display: "block" }}>
        <style>{CSS}</style>
        <defs>
          <clipPath id="pl-window"><rect x={56} y={8} width={48} height={50} rx={8} /></clipPath>
          <linearGradient id="pl-wall" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#bfc3cc" />
            <stop offset="50%" stopColor="#e2e5ec" />
            <stop offset="100%" stopColor="#bfc3cc" />
          </linearGradient>
          <radialGradient id="pl-vig" cx="50%" cy="46%" r="75%">
            <stop offset="50%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.65" />
          </radialGradient>
        </defs>

        {/* Cabin */}
        <rect width={160} height={80} fill="url(#pl-wall)" />
        <rect y={0} width={160} height={5} fill="#a8a7b5" />
        <rect y={0} width={160} height={2} fill="#dfdde8" />
        <rect x={0} y={62} width={160} height={18} fill="#244877" />
        <rect y={62} width={160} height={2} fill="#3f6fb5" />
        <rect x={50} y={4} width={60} height={58} rx={11} fill="#a8a7b5" stroke={INK} strokeWidth={1} />
        <rect x={53} y={6} width={54} height={54} rx={9} fill="#8e92a0" />

        {/* The view */}
        <g clipPath="url(#pl-window)">
          <rect x={54} y={6} width={52} height={54} fill="#2b2f5a" />
          <rect x={54} y={24} width={52} height={14} fill="#5b3a6b" />
          <rect x={54} y={34} width={52} height={10} fill="#b8523a" />
          <rect x={54} y={42} width={52} height={20} fill="#244877" />
          <g style={{ animation: "pl-sun 9s ease-in forwards" }}>
            <circle cx={92} cy={42} r={6} fill="#f0c04a" />
          </g>
          {[[34, 50], [46, 54], [60, 52], [74, 56], [86, 50]].map(([x, y]) => <rect key={x} x={58 + x * 0.4} y={y} width={6} height={1} fill="#6f9be0" />)}

          {/* Night comes in */}
          <rect x={54} y={6} width={52} height={56} fill="#070a1c" style={{ animation: "pl-dusk 9s linear forwards", opacity: 0 }} />
          <g style={{ animation: "pl-stars 9s linear forwards", opacity: 0 }}>
            {[[60, 12], [70, 18], [82, 10], [94, 16], [100, 24], [64, 26], [88, 28], [76, 22]].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width={1} height={1} fill="#fff" />
            ))}
          </g>

          {/* The Philippines slides away */}
          <g style={{ animation: "pl-land 9s linear forwards" }}>
            <rect x={64} y={43} width={16} height={4} fill="#1b3a2a" />
            <rect x={68} y={40} width={9} height={3} fill="#1b3a2a" />
            <rect x={84} y={44} width={8} height={3} fill="#1b3a2a" />
            <rect x={70} y={44} width={1} height={1} fill="#f0c04a" />
            <rect x={76} y={45} width={1} height={1} fill="#f0c04a" />
          </g>

          {/* Two layers of cloud at different speeds */}
          <g style={{ animation: "pl-far 13s linear infinite" }}>
            <rect x={80} y={20} width={16} height={3} fill="#e8e2d4" opacity={0.55} />
            <rect x={84} y={18} width={9} height={2} fill="#e8e2d4" opacity={0.55} />
          </g>
          <g style={{ animation: "pl-near 8s -3s linear infinite" }}>
            <rect x={78} y={32} width={22} height={4} fill="#f4efe4" opacity={0.8} />
            <rect x={83} y={29} width={12} height={3} fill="#f4efe4" opacity={0.8} />
          </g>

          {/* Wing */}
          <polygon points="62,60 104,44 104,60" fill="#cfd2da" stroke={INK} strokeWidth={0.8} />
          <rect x={98} y={44} width={3} height={3} fill="#ff4a4a" style={{ animation: "pl-blink 1.2s steps(1) infinite", filter: "drop-shadow(0 0 3px #ff4a4a)" }} />
          <polygon points="54,6 106,6 106,14 54,28" fill="rgba(255,255,255,0.08)" />
        </g>
        <rect x={56} y={8} width={48} height={50} rx={8} fill="none" stroke={INK} strokeWidth={1.6} />
        <rect x={60} y={58} width={40} height={2.4} fill="#6b6a7c" />

        {/* Overhead light and the seat in front */}
        <rect x={20} y={7} width={14} height={2} fill="#fff6c8" opacity={0.9} />
        <rect x={126} y={7} width={14} height={2} fill="#fff6c8" opacity={0.9} />
        <rect x={110} y={44} width={34} height={36} rx={9} fill="#1d3558" stroke={INK} strokeWidth={0.8} />
        <rect x={114} y={48} width={26} height={8} rx={4} fill="#2a4a7a" />
        <circle cx={127} cy={42} r={8} fill="#1b1520" stroke={INK} strokeWidth={0.6} />
        <rect x={119} y={36} width={16} height={5} rx={2} fill="#2b2230" />

        {/* Caption */}
        <rect x={52} y={66} width={56} height={9} fill={INK} />
        <text x={80} y={72.2} textAnchor="middle" fontSize={4} fill="#ffe600" style={{ fontFamily: "var(--font-pixel)" }}>MANILA → TORONTO</text>

        <rect width={160} height={80} fill="url(#pl-vig)" style={{ pointerEvents: "none" }} />
      </svg>

      {/* You, by the window */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/sprites/Level1Idle.gif"
        alt=""
        aria-hidden="true"
        style={{ position: "absolute", height: "46%", left: "20%", bottom: "-2%", imageRendering: "pixelated", pointerEvents: "none", animation: "pl-shake 0.3s linear infinite" }}
      />
    </div>
  );
}
