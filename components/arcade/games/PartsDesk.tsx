"use client";
import { PixelSprite } from "./PixelSprite";
import { PART_ART, PARTS } from "./buildArt";
import type { Piece } from "./buildLogic";

interface Props {
  remaining: Record<Piece, number>;
  selected: Piece | null;
  movingPiece: Piece | null;
  hoverPart: Piece | null;
  setHoverPart: (p: Piece | null) => void;
  onDown: (e: React.PointerEvent, piece: Piece) => void;
  accent: string;
  locked: boolean;
  running: boolean;
  onStop: () => void;
  trace: boolean;
  onTrace: () => void;
  placedCount: number;
  onRun: () => void;
  onClear: () => void;
}

const CART = "clamp(92px, 12vw, 132px)";
const CSS = `
@keyframes pd-led { 0%,100%{opacity:0.5} 50%{opacity:1} }
@keyframes pd-run { 0%,100%{box-shadow:0 0 0 2px rgba(255,255,255,0.15),0 0 12px var(--glow),0 6px 0 rgba(0,0,0,0.4);transform:scale(1)} 50%{box-shadow:0 0 0 2px #fff,0 0 30px var(--glow),0 6px 0 rgba(0,0,0,0.4);transform:scale(1.05)} }
@media (prefers-reduced-motion: reduce) { .pd * { animation: none !important; } }
`;

