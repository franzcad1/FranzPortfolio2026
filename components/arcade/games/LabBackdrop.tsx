const W = 160;
const H = 90;

function R({ x, y, w, h, fill, opacity, style, stroke, strokeWidth }: { x: number; y: number; w: number; h: number; fill: string; opacity?: number; style?: React.CSSProperties; stroke?: string; strokeWidth?: number }) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} style={style} stroke={stroke} strokeWidth={strokeWidth} />;
}

const CSS = `
@keyframes lb-snow { 0%{transform:translateY(-4px);opacity:0} 15%{opacity:1} 100%{transform:translateY(34px);opacity:0.2} }
@keyframes lb-flicker { 0%,100%{opacity:1} 46%{opacity:1} 48%{opacity:0.35} 52%{opacity:1} 70%{opacity:0.7} 72%{opacity:1} }
@keyframes lb-glow { 0%,100%{opacity:0.7} 50%{opacity:1} }
@keyframes lb-zzz { 0%,100%{opacity:0;transform:translateY(0)} 50%{opacity:1;transform:translateY(-3px)} }
@media (prefers-reduced-motion: reduce) { .lb * { animation: none !important; } }
`;

const MONITORS: [number, number, string][] = [[6, 44, "#5cc060"], [28, 44, "#1fd6e8"], [50, 44, "#a57ae0"], [108, 44, "#f0c04a"], [130, 44, "#1fd6e8"]];

