"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

interface Props {
  site: string;
  accent: string;
  onContinue: () => void;
}

const QUERY = "local SEO agency near me";
const COLORS = ["#f0c04a", "#e04070", "#1fd6e8", "#5cc060", "#a57ae0", "#ff8a3d", "#ffffff"];
const LOGO: [string, string][] = [["G", "#4285f4"], ["o", "#ea4335"], ["o", "#fbbc05"], ["g", "#4285f4"], ["l", "#34a853"], ["e", "#ea4335"]];
const ROW = 104;

// Deterministic pseudo-random so the confetti is stable between renders.
const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const CSS = `
@keyframes sv-fall { 0%{transform:translateY(-10vh) rotate(0deg);opacity:1} 100%{transform:translateY(115vh) rotate(720deg);opacity:1} }
@keyframes sv-burst { 0%{transform:translate(0,0) scale(0.4);opacity:1} 100%{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0} }
@keyframes sv-pop { 0%{transform:scale(0) rotate(-30deg)} 55%{transform:scale(1.35) rotate(8deg)} 100%{transform:scale(1) rotate(0)} }
@keyframes sv-shimmer { 0%{transform:translateX(-120%)} 100%{transform:translateX(220%)} }
@keyframes sv-rays { to{transform:translate(-50%,-50%) rotate(360deg)} }
@keyframes sv-flash { 0%{opacity:0.95} 100%{opacity:0} }
@keyframes sv-glow { 0%,100%{box-shadow:0 0 0 2px #7ccf7c, 0 0 18px 2px rgba(240,192,74,0.5)} 50%{box-shadow:0 0 0 2px #f0c04a, 0 0 42px 10px rgba(240,192,74,0.95)} }
@keyframes sv-rainbow { to{background-position:200% 0} }
@keyframes sv-fade { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
@keyframes sv-sparkle { 0%,100%{opacity:0;transform:scale(0.3)} 50%{opacity:1;transform:scale(1.2)} }
@media (prefers-reduced-motion: reduce) { .sv * { animation-duration: .01s !important; animation-iteration-count: 1 !important; transition-duration: .01s !important; } }
`;

