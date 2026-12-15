const W = 160;
const H = 90;

function R({ x, y, w, h, fill, opacity }: { x: number; y: number; w: number; h: number; fill: string; opacity?: number }) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />;
}

// A small pixel-art dental operatory: cabinets, window blinds, overhead lamp, patient chair.
export function OperatoryBackdrop() {
  const tiles = Array.from({ length: 10 }, (_, i) => i * 16);
  const blinds = Array.from({ length: 8 }, (_, i) => 10 + i * 4);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      {/* Wall */}
      <R x={0} y={0} w={W} h={56} fill="#2f4552" />
      <R x={0} y={34} w={W} h={1} fill="#3d5766" />
      <R x={0} y={52} w={W} h={4} fill="#a8a7b5" />
      <R x={0} y={56} w={W} h={1} fill="#141318" />

      {/* Floor */}
      <R x={0} y={57} w={W} h={33} fill="#41505a" />
      {tiles.map((x, i) => <R key={x} x={x} y={57 + (i % 2) * 0} w={8} h={33} fill="#46565f" />)}
      {[66, 76, 86].map((y) => <R key={y} x={0} y={y} w={W} h={1} fill="#38464f" />)}

      {/* Window with blinds */}
      <R x={106} y={8} w={36} h={34} fill="#141318" />
      <R x={108} y={10} w={32} h={30} fill="#2b2f5a" />
      <R x={108} y={28} w={32} h={12} fill="#b8523a" opacity={0.7} />
      {blinds.map((y) => <R key={y} x={108} y={y} w={32} h={2} fill="#c3c2ce" opacity={0.8} />)}

      {/* Wall cabinets */}
      <R x={8} y={10} w={44} h={20} fill="#141318" />
      <R x={10} y={12} w={20} h={16} fill="#5a6a74" />
      <R x={32} y={12} w={18} h={16} fill="#5a6a74" />
      <R x={28} y={19} w={1} h={3} fill="#c3c2ce" />
      <R x={33} y={19} w={1} h={3} fill="#c3c2ce" />

      {/* Base cabinet with drawers */}
      <R x={8} y={42} w={48} h={16} fill="#141318" />
      <R x={10} y={44} w={44} h={13} fill="#6b7d88" />
      <R x={10} y={44} w={44} h={2} fill="#a8a7b5" />
      {[10, 25, 40].map((x) => (
        <g key={x}>
          <R x={x + 1} y={48} w={13} h={8} fill="#5a6a74" />
          <R x={x + 6} y={51} w={3} h={1} fill="#c3c2ce" />
        </g>
      ))}

      {/* Overhead lamp */}
      <R x={92} y={0} w={2} h={14} fill="#a8a7b5" />
      <R x={80} y={14} w={26} h={6} fill="#141318" />
      <R x={81} y={15} w={24} h={4} fill="#c3c2ce" />
      <R x={84} y={19} w={18} h={2} fill="#f0c04a" />
      <R x={82} y={21} w={22} h={10} fill="#f0c04a" opacity={0.12} />

      {/* Patient chair */}
      <R x={72} y={60} w={30} h={3} fill="#141318" />
      <R x={86} y={55} w={3} h={8} fill="#6b6a7c" />
      <R x={66} y={46} w={40} h={10} fill="#141318" />
      <R x={68} y={48} w={36} h={6} fill="#3f6fb5" />
      <R x={68} y={48} w={36} h={1} fill="#6f9be0" />
      <R x={102} y={34} w={8} h={20} fill="#141318" />
      <R x={103} y={36} w={6} h={16} fill="#3f6fb5" />
      <R x={104} y={28} w={6} h={7} fill="#244877" />

      {/* Keep UI readable */}
      <R x={0} y={0} w={W} h={H} fill="#05050c" opacity={0.5} />
    </svg>
  );
}
