"use client";
import { PixelSprite } from "./PixelSprite";
import { PATIENTS, SLOT_LABELS } from "./clinicArt";

interface Props {
  placed: Record<string, number>;
  movingId: string | null;
  selectedId: string | null;
  hoverId: string | null;
  accent: string;
  setHoverId: (id: string | null) => void;
  onDown: (e: React.PointerEvent, id: string) => void;
}

const FOLDER = "clamp(66px, 10.4vw, 104px)";
const TILT = [-3, 2, -1.5, 3];

const CSS = `
@keyframes fd-ring { 0%,86%,100%{transform:rotate(0)} 88%{transform:rotate(-6deg)} 90%{transform:rotate(6deg)} 92%{transform:rotate(-6deg)} 94%{transform:rotate(6deg)} 96%{transform:rotate(-3deg)} }
@keyframes fd-ringtxt { 0%,85%,100%{opacity:0;transform:translateY(0)} 88%,95%{opacity:1;transform:translateY(-4px)} }
@keyframes fd-screen { 0%,100%{opacity:0.9} 50%{opacity:1} }
@media (prefers-reduced-motion: reduce) { .fd * { animation: none !important; } }
`;

// A reception counter fixed to the bottom of the screen, with the patient files and a ringing phone.
export function FrontDesk({ placed, movingId, selectedId, hoverId, accent, setHoverId, onDown }: Props) {
  return (
    <div className="fd" aria-label="Front desk" style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", width: "min(98%, 1040px)", height: 176, zIndex: 20, pointerEvents: "none" }}>
      <style>{CSS}</style>

      {/* Counter top in perspective, running off the bottom edge */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute", left: 0, right: 0, bottom: -44, height: 200, transformOrigin: "50% 100%",
          transform: "perspective(760px) rotateX(24deg)", borderRadius: "22px 22px 0 0",
          background: "linear-gradient(180deg, #e7c9a1 0%, #b78a58 10%, #8a6644 55%, #5a3d2a 100%)",
          boxShadow: "inset 0 4px 0 rgba(255,255,255,0.5), inset 0 -34px 60px rgba(0,0,0,0.4), 0 -14px 44px rgba(0,0,0,0.7)",
        }}
      >
        <div style={{ position: "absolute", inset: "14px 18px 0 18px", borderRadius: 14, background: "linear-gradient(180deg, #24463a 0%, #18302a 100%)", boxShadow: "inset 0 8px 18px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(0,0,0,0.3)" }} />
      </div>

      <div className="absolute inset-x-0 flex items-end justify-center" style={{ top: 30, gap: "clamp(6px, 1.6vw, 22px)", padding: "0 3%", pointerEvents: "auto" }}>
        {/* Appointment monitor */}
        <div aria-hidden="true" className="gm-hide relative shrink-0" style={{ width: "clamp(64px, 9vw, 92px)", height: "clamp(58px, 8vw, 82px)", marginBottom: 6 }}>
          <div style={{ position: "absolute", inset: "0 0 14px 0", background: "#d8d6cc", border: "3px solid #141318", borderRadius: 4, boxShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>
            <div style={{ position: "absolute", inset: 5, background: "#0b1626", animation: "fd-screen 3s ease-in-out infinite" }}>
              {SLOT_LABELS.map((label, i) => (
                <div key={label} style={{ position: "absolute", left: 3, right: 3, top: 4 + i * 10, height: 6, display: "flex", gap: 3, alignItems: "center" }}>
                  <span style={{ width: 8, height: 2, background: "#7ec8ff" }} />
                  <span style={{ flex: 1, height: 4, background: Object.values(placed).includes(i) ? "#5cc060" : "#1d4a68" }} />
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: "absolute", left: "34%", right: "34%", bottom: 0, height: 14, background: "#b0ae9f", border: "3px solid #141318" }} />
        </div>

        {/* Patient files */}
        {PATIENTS.map((p, i) => {
          const slot = placed[p.id];
          const booked = slot !== undefined;
          const selected = selectedId === p.id;
          const hovered = hoverId === p.id && !movingId;
          const lift = selected || hovered;
          const last = i === PATIENTS.length - 1;
          return (
            <div
              key={p.id}
              onPointerEnter={() => { if (!movingId) setHoverId(p.id); }}
              onPointerLeave={() => setHoverId(hoverId === p.id ? null : hoverId)}
              onPointerDown={(e) => { setHoverId(p.id); if (!booked) onDown(e, p.id); }}
              className="relative shrink-0"
              style={{ width: FOLDER, cursor: booked ? "default" : "grab", touchAction: "none", opacity: movingId === p.id ? 0.25 : booked ? 0.6 : 1 }}
            >
              <div aria-hidden="true" style={{ position: "absolute", bottom: -4, left: "6%", right: "6%", height: 12, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", opacity: lift ? 0.4 : 1, transition: "opacity 0.15s" }} />
              <div aria-hidden="true" style={{ position: "absolute", inset: "-18px -14px", borderRadius: "50%", background: `radial-gradient(circle, ${accent}88 0%, transparent 65%)`, opacity: lift ? 1 : 0, transition: "opacity 0.15s" }} />

              <div
                style={{
                  position: "relative", width: FOLDER, height: `calc(${FOLDER} * 1.08)`,
                  transform: lift ? "translateY(-16px) rotate(0deg) scale(1.1)" : `rotate(${TILT[i]}deg)`, transition: "transform 0.16s ease-out, filter 0.16s",
                  filter: lift ? `drop-shadow(0 0 4px ${accent}) drop-shadow(0 0 14px ${accent})` : "drop-shadow(0 5px 0 rgba(0,0,0,0.45))",
                }}
              >
                <div style={{ position: "absolute", left: 0, top: 0, width: "58%", height: "18%", background: "linear-gradient(180deg, #f0d98f, #e2c06a)", border: "2px solid #6b4a1d", borderBottom: "none", borderRadius: "6px 6px 0 0" }}>
                  <span className="absolute inset-0 flex items-center justify-center" style={{ fontFamily: "var(--font-pixel)", fontSize: 6, color: "#3b2a0b" }}>{p.name.toUpperCase()}</span>
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: "16%", bottom: 0, background: "linear-gradient(180deg, #ecd493 0%, #d9b56a 100%)", border: "2px solid #6b4a1d", borderRadius: "0 6px 6px 6px" }}>
                  <div className="absolute flex items-center justify-center" style={{ left: "50%", top: "10%", transform: "translateX(-50%)", width: "56%", aspectRatio: "1", background: "#fff6dc", border: "2px solid #6b4a1d" }}>
                    <PixelSprite rows={p.art} />
                  </div>
                  <span className="absolute inset-x-1 bottom-1 text-center" style={{ fontFamily: "var(--font-pixel)", fontSize: 5, color: "#3b2a0b" }}>PATIENT FILE</span>
                </div>
                {booked && (
                  <span className="absolute left-1/2 top-1/2 whitespace-nowrap px-1.5 py-0.5" style={{ transform: "translate(-50%,-50%) rotate(-14deg)", fontFamily: "var(--font-pixel)", fontSize: 7, color: "#1f8a3a", border: "2px solid #1f8a3a", background: "rgba(255,255,255,0.85)" }}>
                    BOOKED {SLOT_LABELS[slot]}
                  </span>
                )}
                {selected && !booked && (
                  <span className="absolute -top-2 -right-1 px-1" style={{ fontFamily: "var(--font-pixel)", fontSize: 6, color: "#141318", background: accent, border: "2px solid #141318" }}>PICKED</span>
                )}
              </div>

              {hovered && (
                <div
                  className="gm-tip absolute pointer-events-none"
                  style={{
                    bottom: "calc(100% + 24px)", width: 220, zIndex: 30,
                    ...(i === 0 ? { left: 0 } : last ? { right: 0 } : { left: "50%", transform: "translateX(-50%)" }),
                    background: "rgba(8,10,18,0.97)", border: `2px solid ${accent}`, borderRadius: 6, padding: "8px 10px",
                    boxShadow: `0 0 22px ${accent}88, 0 8px 0 rgba(0,0,0,0.4)`,
                  }}
                >
                  <p style={{ fontFamily: "var(--font-pixel)", fontSize: 8, color: accent, marginBottom: 4 }}>{p.name.toUpperCase()}</p>
                  <p style={{ fontSize: 12, lineHeight: 1.35, color: "var(--fg)" }}>{p.note}</p>
                  <p style={{ fontSize: 10, marginTop: 5, color: "var(--fg-muted)" }}>Drag to a door, or click the file then a door.</p>
                </div>
              )}
            </div>
          );
        })}

        {/* Phone */}
        <div aria-hidden="true" className="gm-hide relative shrink-0" style={{ width: "clamp(54px, 7vw, 76px)", height: "clamp(44px, 6vw, 62px)", marginBottom: 6 }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "62%", background: "#2c313a", border: "3px solid #141318", borderRadius: 6, boxShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>
            <div style={{ position: "absolute", left: "18%", right: "18%", top: "26%", height: "40%", background: "repeating-linear-gradient(90deg, #6b7380 0 4px, transparent 4px 7px)" }} />
          </div>
          <div style={{ position: "absolute", left: "6%", right: "6%", top: 0, height: "36%", background: "#3a414d", border: "3px solid #141318", borderRadius: 8, animation: "fd-ring 5s ease-in-out infinite", transformOrigin: "50% 100%" }} />
          <span style={{ position: "absolute", left: "50%", top: -18, transform: "translateX(-50%)", fontFamily: "var(--font-pixel)", fontSize: 7, color: "#fff", background: "#e04070", border: "2px solid #141318", padding: "2px 4px", whiteSpace: "nowrap", animation: "fd-ringtxt 5s ease-in-out infinite" }}>RING!</span>
        </div>
      </div>
    </div>
  );
}
