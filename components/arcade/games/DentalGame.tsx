"use client";
import { useEffect, useState } from "react";
import { GameShell, type GameProps } from "./GameShell";
import { PixelSprite } from "./PixelSprite";
import { OperatoryBackdrop } from "./OperatoryBackdrop";
import { useDrag } from "./useDrag";
import { MouthView, type MouthAnim } from "./MouthView";
import { ETCH_STEP, HYGIENIST, INSTRUMENTS, STEPS, byId } from "./dentalArt";

const ETCH_MS = 6000;
const ETCH_READY = 60;
const CURE_MS = 2500;

// The mouth is the main subject: as large as the screen allows above the tray.
const WIDTH = "min(100%, calc((100svh - 392px) * 96 / 64), 820px)";
const TOOL = "clamp(46px, 7.4vw, 64px)";

export function DentalGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [line, setLine] = useState(STEPS[0].line);
  const [mistakes, setMistakes] = useState(0);
  const [flash, setFlash] = useState(false);
  const [etchPct, setEtchPct] = useState(0);
  const [curing, setCuring] = useState(false);
  const [finished, setFinished] = useState(false);
  const [anim, setAnim] = useState<MouthAnim | null>(null);

  const triggerAnim = (kind: string, tool: string, text?: string) => {
    const key = Date.now();
    setAnim({ kind, tool, key, text });
    setTimeout(() => setAnim((a) => (a && a.key === key ? null : a)), kind === "cure" ? 2450 : 1150);
  };

  // The etch gauge fills while the player waits to rinse.
  const etching = !finished && stepIdx === ETCH_STEP;
  useEffect(() => {
    if (!etching) return;
    const start = Date.now();
    const id = setInterval(() => setEtchPct(Math.min(100, ((Date.now() - start) / ETCH_MS) * 100)), 100);
    return () => clearInterval(id);
  }, [etching]);

  // Curing runs on its own for a moment, then the result screen shows.
  useEffect(() => {
    if (!curing) return;
    const id = setTimeout(() => {
      setCuring(false);
      setFinished(true);
    }, CURE_MS);
    return () => clearTimeout(id);
  }, [curing]);

  // Hands a tool to the hygienist. Used by both dragging it onto Leo and clicking it.
  const handOver = (id: string) => {
    if (curing || finished) return;
    const step = STEPS[stepIdx];
    const wrong = (text?: string) => {
      setMistakes((m) => m + 1);
      setFlash(true);
      setTimeout(() => setFlash(false), 300);
      triggerAnim("ouch", id, text);
    };
    if (id !== step.tool) {
      wrong();
      setLine(`That's not what I asked for. ${step.line}`);
      return;
    }
    if (stepIdx === ETCH_STEP && etchPct < ETCH_READY) {
      wrong("TOO SOON");
      setLine("Too soon! The etch needs a little longer to work.");
      return;
    }
    triggerAnim(step.kind, step.tool);
    if (stepIdx === STEPS.length - 1) {
      setCuring(true);
      setLine("Curing... hold steady.");
      return;
    }
    if (stepIdx + 1 === ETCH_STEP) setEtchPct(0);
    setStepIdx(stepIdx + 1);
    setLine(STEPS[stepIdx + 1].line);
  };

  const { drag, startDrag } = useDrag<{ id: string }>(
    (p, target) => {
      setHoverId(null);
      if (target === "hand") handOver(p.id);
    },
    (p) => handOver(p.id),
  );

  const completed = curing || finished ? STEPS.length : stepIdx;
  const movingId = drag?.moved ? drag.payload.id : null;
  const px = { fontFamily: "var(--font-pixel)" } as const;
  const glow = `drop-shadow(0 0 3px ${accentColor}) drop-shadow(0 0 12px ${accentColor})`;
  const last = INSTRUMENTS.length - 1;

  return (
    <GameShell
      title="LEVEL 3: THE BRACKET REBOND"
      instructions="Leo, 12, popped a bracket off his front tooth. Listen to the hygienist, then click a tool or drag it onto his teeth."
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
      backdrop={<OperatoryBackdrop />}
      contentWidth={WIDTH}
    >
      <div className="select-none flex flex-col items-center" style={{ width: WIDTH }}>
        {/* Hygienist's request */}
        <div className="flex items-end gap-3 w-full mb-3">
          <div className="gm-hide flex flex-col items-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sprites/Level3Idle.gif" alt="" aria-hidden="true" style={{ height: 58, imageRendering: "pixelated" }} />
          </div>
          <div className="shrink-0">
            <PixelSprite rows={HYGIENIST} scale={3} />
          </div>
          <div className="flex-1 rounded px-3 py-2" style={{ background: "rgba(10,10,18,0.9)", border: "3px solid #141318", boxShadow: `inset 0 0 0 2px ${accentColor}66, 0 0 24px ${accentColor}33` }}>
            <p className="text-sm" style={{ color: "var(--fg)" }}>&ldquo;{line}&rdquo;</p>
          </div>
        </div>

        {/* Leo: the main subject, lit like a surgical close-up */}
        <div
          data-drop="hand"
          className="relative w-full"
          style={{
            aspectRatio: "96 / 64",
            border: `5px solid ${flash ? "#ff2d78" : drag?.target === "hand" ? accentColor : "#141318"}`,
            boxShadow: `0 0 0 3px ${accentColor}55, 0 0 70px ${accentColor}44, 0 30px 50px rgba(0,0,0,0.6)`,
            transform: flash ? "translateX(4px)" : "none",
            background: "#2a0c14",
            borderRadius: 6,
          }}
        >
          <MouthView completed={completed} etchPct={etchPct} anim={anim} />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "radial-gradient(ellipse at 50% 42%, rgba(255,255,235,0.16) 0%, transparent 55%), radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6) 100%)",
            }}
          />
          {drag?.target === "hand" && <div className="absolute inset-0 pointer-events-none" style={{ background: `${accentColor}22` }} />}

          <span className="gm-hide absolute left-2 top-2 text-[8px] px-1.5 py-0.5" style={{ ...px, color: accentColor, background: "rgba(0,0,0,0.65)" }}>
            LEO · UPPER FRONT TEETH
          </span>
          <span className="absolute right-2 top-2 text-[8px] px-1.5 py-0.5" style={{ ...px, color: "#fff", background: "rgba(0,0,0,0.65)" }}>
            STEP {Math.min(stepIdx + 1, STEPS.length)}/{STEPS.length} · MISTAKES {mistakes}
          </span>

          {(etching || curing) && (
            <div className="absolute left-1/2 top-9 -translate-x-1/2 w-3/5 pointer-events-none">
              <p className="text-[8px] mb-1 text-center" style={{ ...px, color: "#fff", textShadow: "0 1px 0 #000" }}>
                {curing ? "CURING" : "ETCH GAUGE · RINSE IN THE GREEN"}
              </p>
              <div className="relative h-3" style={{ background: "rgba(0,0,0,0.6)", border: "2px solid #141318" }}>
                {!curing && <div className="absolute inset-y-0" style={{ left: `${ETCH_READY}%`, right: 0, background: "rgba(92,192,96,0.4)" }} />}
                <div
                  className="absolute inset-y-0 left-0"
                  style={{
                    width: curing ? "100%" : `${etchPct}%`,
                    background: curing ? "#1fd6e8" : etchPct >= ETCH_READY ? "#5cc060" : accentColor,
                    transition: curing ? `width ${CURE_MS}ms linear` : "none",
                  }}
                />
              </div>
            </div>
          )}

          <span className="absolute left-2 bottom-2 text-[8px] px-1.5 py-0.5" style={{ ...px, color: "var(--fg-muted)", background: "rgba(0,0,0,0.65)" }}>
            DROP A TOOL HERE
          </span>
        </div>
      </div>

      {/* A physical steel tray fixed to the bottom of the screen */}
      <div aria-label="Instrument tray" style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", width: "min(98%, 900px)", height: 170, zIndex: 20, pointerEvents: "none" }}>
        <div
          aria-hidden="true"
          style={{
            position: "absolute", left: 0, right: 0, bottom: -44, height: 200, transformOrigin: "50% 100%",
            transform: "perspective(760px) rotateX(26deg)", borderRadius: "26px 26px 0 0",
            background: "linear-gradient(180deg, #d8dce4 0%, #9aa1ae 10%, #6a717f 55%, #4b515c 100%)",
            boxShadow: "inset 0 4px 0 rgba(255,255,255,0.6), inset 0 -34px 60px rgba(0,0,0,0.4), 0 -14px 44px rgba(0,0,0,0.7)",
          }}
        >
          <div
            style={{
              position: "absolute", inset: "14px 16px 0 16px", borderRadius: 16,
              background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 2px, transparent 2px 6px), linear-gradient(180deg, #21505f 0%, #153640 100%)",
              boxShadow: "inset 0 8px 18px rgba(0,0,0,0.65), inset 0 0 0 2px rgba(0,0,0,0.35)",
            }}
          />
        </div>

        <div className="gm-grid4 absolute inset-x-0 flex justify-center" style={{ top: 38, gap: "clamp(6px, 1.6vw, 20px)", padding: "0 3%", pointerEvents: "auto" }}>
          {INSTRUMENTS.map((item, i) => {
            const hovered = hoverId === item.id && !movingId;
            return (
              <div
                key={item.id}
                onPointerEnter={() => { if (!drag) setHoverId(item.id); }}
                onPointerLeave={() => setHoverId((h) => (h === item.id ? null : h))}
                onPointerDown={(e) => { setHoverId(item.id); startDrag(e, { id: item.id }); }}
                className="relative flex flex-col items-center"
                style={{ width: TOOL, cursor: "grab", touchAction: "none", opacity: movingId === item.id ? 0.25 : 1 }}
              >
                {/* Contact shadow */}
                <div aria-hidden="true" style={{ position: "absolute", bottom: 14, left: "8%", right: "8%", height: 10, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)", transition: "opacity 0.15s, transform 0.15s", opacity: hovered ? 0.4 : 1, transform: hovered ? "scale(0.8)" : "none" }} />
                {/* Glow halo */}
                <div aria-hidden="true" style={{ position: "absolute", top: -16, left: -14, right: -14, height: `calc(${TOOL} + 24px)`, borderRadius: "50%", background: `radial-gradient(circle, ${accentColor}88 0%, transparent 65%)`, opacity: hovered ? 1 : 0, transition: "opacity 0.15s" }} />

                <div
                  style={{
                    width: TOOL, height: TOOL, position: "relative",
                    transform: hovered ? "translateY(-14px) scale(1.18)" : "translateY(0)", transition: "transform 0.15s ease-out, filter 0.15s",
                    filter: hovered ? glow : "drop-shadow(0 4px 0 rgba(0,0,0,0.45))",
                  }}
                >
                  <PixelSprite rows={item.art} />
                </div>
                <span className="mt-1 text-center leading-tight" style={{ ...px, fontSize: 6, color: hovered ? "#fff" : "#9fb4bd", textShadow: "0 1px 0 #000", transition: "color 0.15s" }}>
                  {item.name.split(" ")[0].toUpperCase()}
                </span>

                {hovered && (
                  <div
                    className="gm-tip absolute pointer-events-none"
                    style={{
                      bottom: `calc(100% + 18px)`, width: 220, zIndex: 30,
                      ...(i === 0 ? { left: 0 } : i === last ? { right: 0 } : { left: "50%", transform: "translateX(-50%)" }),
                      background: "rgba(8,10,18,0.97)", border: `2px solid ${accentColor}`, borderRadius: 6, padding: "8px 10px",
                      boxShadow: `0 0 22px ${accentColor}88, 0 8px 0 rgba(0,0,0,0.4)`,
                    }}
                  >
                    <p style={{ ...px, fontSize: 8, color: accentColor, marginBottom: 4 }}>{item.name.toUpperCase()}</p>
                    <p style={{ fontSize: 12, lineHeight: 1.35, color: "var(--fg)" }}>{item.blurb}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {drag?.moved && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed", left: drag.x - 28, top: drag.y - 28, width: 56, height: 56, pointerEvents: "none", zIndex: 60,
            filter: `${glow} drop-shadow(0 10px 0 rgba(0,0,0,0.35))`,
          }}
        >
          <PixelSprite rows={byId[drag.payload.id].art} />
        </div>
      )}

      {finished && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center" style={{ background: "rgba(5,5,12,0.92)" }}>
          <div className="w-[260px] mb-4" style={{ aspectRatio: "96 / 64", border: "4px solid #141318", boxShadow: `0 0 0 2px ${accentColor}55` }}>
            <MouthView completed={STEPS.length} etchPct={100} anim={null} />
          </div>
          <p className="text-[10px] mb-3" style={{ ...px, color: accentColor }}>
            BRACKET REBONDED · {mistakes === 0 ? "FLAWLESS" : `${mistakes} MISTAKE${mistakes > 1 ? "S" : ""}`}
          </p>
          <p className="text-sm mb-6" style={{ color: "var(--fg)", maxWidth: 460 }}>
            One bracket: nine steps, eight tools, and timing that matters. An office does this all day, mostly from memory. That&apos;s when I started wondering how a system could do it better.
          </p>
          <button
            onClick={onComplete}
            className="px-6 py-3 transition-opacity hover:opacity-80"
            style={{ ...px, fontSize: 10, background: accentColor, color: "var(--bg)", border: "3px solid #141318", cursor: "pointer" }}
          >
            CONTINUE &gt;
          </button>
        </div>
      )}
    </GameShell>
  );
}
