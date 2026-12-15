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
      {backdrop}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-4">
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