// A university computer lab late at night: whiteboard of half-finished game ideas, snow outside, other people's workstations.
export function LabBackdrop() {
  return (
    <svg
      className="lb"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <style>{CSS}</style>
      <defs>
        <clipPath id="lb-win"><rect x={108} y={9} width={42} height={28} /></clipPath>
      </defs>

      {/* Wall, ceiling, floor */}
      <R x={0} y={0} w={W} h={H} fill="#262d3a" />
      {Array.from({ length: 20 }, (_, i) => <R key={i} x={i * 8} y={0} w={1} h={62} fill="#2d3544" />)}
      <R x={0} y={0} w={W} h={5} fill="#171c26" />
      {[18, 62, 106].map((x, i) => (
        <g key={x} style={{ animation: i === 1 ? "lb-flicker 6s linear infinite" : undefined }}>
          <R x={x} y={1} w={36} h={2.4} fill="#eef6ff" />
          <R x={x - 4} y={3.4} w={44} h={6} fill="#eef6ff" opacity={0.06} />
        </g>
      ))}
      <R x={0} y={62} w={W} h={28} fill="#1d2130" />
      <R x={0} y={62} w={W} h={1.4} fill="#3a4152" />

      {/* Whiteboard with a half-finished game design */}
      <R x={8} y={10} w={56} h={34} fill="#141318" />
      <R x={10} y={12} w={52} h={30} fill="#eef0f4" />
      <R x={10} y={40} w={52} h={2} fill="#c3c8d0" />
      <R x={14} y={16} w={12} h={7} fill="none" />
      <rect x={14} y={16} width={12} height={7} fill="none" stroke="#3f6fb5" strokeWidth={0.7} />
      <rect x={32} y={16} width={12} height={7} fill="none" stroke="#3f6fb5" strokeWidth={0.7} />
      <rect x={14} y={29} width={12} height={7} fill="none" stroke="#e04070" strokeWidth={0.7} />
      <polyline points="26,19.5 32,19.5" fill="none" stroke="#3f6fb5" strokeWidth={0.7} />
      <polyline points="38,23 38,29 26,32.5" fill="none" stroke="#e04070" strokeWidth={0.7} />
      <text x={15} y={21.4} fontSize={2.8} fill="#141318" style={{ fontFamily: "var(--font-pixel)" }}>MOVE</text>
      <text x={33} y={21.4} fontSize={2.8} fill="#141318" style={{ fontFamily: "var(--font-pixel)" }}>JUMP</text>
      <text x={15} y={34.4} fontSize={2.8} fill="#e04070" style={{ fontFamily: "var(--font-pixel)" }}>BUG??</text>
      <text x={48} y={26} fontSize={2.6} fill="#5a6270" style={{ fontFamily: "var(--font-pixel)" }}>v=-20</text>
      <text x={46} y={37} fontSize={2.6} fill="#2d7a3a" style={{ fontFamily: "var(--font-pixel)" }}>TODO</text>

      {/* Game poster */}
      <R x={72} y={12} w={22} h={28} fill="#141318" />
      <R x={74} y={14} w={18} h={24} fill="#1b2a4a" />
      <R x={79} y={24} w={8} h={8} fill="#e04070" />
      <R x={80} y={20} w={6} h={4} fill="#f0c04a" />
      <R x={82} y={21} w={1} h={1} fill="#141318" />
      <R x={76} y={34} w={14} h={1.6} fill="#5cc060" />

      {/* Window: Toronto in snow */}
      <R x={106} y={7} w={46} h={32} fill="#141318" />
      <R x={108} y={9} w={42} h={28} fill="#0f1830" />
      <g clipPath="url(#lb-win)">
        {[[110, 24, 6, 13], [118, 20, 5, 17], [124, 26, 7, 11], [132, 18, 6, 19], [140, 24, 8, 13]].map(([x, y, w, h], i) => (
          <g key={i}>
            <R x={x} y={y} w={w} h={h} fill="#0a1022" />
            {[0, 1, 2].map((j) => <R key={j} x={x + 1 + (j % 2) * 2.4} y={y + 2 + j * 4} w={1} h={1} fill="#f0c04a" opacity={0.85} />)}
          </g>
        ))}
        <R x={108} y={34} w={42} h={3} fill="#dfe6f2" opacity={0.85} />
        {Array.from({ length: 16 }, (_, i) => (
          <R key={i} x={109 + ((i * 7) % 40)} y={9 + ((i * 5) % 14)} w={1} h={1} fill="#fff" style={{ animation: `lb-snow ${3 + (i % 4) * 0.7}s ${(i % 7) * 0.4}s linear infinite` }} />
        ))}
      </g>
      <R x={128} y={9} w={1.4} h={28} fill="#141318" />
      <R x={104} y={38} w={50} h={2.4} fill="#4a382c" />

      {/* Rows of workstations running along the back */}
      <R x={0} y={56} w={W} h={6} fill="#2a3040" />
      {MONITORS.map(([x, y, c], i) => (
        <g key={x}>
          <R x={x} y={y} w={18} h={11} fill="#141318" />
          <R x={x + 1} y={y + 1} w={16} h={9} fill="#0b1220" />
          <R x={x + 2} y={y + 2} w={8 + (i % 3) * 2} h={1} fill={c} opacity={0.9} />
          <R x={x + 2} y={y + 4} w={11} h={1} fill={c} opacity={0.6} />
          <R x={x + 4} y={y + 6} w={7} h={1} fill={c} opacity={0.7} />
          <R x={x + 6} y={y + 11} w={6} h={2} fill="#3a4152" />
          <R x={x - 2} y={y - 2} w={22} h={15} fill={c} opacity={0.05} style={{ animation: "lb-glow 3s ease-in-out infinite" }} />
        </g>
      ))}
      <R x={74} y={56} w={30} h={3} fill="#2a3040" />

      {/* Left desk: pizza, energy drinks, a very full desk */}
      <R x={0} y={66} w={34} h={24} fill="#2a3040" />
      <R x={0} y={66} w={34} h={2} fill="#4a5266" />
      <R x={3} y={69} w={14} h={3} fill="#b8523a" stroke="#141318" strokeWidth={0.5} />
      <R x={3} y={69} w={14} h={1} fill="#d4725a" />
      <R x={4} y={71} w={12} h={1} fill="#8a3a1f" />
      {[20, 25, 29].map((x, i) => (
        <g key={x}>
          <R x={x} y={64 - (i % 2) * 1} w={3.4} h={6 + (i % 2)} fill={["#5cc060", "#1fd6e8", "#e04070"][i]} stroke="#141318" strokeWidth={0.5} />
          <R x={x + 0.5} y={65 - (i % 2)} w={0.8} h={4} fill="#fff" opacity={0.5} />
        </g>
      ))}

      {/* Right desk: someone asleep on the keyboard */}
      <R x={124} y={66} w={36} h={24} fill="#2a3040" />
      <R x={124} y={66} w={36} h={2} fill="#4a5266" />
      <R x={128} y={69} w={18} h={9} fill="#141318" />
      <R x={129} y={70} w={16} h={7} fill="#0b1220" />
      <R x={130} y={72} w={10} h={1} fill="#a57ae0" opacity={0.9} />
      <R x={130} y={74} w={13} h={1} fill="#a57ae0" opacity={0.6} />
      <R x={146} y={72} w={11} h={8} fill="#3f6fb5" stroke="#141318" strokeWidth={0.5} />
      <R x={148} y={69} w={7} h={5} fill="#f0b88a" stroke="#141318" strokeWidth={0.5} />
      <R x={147} y={68} w={9} h={2.4} fill="#5a472f" />
      <text x={146} y={66} fontSize={3} fill="#fff" style={{ fontFamily: "var(--font-pixel)", animation: "lb-zzz 2.4s ease-in-out infinite" }}>z</text>
      <text x={150} y={63} fontSize={3.6} fill="#fff" style={{ fontFamily: "var(--font-pixel)", animation: "lb-zzz 2.4s 0.8s ease-in-out infinite" }}>Z</text>

      {/* Keep the middle readable */}
      <R x={0} y={0} w={W} h={H} fill="#05050c" opacity={0.42} />
      <R x={0} y={0} w={W} h={H} fill="url(#lb-vig)" />
      <defs>
        <radialGradient id="lb-vig" cx="50%" cy="50%" r="75%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
      </defs>
    </svg>
  );
}
