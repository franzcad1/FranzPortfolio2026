"use client";
import { PixelSprite } from "./PixelSprite";
import { PACK_ITEMS, packById } from "./packArt";

interface Props {
  // "pack": every item on the dresser. "unpack": only what is in the bag.
  mode: "pack" | "unpack";
  packed: string[];
  movingId: string | null;
  hoverId: string | null;
  flyingId: string | null;
  accent: string;
  setHoverId: (id: string | null) => void;
  onDown: (e: React.PointerEvent, id: string) => void;
  // A call-to-action that sits on the dresser, always on top and always visible.
  action?: React.ReactNode;
}

const SIZE = "clamp(36px, 5.3vw, 60px)";

// A wooden dresser top, fixed to the bottom of the screen, with your belongings laid out on it.
export function ItemDresser({ mode, packed, movingId, hoverId, flyingId, accent, setHoverId, onDown, action }: Props) {
  const items = mode === "pack" ? PACK_ITEMS : PACK_ITEMS.filter((i) => packed.includes(i.id));
  const glow = `drop-shadow(0 0 3px ${accent}) drop-shadow(0 0 12px ${accent})`;

  return (
    <div aria-label="Dresser with your things" style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", width: "min(98%, 1080px)", height: 176, zIndex: 20, pointerEvents: "none" }}>
      <div
        aria-hidden="true"
        style={{
          position: "absolute", left: 0, right: 0, bottom: -44, height: 200, transformOrigin: "50% 100%",
          transform: "perspective(760px) rotateX(24deg)", borderRadius: "22px 22px 0 0",
          background: "linear-gradient(180deg, #d9b98a 0%, #a8814f 10%, #7a5a3c 55%, #4a3322 100%)",
          boxShadow: "inset 0 4px 0 rgba(255,255,255,0.45), inset 0 -34px 60px rgba(0,0,0,0.4), 0 -14px 44px rgba(0,0,0,0.7)",
        }}
      >
        <div style={{ position: "absolute", inset: "14px 16px 0 16px", borderRadius: 14, background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 6px), linear-gradient(180deg, #efe6d2 0%, #d6c8a6 100%)", boxShadow: "inset 0 8px 18px rgba(0,0,0,0.35), inset 0 0 0 2px rgba(0,0,0,0.2)" }} />
      </div>

      {action && <div className="gm-action" style={{ position: "absolute", right: "3%", top: -30, zIndex: 40, pointerEvents: "auto" }}>{action}</div>}

      <p className="absolute left-5" style={{ top: 18, fontFamily: "var(--font-pixel)", fontSize: 7, color: "#fff", textShadow: "0 1px 0 #000", zIndex: 2 }}>
        {mode === "pack" ? "YOUR THINGS" : "IN YOUR BAG"}
      </p>

      <div className="gm-grid6 absolute inset-x-0 flex justify-center" style={{ top: 36, gap: "clamp(2px, 1vw, 12px)", padding: "0 2%", pointerEvents: "auto" }}>
        {items.map((item, i) => {
          const isPacked = mode === "pack" && packed.includes(item.id);
          const hovered = hoverId === item.id && !movingId;
          const last = i === items.length - 1;
          return (
            <div
              key={item.id}
              onPointerEnter={() => { if (!movingId) setHoverId(item.id); }}
              onPointerLeave={() => setHoverId(hoverId === item.id ? null : hoverId)}
              onPointerDown={(e) => { setHoverId(item.id); onDown(e, item.id); }}
              className="relative flex flex-col items-center"
              style={{ width: SIZE, cursor: "grab", touchAction: "none", opacity: movingId === item.id || flyingId === item.id ? 0.2 : isPacked ? 0.4 : 1 }}
            >
              <div aria-hidden="true" style={{ position: "absolute", bottom: 10, left: "8%", right: "8%", height: 9, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(60,40,20,0.6), transparent 70%)", opacity: hovered ? 0.4 : 1, transform: hovered ? "scale(0.8)" : "none", transition: "all 0.15s" }} />
              <div aria-hidden="true" style={{ position: "absolute", top: -14, left: -12, right: -12, height: `calc(${SIZE} + 22px)`, borderRadius: "50%", background: `radial-gradient(circle, ${accent}88 0%, transparent 65%)`, opacity: hovered ? 1 : 0, transition: "opacity 0.15s" }} />

              <div style={{ width: SIZE, height: SIZE, position: "relative", transform: hovered ? "translateY(-14px) scale(1.18)" : "none", transition: "transform 0.15s ease-out, filter 0.15s", filter: hovered ? glow : "drop-shadow(0 4px 0 rgba(0,0,0,0.35))" }}>
                <PixelSprite rows={item.art} />
                {isPacked && <span className="absolute -top-1 -right-1 text-xs" style={{ color: "#1f8a3a", textShadow: "0 1px 0 #fff" }}>✓</span>}
              </div>
              <span className="mt-1" style={{ fontFamily: "var(--font-pixel)", fontSize: 6, color: hovered ? "#141318" : "#5a472f" }}>{item.kg}kg</span>

              {hovered && (
                <div
                  className="gm-tip absolute pointer-events-none"
                  style={{
                    bottom: "calc(100% + 18px)", width: 230, zIndex: 30,
                    ...(i === 0 ? { left: 0 } : last ? { right: 0 } : { left: "50%", transform: "translateX(-50%)" }),
                    background: "rgba(8,10,18,0.97)", border: `2px solid ${accent}`, borderRadius: 6, padding: "8px 10px",
                    boxShadow: `0 0 22px ${accent}88, 0 8px 0 rgba(0,0,0,0.4)`,
                  }}
                >
                  <p style={{ fontFamily: "var(--font-pixel)", fontSize: 8, color: accent, marginBottom: 4 }}>{item.name.toUpperCase()} · {item.kg} KG</p>
                  <p style={{ fontSize: 12, lineHeight: 1.35, color: "var(--fg)" }}>{packById[item.id].memory}</p>
                  <p style={{ fontSize: 10, marginTop: 5, color: "var(--fg-muted)" }}>
                    {mode === "pack" ? (isPacked ? "Click to take it back out." : "Click or drag it into the suitcase.") : "Click or drag it onto the trolley to leave it behind."}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
