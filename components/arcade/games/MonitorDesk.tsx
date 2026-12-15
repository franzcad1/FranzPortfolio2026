"use client";
import { useEffect, useRef, useState } from "react";

// Screen contents are laid out at this logical size, then scaled to fit the drawing.
export const SCREEN_W = 420;
export const SCREEN_H = 232;

interface Props {
  // Content shown on the monitor screen.
  children: React.ReactNode;
  accent: string;
  busy?: boolean;
}

const W = 96;
const H = 72;
const INK = "#141318";
// Where the screen sits inside the drawing, in viewBox units (matches SCREEN_W:SCREEN_H).
const SX = 10;
const SY = 7;
const SW = 76;
const SH = 42;

const CSS = `
@keyframes md-led { 0%,100%{opacity:1} 50%{opacity:0.35} }
@keyframes md-steam { 0%{transform:translateY(0);opacity:0.8} 100%{transform:translateY(-5px);opacity:0} }
@keyframes md-flicker { 0%,100%{opacity:1} 50%{opacity:0.97} 52%{opacity:0.92} 54%{opacity:0.98} }
@media (prefers-reduced-motion: reduce) { .md * { animation-duration: .01s !important; } }
`;

// A beige 8-bit desktop computer on a desk. The screen is a real DOM area so the UI inside can use normal text and buttons.
export function MonitorDesk({ children, accent, busy }: Props) {
  const screenRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / SCREEN_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="md relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true" style={{ position: "absolute", inset: 0, display: "block", overflow: "visible" }}>
        <style>{CSS}</style>

        {/* Desk */}
        <rect x={-20} y={60} width={W + 40} height={30} fill="#6b4a33" />
        <rect x={-20} y={60} width={W + 40} height={2} fill="#8a6644" />
        {[66, 71].map((y) => <rect key={y} x={-20} y={y} width={W + 40} height={1} fill="#5a3d2a" />)}

        {/* Stand */}
        <ellipse cx={48} cy={61.5} rx={20} ry={2.4} fill="rgba(0,0,0,0.35)" />
        <rect x={40} y={56} width={16} height={5} fill="#cfd2da" stroke={INK} strokeWidth={0.8} />
        <rect x={34} y={59} width={28} height={2.5} fill="#a8a7b5" stroke={INK} strokeWidth={0.8} />

        {/* Monitor case */}
        <polygon points="5,1 91,1 94,4 94,54 91,57 5,57 2,54 2,4" fill="#d8d6cc" stroke={INK} strokeWidth={1.2} />
        <rect x={4} y={2} width={88} height={1.6} fill="#f2f0e6" />
        <rect x={91} y={4} width={2.4} height={50} fill="#b0ae9f" />
        <rect x={4} y={54} width={88} height={2.4} fill="#b0ae9f" />
        {/* Screen recess */}
        <polygon points="8,5 88,5 89,6 89,50 88,51 8,51 7,50 7,6" fill="#5e5c6e" stroke={INK} strokeWidth={1} />
        <rect x={SX - 1} y={SY - 1} width={SW + 2} height={SH + 2} fill={INK} />

        {/* Lower bezel: brand plate, floppy slot, vents, buttons, power light */}
        <rect x={10} y={52} width={19} height={4} fill="#5e5c6e" />
        <text x={19.5} y={55} textAnchor="middle" fontSize={2.3} fill="#e6e4da" style={{ fontFamily: "var(--font-pixel)" }}>DENTAL-8</text>
        <rect x={38} y={52.6} width={24} height={2.4} fill={INK} />
        <rect x={39} y={53.2} width={22} height={0.8} fill="#3a394a" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={67 + i * 2} y={52.4} width={1} height={3} fill="#a09e90" />)}
        <rect x={77} y={52.6} width={3} height={2.4} fill="#a09e90" stroke={INK} strokeWidth={0.5} />
        <circle cx={86} cy={53.8} r={1.1} fill={accent} stroke={INK} strokeWidth={0.4} style={{ animation: busy ? "md-led 0.4s steps(2) infinite" : "md-led 2.4s ease-in-out infinite" }} />

        {/* Keyboard + mouse */}
        <rect x={14} y={63} width={52} height={8} fill="#d8d6cc" stroke={INK} strokeWidth={0.8} />
        {[0, 1, 2].map((r) =>
          Array.from({ length: 13 }, (_, c) => (
            <rect key={`${r}-${c}`} x={15.6 + c * 3.8} y={64.2 + r * 2.1} width={3} height={1.4} fill={r === 2 && c > 2 && c < 9 ? "#b0ae9f" : "#6b6a7c"} />
          )),
        )}
        <rect x={70} y={63} width={6} height={8} fill="#d8d6cc" stroke={INK} strokeWidth={0.8} />
        <rect x={72.6} y={63} width={0.8} height={3} fill={INK} />

        {/* Floppy and mug */}
        <rect x={3} y={63} width={8} height={8} fill="#244877" stroke={INK} strokeWidth={0.8} />
        <rect x={4.5} y={63} width={5} height={2.6} fill="#c3c2ce" />
        <rect x={4.5} y={67.6} width={5} height={2.8} fill="#dfdde8" />
        <rect x={82} y={63} width={8} height={8} fill="#e04070" stroke={INK} strokeWidth={0.8} />
        <rect x={90} y={65} width={2} height={4} fill="none" stroke={INK} strokeWidth={0.8} />
        {[84, 86.5].map((x, i) => <rect key={x} x={x} y={59.5} width={1} height={2} fill="#dfdde8" style={{ animation: `md-steam 1.8s ${i * 0.7}s infinite` }} />)}
      </svg>

      {/* The screen */}
      <div
        ref={screenRef}
        style={{
          position: "absolute",
          left: `${(SX / W) * 100}%`,
          top: `${(SY / H) * 100}%`,
          width: `${(SW / W) * 100}%`,
          height: `${(SH / H) * 100}%`,
          overflow: "hidden",
          background: "#0b1626",
          animation: "md-flicker 5s linear infinite",
        }}
      >
        <div style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{children}</div>
        <div
          aria-hidden="true"
          style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.26) 0px, rgba(0,0,0,0.26) 1px, transparent 1px, transparent 3px), radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)",
          }}
        />
      </div>
    </div>
  );
}
