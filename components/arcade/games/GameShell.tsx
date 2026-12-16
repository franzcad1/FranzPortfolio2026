"use client";
import { useEffect, useRef } from "react";

export interface GameProps {
  accentColor: string;
  onComplete: () => void;
  onSkip: () => void;
}

interface ShellProps extends GameProps {
  title: string;
  instructions: string;
  backdrop?: React.ReactNode;
  // An optional line under the title that sets the scene or tells the story.
  subtitle?: string;
  // CSS width for the header row. Games that size themselves to the viewport pass the same value they use for their content.
  contentWidth?: string;
  children: React.ReactNode;
}

// Phone layout overrides. !important is needed because the games style themselves inline.
const MOBILE_CSS = `
@media (max-width: 640px) {
  .gm-wrap { justify-content: flex-start !important; padding: 10px 10px 0 !important; }
  .gm-hide { display: none !important; }
  .gm-bubble { max-width: 150px !important; }
  .gm-bubble p { font-size: 10px !important; }

  .gm-grid6, .gm-grid4 { display: grid !important; justify-items: center; gap: 6px 2px !important; padding: 0 6px !important; }
  .gm-grid6 { grid-template-columns: repeat(6, 1fr); }
  .gm-grid4 { grid-template-columns: repeat(4, 1fr); top: 26px !important; }
  .gm-tip { width: 200px !important; }
  .gm-action { top: -132px !important; }
  .gm-action button { font-size: 8px !important; padding: 8px 10px !important; }
  .gm-grid6 > :nth-child(6n+1) .gm-tip, .gm-grid6 > :nth-child(6n+2) .gm-tip, .gm-grid6 > :nth-child(6n+3) .gm-tip,
  .gm-grid4 > :nth-child(4n+1) .gm-tip, .gm-grid4 > :nth-child(4n+2) .gm-tip { left: 0 !important; right: auto !important; transform: none !important; }
  .gm-grid6 > :nth-child(6n+4) .gm-tip, .gm-grid6 > :nth-child(6n+5) .gm-tip, .gm-grid6 > :nth-child(6n) .gm-tip,
  .gm-grid4 > :nth-child(4n+3) .gm-tip, .gm-grid4 > :nth-child(4n) .gm-tip { left: auto !important; right: 0 !important; transform: none !important; }

  .gm-parts { flex-wrap: wrap; gap: 8px 12px !important; top: 30px !important; }
  .gm-cart { width: 82px !important; }
  .gm-parts-controls { flex-direction: row !important; width: 100%; justify-content: center; margin: 0 !important; gap: 6px !important; }
  .gm-parts-controls button { padding: 9px 7px !important; font-size: 7px !important; }
  .gm-parts-desk { height: 222px !important; }
  .gm-ticket { max-width: 128px !important; padding: 6px !important; }
  .gm-ticket p { font-size: 9px !important; }

  .gm-monitor { width: 124vw !important; max-width: none !important; flex-shrink: 0; }
  .gm-serp p { font-size: 10.5px !important; line-height: 1.2 !important; }
}
`;

export function GameShell({ title, instructions, accentColor, onSkip, backdrop, subtitle, contentWidth = "min(100%, 640px)", children }: ShellProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Keep wheel/touch scrolling from moving the level snap container while playing.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stop = (e: Event) => e.preventDefault();
    el.addEventListener("wheel", stop, { passive: false });
    el.addEventListener("touchmove", stop, { passive: false });
    return () => {
      el.removeEventListener("wheel", stop);
      el.removeEventListener("touchmove", stop);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSkip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSkip]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={title}
      className="absolute inset-0 z-30 overflow-hidden"
      style={{ background: backdrop ? "#0d0d18" : "rgba(5,5,12,0.98)", touchAction: "none" }}
    >
      <style>{MOBILE_CSS}</style>
      {backdrop}
      <div className="gm-wrap relative z-10 w-full h-full flex flex-col items-center justify-center px-4">
        <div
          className="flex items-start justify-between mb-4"
          style={{
            width: contentWidth,
            padding: "10px 12px",
            background: "rgba(6,8,16,0.88)",
            border: "2px solid #141318",
            borderRadius: 4,
            boxShadow: `0 0 0 1px ${accentColor}55, 0 6px 18px rgba(0,0,0,0.5)`,
          }}
        >
          <div>
            <p className="text-[10px] tracking-widest mb-1" style={{ fontFamily: "var(--font-pixel)", color: accentColor, textShadow: "0 1px 0 #000" }}>
              {title}
            </p>
            {subtitle && (
              <p className="text-sm mb-1.5" style={{ color: "#fff", fontWeight: 600, lineHeight: 1.35 }}>{subtitle}</p>
            )}
            <p className="text-xs" style={{ color: "rgba(236,238,246,0.85)", lineHeight: 1.45 }}>{instructions}</p>
          </div>
          <button
            onClick={onSkip}
            className="shrink-0 ml-4 px-3 py-2 rounded transition-opacity hover:opacity-80"
            style={{
              fontFamily: "var(--font-pixel)",
              fontSize: 8,
              color: "var(--fg)",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.25)",
              cursor: "pointer",
            }}
          >
            SKIP
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
