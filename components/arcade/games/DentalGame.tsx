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

export function DentalGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [info, setInfo] = useState("Tap or hover a tool to see what it does.");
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

  const { drag, startDrag } = useDrag<{ id: string }>((p, target) => {
    if (target !== "hand" || curing || finished) return;
    const step = STEPS[stepIdx];
    const wrong = (text?: string) => {
      setMistakes((m) => m + 1);
      setFlash(true);
      setTimeout(() => setFlash(false), 300);
      triggerAnim("ouch", p.id, text);
    };
    if (p.id !== step.tool) {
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
  });

  const panel: React.CSSProperties = {
    background: "rgba(10,10,18,0.88)",
    border: "3px solid #141318",
    boxShadow: `inset 0 0 0 2px ${accentColor}66`,
  };

  const draggable = (id: string) => ({
    onPointerDown: (e: React.PointerEvent) => {
      setInfo(`${byId[id].name}: ${byId[id].blurb}`);
      startDrag(e, { id });
    },
    onPointerEnter: () => { if (!drag) setInfo(`${byId[id].name}: ${byId[id].blurb}`); },
  });

  const completed = curing || finished ? STEPS.length : stepIdx;
  const movingId = drag?.moved ? drag.payload.id : null;

  return (
    <GameShell
      title="LEVEL 3: THE BRACKET REBOND"
      instructions="Leo, 12, popped a bracket off his front tooth. Listen to the hygienist and drag the right tool onto his teeth."
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
      backdrop={<OperatoryBackdrop />}
    >
      <div className="w-full select-none flex flex-col md:flex-row gap-3 items-start" style={{ maxWidth: 640 }}>
        {/* Leo's teeth: the whole view is the drop zone */}
        <div className="w-full md:w-[340px] shrink-0">
          <div
            data-drop="hand"
            className="relative"
            style={{
              aspectRatio: "96 / 64",
              border: `4px solid ${flash ? "#ff2d78" : drag?.target === "hand" ? accentColor : "#141318"}`,
              boxShadow: `0 0 0 2px ${accentColor}55, 0 6px 0 rgba(0,0,0,0.4)`,
              transform: flash ? "translateX(3px)" : "none",
              background: "#2a0c14",
            }}
          >
            <MouthView completed={completed} etchPct={etchPct} anim={anim} />
            {drag?.target === "hand" && <div className="absolute inset-0 pointer-events-none" style={{ background: `${accentColor}22` }} />}
            <span className="absolute left-2 top-2 text-[7px] px-1" style={{ fontFamily: "var(--font-pixel)", color: accentColor, background: "rgba(0,0,0,0.6)" }}>
              LEO · UPPER FRONT TEETH
            </span>
            <span className="absolute left-2 bottom-2 text-[7px] px-1" style={{ fontFamily: "var(--font-pixel)", color: "var(--fg-muted)", background: "rgba(0,0,0,0.6)" }}>
              DROP A TOOL HERE
            </span>
          </div>
          <p className="text-[9px] mt-3" style={{ fontFamily: "var(--font-pixel)", color: accentColor, textShadow: "0 1px 0 #000" }}>
            STEP {Math.min(stepIdx + 1, STEPS.length)}/{STEPS.length} · MISTAKES {mistakes}
          </p>
        </div>

        <div className="flex-1 w-full min-w-0 rounded p-3" style={panel}>
          <div className="flex items-end gap-3 mb-3">
            <div className="flex flex-col items-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sprites/Level3Idle.gif" alt="" aria-hidden="true" style={{ height: 80, imageRendering: "pixelated" }} />
              <span className="text-[8px] mt-1" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>YOU</span>
            </div>
            <div className="flex flex-col items-center shrink-0">
              <PixelSprite rows={HYGIENIST} scale={4} />
              <span className="text-[8px] mt-1" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>HYGIENIST</span>
            </div>
            <div className="flex-1 rounded p-2" style={{ background: "rgba(255,255,255,0.08)", border: "2px solid #141318", minHeight: 56 }}>
              <p className="text-sm" style={{ color: "var(--fg)" }}>&ldquo;{line}&rdquo;</p>
            </div>
          </div>

          {(etching || curing) && (
            <div className="mb-3">
              <p className="text-[8px] mb-1" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>
                {curing ? "CURING" : "ETCH GAUGE · RINSE IN THE GREEN"}
              </p>
              <div className="relative h-3" style={{ background: "rgba(255,255,255,0.1)", border: "2px solid #141318" }}>
                {!curing && <div className="absolute inset-y-0" style={{ left: `${ETCH_READY}%`, right: 0, background: "rgba(92,192,96,0.35)" }} />}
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

          <p className="text-[9px] mb-2" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>INSTRUMENT TRAY</p>
          <div className="flex flex-wrap gap-2">
            {INSTRUMENTS.map((item) => (
              <div
                key={item.id}
                {...draggable(item.id)}
                className="flex flex-col items-center gap-1 p-1"
                style={{
                  width: 70, background: "rgba(255,255,255,0.05)", border: "2px solid #141318",
                  cursor: "grab", opacity: movingId === item.id ? 0.3 : 1, touchAction: "none",
                }}
              >
                <PixelSprite rows={item.art} scale={2} />
                <span className="text-[9px] leading-tight text-center" style={{ color: "var(--fg)" }}>{item.name}</span>
              </div>
            ))}
          </div>
          <p className="text-xs mt-3" style={{ color: "var(--fg-muted)", minHeight: "2.4em" }}>{info}</p>
        </div>
      </div>

      {drag?.moved && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed", left: drag.x - 24, top: drag.y - 24, width: 48, height: 48, pointerEvents: "none", zIndex: 60,
            filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.35))",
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
          <p className="text-[10px] mb-3" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>
            BRACKET REBONDED · {mistakes === 0 ? "FLAWLESS" : `${mistakes} MISTAKE${mistakes > 1 ? "S" : ""}`}
          </p>
          <p className="text-sm mb-6" style={{ color: "var(--fg)", maxWidth: 460 }}>
            One bracket: nine steps, eight tools, and timing that matters. An office does this all day, mostly from memory. That&apos;s when I started wondering how a system could do it better.
          </p>
          <button
            onClick={onComplete}
            className="px-6 py-3 transition-opacity hover:opacity-80"
            style={{ fontFamily: "var(--font-pixel)", fontSize: 10, background: accentColor, color: "var(--bg)", border: "3px solid #141318", cursor: "pointer" }}
          >
            CONTINUE &gt;
          </button>
        </div>
      )}
    </GameShell>
  );
}
