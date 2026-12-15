const W = 160;
const H = 90;
const FLOOR_Y = 58;

function Rect({ x, y, w, h, fill, opacity }: { x: number; y: number; w: number; h: number; fill: string; opacity?: number }) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />;
}

// A small pixel-art bedroom at dusk, drawn from rects so it stays crisp at any size.
export function RoomBackdrop() {
  const stripes = Array.from({ length: W / 8 }, (_, i) => i * 8);
  const planks = [66, 74, 82];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      {/* Wall + wallpaper stripes */}
      <Rect x={0} y={0} w={W} h={FLOOR_Y} fill="#2a2236" />
      {stripes.map((x) => <Rect key={x} x={x} y={0} w={1} h={FLOOR_Y} fill="#33293f" />)}
      <Rect x={0} y={50} w={W} h={8} fill="#3a2c2c" />
      <Rect x={0} y={50} w={W} h={1} fill="#5a472f" />

      {/* Floor */}
      <Rect x={0} y={FLOOR_Y} w={W} h={H - FLOOR_Y} fill="#6b4a33" />
      <Rect x={0} y={FLOOR_Y} w={W} h={1} fill="#141318" />
      {planks.map((y, i) => (
        <g key={y}>
          <Rect x={0} y={y} w={W} h={1} fill="#5a3d2a" />
          {[0, 1, 2, 3, 4].map((j) => (
            <Rect key={j} x={(j * 34 + i * 17) % W} y={y - 8} w={1} h={8} fill="#5a3d2a" />
          ))}
        </g>
      ))}

      {/* Window with dusk sky */}
      <Rect x={104} y={8} w={38} h={38} fill="#141318" />
      <Rect x={106} y={10} w={34} h={14} fill="#2b2f5a" />
      <Rect x={106} y={24} w={34} h={8} fill="#5b3a6b" />
      <Rect x={106} y={32} w={34} h={6} fill="#b8523a" />
      <Rect x={106} y={38} w={34} h={6} fill="#e0833a" />
      <Rect x={106} y={40} w={34} h={4} fill="#141318" opacity={0.55} />
      <Rect x={122} y={10} w={2} h={34} fill="#141318" />
      <Rect x={106} y={26} w={34} h={2} fill="#141318" />
      <Rect x={102} y={46} w={42} h={3} fill="#5a472f" />
      <Rect x={110} y={14} w={1} h={1} fill="#dfdde8" />
      <Rect x={130} y={18} w={1} h={1} fill="#dfdde8" />
      <Rect x={116} y={20} w={1} h={1} fill="#c3c2ce" />

      {/* Game poster */}
      <Rect x={14} y={12} w={24} h={30} fill="#141318" />
      <Rect x={16} y={14} w={20} h={26} fill="#1b2a4a" />
      <Rect x={22} y={20} w={8} h={2} fill="#5cc060" />
      <Rect x={20} y={22} w={12} h={4} fill="#5cc060" />
      <Rect x={20} y={26} w={2} h={2} fill="#5cc060" />
      <Rect x={30} y={26} w={2} h={2} fill="#5cc060" />
      <Rect x={24} y={22} w={2} h={2} fill="#141318" />
      <Rect x={28} y={22} w={2} h={2} fill="#141318" />
      <Rect x={18} y={34} w={16} h={2} fill="#e04070" />

      {/* Rug */}
      <Rect x={26} y={64} w={108} h={24} fill="#141318" />
      <Rect x={28} y={66} w={104} h={20} fill="#7a2f45" />
      <Rect x={30} y={68} w={100} h={16} fill="#963a55" />
      <Rect x={28} y={66} w={104} h={1} fill="#c9922a" />
      <Rect x={28} y={85} w={104} h={1} fill="#c9922a" />

      {/* Keep UI readable */}
      <Rect x={0} y={0} w={W} h={H} fill="#05050c" opacity={0.45} />
    </svg>
  );
}