// The ending: a search page where your client's sponsored result climbs to number one.
export function SearchVictory({ site, accent, onContinue }: Props) {
  const reduced = useReducedMotion();
  const [typed, setTyped] = useState(reduced ? QUERY.length : 0);
  const [step, setStep] = useState(reduced ? 4 : 0); // 0 typing, 1 results, 2 climbing, 3 boom, 4 done
  const [rank, setRank] = useState(reduced ? 1 : 50);

  useEffect(() => {
    if (reduced) return;
    const ids: ReturnType<typeof setTimeout>[] = [];
    let iv: ReturnType<typeof setInterval> | undefined;
    for (let i = 1; i <= QUERY.length; i++) ids.push(setTimeout(() => setTyped(i), 400 + i * 35));
    const resultsAt = 400 + QUERY.length * 35 + 400;
    const riseAt = resultsAt + 1200;
    ids.push(setTimeout(() => setStep(1), resultsAt));
    ids.push(
      setTimeout(() => {
        setStep(2);
        let r = 50;
        iv = setInterval(() => {
          r = Math.max(1, r - 3);
          setRank(r);
          if (r <= 1 && iv) clearInterval(iv);
        }, 45);
      }, riseAt),
    );
    ids.push(setTimeout(() => setStep(3), riseAt + 1100));
    ids.push(setTimeout(() => setStep(4), riseAt + 2300));
    return () => {
      ids.forEach(clearTimeout);
      if (iv) clearInterval(iv);
    };
  }, [reduced]);

  const risen = step >= 2;
  const boom = step >= 3;
  const slot = { ad: risen ? 0 : 2, a: risen ? 1 : 0, b: risen ? 2 : 1 };
  const rowStyle = (s: number, extra?: React.CSSProperties): React.CSSProperties => ({
    position: "absolute", left: 0, right: 0, top: s * ROW, height: ROW - 8,
    transition: "top 1s cubic-bezier(0.2, 0.9, 0.25, 1.08), opacity 0.6s",
    ...extra,
  });
  const competitor = (s: number, url: string, title: string, text: string) => (
    <div style={rowStyle(s, { opacity: step < 1 ? 0 : risen ? 0.5 : 1, padding: "4px 12px" })}>
      <p style={{ fontSize: 12, color: "#4d5156" }}>{url}</p>
      <p style={{ fontSize: 18, color: "#1a0dab", lineHeight: 1.25 }}>{title}</p>
      <p style={{ fontSize: 13, color: "#4d5156", lineHeight: 1.35 }}>{text}</p>
    </div>
  );

  return (
    <div className="sv gm-serp absolute inset-0 z-40 overflow-y-auto overflow-x-hidden" style={{ background: "rgba(5,5,12,0.95)" }}>
      <style>{CSS}</style>

      {/* Sunburst rays behind everything */}
      {boom && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute", left: "50%", top: "42%", width: 1100, height: 1100, pointerEvents: "none",
            transform: "translate(-50%, -50%)", animation: "sv-rays 24s linear infinite",
            background: "repeating-conic-gradient(rgba(240,192,74,0.2) 0deg 9deg, transparent 9deg 18deg)",
            maskImage: "radial-gradient(circle, black 15%, transparent 68%)", WebkitMaskImage: "radial-gradient(circle, black 15%, transparent 68%)",
          }}
        />
      )}

      {/* Confetti: a burst from the middle, then a few rounds of rain */}
      {boom && (
        <div aria-hidden="true" style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 5 }}>
          {Array.from({ length: 46 }, (_, i) => {
            const a = rnd(i, 1) * Math.PI * 2;
            const d = 160 + rnd(i, 2) * 260;
            return (
              <span
                key={`b${i}`}
                style={{
                  position: "absolute", left: "50%", top: "42%", width: 6 + rnd(i, 3) * 6, height: 6 + rnd(i, 4) * 6,
                  background: COLORS[i % COLORS.length],
                  ["--dx" as string]: `${Math.cos(a) * d}px`, ["--dy" as string]: `${Math.sin(a) * d}px`,
                  animation: `sv-burst ${0.9 + rnd(i, 5) * 0.8}s ease-out forwards`,
                }}
              />
            );
          })}
          {Array.from({ length: 70 }, (_, i) => (
            <span
              key={`f${i}`}
              style={{
                position: "absolute", top: 0, left: `${rnd(i, 6) * 100}%`, width: 5 + rnd(i, 7) * 6, height: 8 + rnd(i, 8) * 8,
                background: COLORS[(i * 3) % COLORS.length],
                animation: `sv-fall ${2.2 + rnd(i, 9) * 2.2}s linear ${rnd(i, 10) * 2.5}s 4 both`,
              }}
            />
          ))}
        </div>
      )}

      {/* Flash at the moment you hit number one */}
      {boom && <div aria-hidden="true" style={{ position: "fixed", inset: 0, background: "#fff", pointerEvents: "none", zIndex: 6, animation: "sv-flash 0.7s ease-out forwards" }} />}

      <div className="relative flex flex-col items-center px-4 py-6" style={{ minHeight: "100%", justifyContent: "center", zIndex: 7 }}>
        {boom && (
          <p
            style={{
              fontFamily: "var(--font-pixel)", fontSize: "clamp(16px, 4.4vw, 26px)", marginBottom: 14, animation: "sv-pop 0.6s ease-out both, sv-rainbow 1.4s linear infinite",
              backgroundImage: "linear-gradient(90deg, #ff3b3b, #ffb300, #7cff4a, #1fd6e8, #a57ae0, #ff3b3b)", backgroundSize: "200% 100%",
              WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textAlign: "center",
            }}
          >
            YOU&apos;RE #1!
          </p>
        )}

        <div
          style={{
            width: "min(100%, 580px)", background: "#fff", borderRadius: 20, padding: 18, color: "#202124",
            fontFamily: "Arial, Helvetica, sans-serif", boxShadow: boom ? "0 0 60px rgba(240,192,74,0.6)" : "0 10px 40px rgba(0,0,0,0.5)",
            transition: "box-shadow 0.6s",
          }}
        >
          {/* Search box */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, border: "1px solid #dfe1e5", borderRadius: 999, padding: "10px 18px", boxShadow: "0 1px 6px rgba(32,33,36,0.12)" }}>
            <span style={{ fontSize: 22, fontWeight: 500, letterSpacing: 7, whiteSpace: "nowrap" }}>
              {LOGO.map(([ch, col], i) => <span key={i} style={{ color: col }}>{ch}</span>)}
            </span>
            <span style={{ fontSize: 16, color: "#202124", minHeight: 22, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {QUERY.slice(0, typed)}
              {typed < QUERY.length && <span style={{ borderRight: "2px solid #202124", marginLeft: 1 }} />}
            </span>
          </div>

          <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#5f6368", margin: "12px 4px 10px" }}>
            <span style={{ color: "#1a73e8", borderBottom: "3px solid #1a73e8", paddingBottom: 6 }}>All</span>
            <span>Maps</span>
            <span>Images</span>
            <span>News</span>
            <span style={{ marginLeft: "auto", fontSize: 12 }}>{step >= 1 ? `Your rank: #${rank}` : ""}</span>
          </div>

          {/* Results */}
          <div style={{ position: "relative", height: ROW * 3 }}>
            {competitor(slot.a, "bigagency.com", "Big Agency | Prices on Request", "We do everything. Please fill in our 14-field contact form and wait.")}
            {competitor(slot.b, "websites-r-us.ca", "Websites R Us | Template Sites From $29", "Same template as everyone else. Fast turnaround, no strategy.")}

            <a
              href={site}
              target="_blank"
              rel="noopener noreferrer"
              style={rowStyle(slot.ad, {
                opacity: step < 1 ? 0 : 1, display: "block", textDecoration: "none", color: "inherit", background: "#e8f5e9", border: "1px solid #7ccf7c",
                borderRadius: 12, padding: "8px 12px", overflow: "hidden", cursor: "pointer", zIndex: 2,
                animation: boom ? "sv-glow 1.4s ease-in-out infinite" : undefined,
              })}
            >
              <p style={{ fontSize: 13, color: "#202124" }}>
                <b>Sponsored</b> <span style={{ color: "#4d5156", marginLeft: 6 }}>cadientedigital.ca</span>
              </p>
              <p style={{ fontSize: 19, color: "#1a0dab", lineHeight: 1.25, margin: "2px 0" }}>Cadiente Digital | Local SEO, Web Design &amp; AI Automation</p>
              <p style={{ fontSize: 13, color: "#4d5156", lineHeight: 1.35 }}>GTA agency helping local businesses get found online, win more customers and automate the busywork.</p>

              {boom && (
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute", inset: 0, width: "40%", pointerEvents: "none",
                    background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.85), transparent)", animation: "sv-shimmer 1.4s ease-in-out 0.2s 3",
                  }}
                />
              )}
            </a>

            {boom && (
              <div
                aria-hidden="true"
                style={{
                  position: "absolute", top: -12, right: -8, width: 52, height: 52, borderRadius: "50%", zIndex: 3, display: "flex", alignItems: "center", justifyContent: "center",
                  background: "radial-gradient(circle at 35% 30%, #fff3b0, #f0c04a 55%, #b98a24)", border: "3px solid #141318", animation: "sv-pop 0.7s 0.15s ease-out both",
                  fontFamily: "var(--font-pixel)", fontSize: 14, color: "#141318",
                }}
              >
                #1
              </div>
            )}
            {boom &&
              [[-6, 8], [92, -4], [48, 86], [98, 60]].map(([lx, ty], i) => (
                <span key={i} aria-hidden="true" style={{ position: "absolute", left: `${lx}%`, top: `${ty}%`, width: 10, height: 10, background: "#f0c04a", clipPath: "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)", animation: `sv-sparkle 1.1s ${i * 0.25}s ease-in-out infinite`, zIndex: 3 }} />
              ))}
          </div>
        </div>

        <div style={{ marginTop: 18, minHeight: 90, textAlign: "center", opacity: step >= 4 ? 1 : 0, animation: step >= 4 ? "sv-fade 0.6s ease-out" : undefined }}>
          <p className="text-sm mb-1" style={{ color: "var(--fg)" }}>That climb is what I do for local businesses.</p>
          <p className="text-xs mb-4" style={{ color: "var(--fg-muted)" }}>Click the ad to see what Cadiente Digital can do for yours. It opens in a new tab.</p>
          <button
            onClick={onContinue}
            className="px-6 py-3 transition-opacity hover:opacity-80"
            style={{ fontFamily: "var(--font-pixel)", fontSize: 10, color: "var(--bg)", background: accent, border: "3px solid #141318", cursor: "pointer" }}
          >
            CONTINUE &gt;
          </button>
        </div>
      </div>
    </div>
  );
}
