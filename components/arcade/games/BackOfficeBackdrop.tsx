const W = 160;
const H = 90;

function R({ x, y, w, h, fill, opacity, style }: { x: number; y: number; w: number; h: number; fill: string; opacity?: number; style?: React.CSSProperties }) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} style={style} />;
}

const SKYLINE: [number, number, number][] = [
  [0, 10, 12], [11, 7, 18], [18, 12, 10], [30, 9, 15], [39, 6, 22], [45, 11, 13], [56, 8, 17], [64, 10, 11],
];

const CSS = `
@keyframes bo-twinkle { 0%,100%{opacity:1} 50%{opacity:0.35} }
@media (prefers-reduced-motion: reduce) { .bo * { animation: none !important; } }
`;

// A clinic back office at night: city window, shelves with a tooth model, string lights, a wood desk.
export function BackOfficeBackdrop() {
  const stripes = Array.from({ length: 20 }, (_, i) => i * 8);
  const lights = Array.from({ length: 16 }, (_, i) => 6 + i * 9.6);
  const colors = ["#e04070", "#f0c04a", "#1fd6e8", "#5cc060", "#a57ae0"];
  return (
    <svg
      className="bo"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <style>{CSS}</style>

      {/* Wall */}
      <R x={0} y={0} w={W} h={H} fill="#222a3a" />
      {stripes.map((x) => <R key={x} x={x} y={0} w={1} h={72} fill="#2a3346" />)}
      <R x={0} y={56} w={W} h={4} fill="#3a2c2c" />
      <R x={0} y={56} w={W} h={1} fill="#5a472f" />

      {/* String lights */}
      <R x={0} y={4} w={W} h={1} fill="#141318" />
      {lights.map((x, i) => (
        <g key={x}>
          <R x={x} y={5} w={1} h={2} fill="#141318" />
          <R x={x - 1} y={7} w={3} h={3} fill={colors[i % colors.length]} style={{ animation: `bo-twinkle ${1.6 + (i % 3) * 0.5}s ${i * 0.2}s infinite` }} />
        </g>
      ))}

      {/* Night window with skyline */}
      <R x={6} y={16} w={38} h={36} fill="#141318" />
      <R x={8} y={18} w={34} h={32} fill="#141a3a" />
      <R x={8} y={34} w={34} h={8} fill="#2b2f5a" />
      <circle cx={35} cy={24} r={3} fill="#e8e2d4" />
      {SKYLINE.map(([x, w, h], i) => (
        <g key={i}>
          <R x={8 + x * 0.5} y={50 - h} w={w * 0.5 + 2} h={h} fill="#0b0f22" />
          {Array.from({ length: Math.floor(h / 5) }, (_, j) => (
            <R key={j} x={9 + x * 0.5 + (j % 2) * 2} y={52 - h + j * 4} w={1} h={1} fill="#f0c04a" opacity={(i + j) % 3 ? 0.9 : 0.3} />
          ))}
        </g>
      ))}
      <R x={24} y={18} w={1} h={32} fill="#141318" />
      <R x={8} y={34} w={34} h={1} fill="#141318" />
      <R x={4} y={52} w={42} h={3} fill="#5a472f" />

      {/* Shelves */}
      <R x={104} y={24} w={44} h={2} fill="#5a472f" />
      <R x={104} y={42} w={44} h={2} fill="#5a472f" />
      <R x={106} y={26} w={2} h={3} fill="#3f6fb5" />
      {[108, 111, 114].map((x, i) => <R key={x} x={x} y={14 + i} w={3} h={10 - i} fill={["#e04070", "#1fd6e8", "#f0c04a"][i]} />)}
      <R x={120} y={15} w={9} h={9} fill="#dfdde8" />
      <R x={122} y={13} w={2} h={2} fill="#dfdde8" />
      <R x={126} y={13} w={2} h={2} fill="#dfdde8" />
      <R x={121} y={19} w={7} h={1} fill="#c3c2ce" />
      <R x={134} y={18} w={8} h={6} fill="#e0833a" />
      <R x={136} y={12} w={4} h={6} fill="#5cc060" />
      <R x={133} y={14} w={3} h={4} fill="#2d7a3a" />
      <R x={140} y={15} w={4} h={3} fill="#2d7a3a" />
      <R x={108} y={34} w={20} h={8} fill="#141318" />
      <R x={109} y={35} w={18} h={6} fill="#1b2a4a" />
      <R x={111} y={38} w={3} h={3} fill="#5cc060" />
      <R x={116} y={36} w={3} h={5} fill="#1fd6e8" />
      <R x={121} y={37} w={3} h={4} fill="#f0c04a" />
      <R x={132} y={32} w={10} h={10} fill="#e8e2d4" />
      <R x={133} y={33} w={8} h={5} fill="#244877" />
      <R x={134} y={38} w={6} h={1} fill="#a8a7b5" />

      {/* Poster */}
      <R x={54} y={14} w={20} h={26} fill="#141318" />
      <R x={56} y={16} w={16} h={22} fill="#e8e2d4" />
      <R x={58} y={19} w={12} h={1} fill="#141318" />
      <R x={58} y={22} w={9} h={1} fill="#a8a7b5" />
      <R x={59} y={27} w={3} h={8} fill="#5cc060" />
      <R x={63} y={24} w={3} h={11} fill="#1fd6e8" />
      <R x={67} y={30} w={3} h={5} fill="#e04070" />

      {/* Desk edge + floor */}
      <R x={0} y={72} w={W} h={18} fill="#5a3d2a" />
      <R x={0} y={72} w={W} h={2} fill="#7a5638" />

      {/* Keep UI readable */}
      <R x={0} y={0} w={W} h={H} fill="#05050c" opacity={0.4} />
    </svg>
  );
}