// The dev desk: asset cartridges to build with, and the test controls. Fixed to the bottom of the screen.
export function PartsDesk({ remaining, selected, movingPiece, hoverPart, setHoverPart, onDown, accent, locked, running, onStop, trace, onTrace, placedCount, onRun, onClear }: Props) {
  const glow = `drop-shadow(0 0 3px ${accent}) drop-shadow(0 0 12px ${accent})`;
  const btn: React.CSSProperties = { fontFamily: "var(--font-pixel)", fontSize: 8, padding: "9px 12px", border: "3px solid #141318", cursor: locked ? "default" : "pointer", opacity: locked ? 0.5 : 1, whiteSpace: "nowrap" };

  return (
    <div className="pd gm-parts-desk" aria-label="Parts desk" style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", width: "min(98%, 1080px)", height: 176, zIndex: 20, pointerEvents: "none" }}>
      <style>{CSS}</style>

      {/* Desk top in perspective, running off the bottom edge */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute", left: 0, right: 0, bottom: -44, height: 200, transformOrigin: "50% 100%",
          transform: "perspective(760px) rotateX(24deg)", borderRadius: "22px 22px 0 0",
          background: "linear-gradient(180deg, #4a5262 0%, #2c3240 12%, #1d222d 60%, #12151c 100%)",
          boxShadow: "inset 0 4px 0 rgba(255,255,255,0.25), inset 0 -34px 60px rgba(0,0,0,0.5), 0 -14px 44px rgba(0,0,0,0.7)",
        }}
      >
        <div style={{ position: "absolute", inset: "14px 16px 0 16px", borderRadius: 14, background: `repeating-linear-gradient(90deg, ${accent}10 0 1px, transparent 1px 14px), repeating-linear-gradient(0deg, ${accent}10 0 1px, transparent 1px 14px), linear-gradient(180deg, #161a24 0%, #0e1118 100%)`, boxShadow: "inset 0 8px 18px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(0,0,0,0.4)" }} />
        <div style={{ position: "absolute", left: 24, right: 24, top: 8, height: 3, background: accent, opacity: 0.7, animation: "pd-led 2.4s ease-in-out infinite", boxShadow: `0 0 14px ${accent}` }} />
      </div>

      <p className="absolute left-5" style={{ top: 16, fontFamily: "var(--font-pixel)", fontSize: 7, color: accent, textShadow: "0 1px 0 #000", zIndex: 2 }}>ASSET CARTRIDGES</p>

      <div className="gm-parts absolute inset-x-0 flex justify-center items-start" style={{ top: 34, gap: "clamp(8px, 1.8vw, 22px)", padding: "0 3%", pointerEvents: "auto" }}>
        {PARTS.map((part, i) => {
          const left = remaining[part.piece];
          const empty = left <= 0;
          const hovered = hoverPart === part.piece && !movingPiece;
          const isSel = selected === part.piece;
          const lift = hovered || isSel;
          return (
            <div
              key={part.piece}
              onPointerEnter={() => { if (!movingPiece) setHoverPart(part.piece); }}
              onPointerLeave={() => setHoverPart(hoverPart === part.piece ? null : hoverPart)}
              onPointerDown={(e) => { setHoverPart(part.piece); if (!locked && !empty) onDown(e, part.piece); }}
              className="gm-cart relative shrink-0"
              style={{ width: CART, cursor: locked || empty ? "default" : "grab", touchAction: "none", opacity: movingPiece === part.piece ? 0.3 : empty ? 0.4 : 1 }}
            >
              <div aria-hidden="true" style={{ position: "absolute", bottom: -4, left: "6%", right: "6%", height: 12, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.7), transparent 70%)", opacity: lift ? 0.4 : 1, transition: "opacity 0.15s" }} />
              <div aria-hidden="true" style={{ position: "absolute", inset: "-16px -12px", borderRadius: "50%", background: `radial-gradient(circle, ${accent}88 0%, transparent 65%)`, opacity: lift ? 1 : 0, transition: "opacity 0.15s" }} />

              <div style={{ position: "relative", transform: lift ? "translateY(-14px) scale(1.08)" : "none", transition: "transform 0.16s ease-out, filter 0.16s", filter: lift ? glow : "drop-shadow(0 5px 0 rgba(0,0,0,0.5))" }}>
                <div style={{ background: "linear-gradient(180deg, #3a4152, #262b38)", border: "3px solid #141318", borderRadius: "8px 8px 4px 4px", padding: "6px 6px 4px" }}>
                  <div style={{ background: "#0d1118", border: "2px solid #141318", padding: 6, aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ width: "78%", aspectRatio: "1" }}>
                      <PixelSprite rows={PART_ART[part.piece]} />
                    </div>
                  </div>
                  <p className="text-center mt-1" style={{ fontFamily: "var(--font-pixel)", fontSize: 7, color: "#e8e8f0" }}>{part.name.toUpperCase()}</p>
                </div>
                <div style={{ height: 8, margin: "0 12%", background: "repeating-linear-gradient(90deg, #d8b04a 0 4px, #141318 4px 6px)", border: "2px solid #141318", borderTop: "none" }} />
                <span className="absolute -top-2 -right-2 px-1.5 py-0.5" style={{ fontFamily: "var(--font-pixel)", fontSize: 9, color: "#141318", background: empty ? "#8a8a96" : accent, border: "2px solid #141318" }}>x{left}</span>
                {isSel && <span className="absolute -top-2 -left-2 px-1" style={{ fontFamily: "var(--font-pixel)", fontSize: 6, color: "#141318", background: "#fff", border: "2px solid #141318" }}>PICKED</span>}
              </div>

              {hovered && (
                <div
                  className="gm-tip absolute pointer-events-none"
                  style={{
                    bottom: "calc(100% + 22px)", width: 230, zIndex: 30,
                    ...(i === 0 ? { left: 0 } : i === PARTS.length - 1 ? { right: 0 } : { left: "50%", transform: "translateX(-50%)" }),
                    background: "rgba(8,10,18,0.97)", border: `2px solid ${accent}`, borderRadius: 6, padding: "8px 10px",
                    boxShadow: `0 0 22px ${accent}88, 0 8px 0 rgba(0,0,0,0.4)`,
                  }}
                >
                  <p style={{ fontFamily: "var(--font-pixel)", fontSize: 8, color: accent, marginBottom: 4 }}>{part.name.toUpperCase()}</p>
                  <p style={{ fontSize: 12, lineHeight: 1.35, color: "var(--fg)" }}>{part.blurb}</p>
                  <p style={{ fontSize: 10, marginTop: 5, color: "var(--fg-muted)" }}>Drag it into the level, or click it and then a spot.</p>
                </div>
              )}
            </div>
          );
        })}

        {/* Test controls */}
        <div className="gm-parts-controls shrink-0 flex flex-col gap-2" style={{ marginLeft: "clamp(6px, 2vw, 28px)", marginTop: 6 }}>
          <button
            onClick={() => { if (running) onStop(); else if (!locked) onRun(); }}
            style={{
              ...btn, fontSize: 10, padding: "12px 18px", opacity: 1, cursor: "pointer",
              color: running ? "#fff" : "var(--bg)", background: running ? "#e04070" : accent,
              animation: !locked && placedCount > 0 ? "pd-run 1.3s ease-in-out infinite" : undefined, ["--glow" as string]: accent,
            }}
          >
            {running ? "■ STOP" : "▶ TEST RUN"}
          </button>
          <div className="flex gap-2">
            <button onClick={() => { if (!locked) onTrace(); }} style={{ ...btn, flex: 1, color: trace ? "#141318" : "#e8e8f0", background: trace ? "#f0c04a" : "rgba(255,255,255,0.08)" }}>
              TRACE {trace ? "ON" : "OFF"}
            </button>
            <button onClick={() => { if (!locked) onClear(); }} style={{ ...btn, flex: 1, color: "#e8e8f0", background: "rgba(255,255,255,0.08)" }}>CLEAR</button>
          </div>
        </div>
      </div>
    </div>
  );
}
