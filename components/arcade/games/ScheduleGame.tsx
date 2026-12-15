"use client";
import { useEffect, useRef, useState } from "react";
import { GameShell, type GameProps } from "./GameShell";
import { PixelSprite } from "./PixelSprite";
import { ClinicScene } from "./ClinicScene";
import { useDrag } from "./useDrag";
import { PATIENTS, SLOT_LABELS, patientById } from "./clinicArt";

const OPEN_FIRST_MS = 900;
const OPEN_EVERY_MS = 1500;

export function ScheduleGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [placed, setPlaced] = useState<Record<string, number>>({});
  const [line, setLine] = useState({ who: "FRONT DESK", text: "Four patients called this morning. Drag each one onto the time that fits their life." });
  const [mistakes, setMistakes] = useState(0);
  const [stomp, setStomp] = useState<{ id: string; key: number } | null>(null);
  const [flashSlot, setFlashSlot] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [sunGo, setSunGo] = useState(false);
  const [opened, setOpened] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const runTheDay = () => {
    setPlaying(true);
    setLine({ who: "FRONT DESK", text: "Everyone's booked. Here's how the day goes..." });
    later(() => setSunGo(true), 80);
    for (let i = 0; i < SLOT_LABELS.length; i++) {
      later(() => setOpened((o) => [...o, i]), OPEN_FIRST_MS + i * OPEN_EVERY_MS);
    }
    later(() => setFinished(true), OPEN_FIRST_MS + SLOT_LABELS.length * OPEN_EVERY_MS + 900);
  };

  const { drag, startDrag } = useDrag<{ id: string }>((p, target) => {
    if (!target?.startsWith("slot:") || placed[p.id] !== undefined || playing) return;
    const slot = Number(target.split(":")[1]);
    const patient = patientById[p.id];
    if (Object.values(placed).includes(slot)) return;
    if (patient.slot === slot) {
      const next = { ...placed, [p.id]: slot };
      setPlaced(next);
      setLine({ who: patient.name.toUpperCase(), text: patient.happy });
      if (Object.keys(next).length === PATIENTS.length) later(runTheDay, 1500);
    } else {
      setMistakes((m) => m + 1);
      setStomp({ id: p.id, key: Date.now() });
      setFlashSlot(slot);
      later(() => setFlashSlot(null), 350);
      setLine({ who: patient.name.toUpperCase(), text: patient.wrong[slot] });
    }
  });

  const peek = (id: string) => {
    const p = patientById[id];
    setLine({ who: p.name.toUpperCase(), text: p.note });
  };

  const onDown = (e: React.PointerEvent, id: string) => {
    peek(id);
    startDrag(e, { id });
  };

  const movingId = drag?.moved ? drag.payload.id : null;
  const overSlot = drag?.moved && drag.target?.startsWith("slot:") ? Number(drag.target.split(":")[1]) : null;
  const panel: React.CSSProperties = {
    background: "rgba(10,10,18,0.88)",
    border: "3px solid #141318",
    boxShadow: `inset 0 0 0 2px ${accentColor}66`,
  };

  return (
    <GameShell
      title="LEVEL 4: THE FRONT DESK"
      instructions="Drag each patient onto the door of the time that works for them. Mind what they tell you."
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
    >
      <div className="w-full select-none flex flex-col md:flex-row gap-3 items-start" style={{ maxWidth: 640 }}>
        <div className="w-full md:w-[340px] shrink-0">
          <div
            style={{
              aspectRatio: "96 / 64",
              border: "4px solid #141318",
              boxShadow: `0 0 0 2px ${accentColor}55, 0 6px 0 rgba(0,0,0,0.4)`,
              background: "#2f4552",
            }}
          >
            <ClinicScene
              placed={placed}
              movingId={movingId}
              overSlot={overSlot}
              flashSlot={flashSlot}
              stomp={stomp}
              opened={opened}
              playing={playing}
              sunGo={sunGo}
              accent={accentColor}
              onDown={onDown}
            />
          </div>
          <p className="text-[9px] mt-3" style={{ fontFamily: "var(--font-pixel)", color: accentColor, textShadow: "0 1px 0 #000" }}>
            BOOKED {Object.keys(placed).length}/{PATIENTS.length} · MISTAKES {mistakes}
          </p>
        </div>

        <div className="flex-1 w-full min-w-0 rounded p-3" style={panel}>
          <div className="flex items-end gap-3 mb-3">
            <div className="flex flex-col items-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sprites/Level4Idle.gif" alt="" aria-hidden="true" style={{ height: 80, imageRendering: "pixelated" }} />
              <span className="text-[8px] mt-1" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>YOU</span>
            </div>
            <div className="flex-1 rounded p-2" style={{ background: "rgba(255,255,255,0.08)", border: "2px solid #141318", minHeight: 64 }}>
              <p className="text-[8px] mb-1" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>{line.who}</p>
              <p className="text-sm" style={{ color: "var(--fg)" }}>&ldquo;{line.text}&rdquo;</p>
            </div>
          </div>

          <p className="text-[9px] mb-2" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>PATIENT FILES</p>
          <div className="flex flex-col gap-2">
            {PATIENTS.map((p) => {
              const slot = placed[p.id];
              const done = slot !== undefined;
              return (
                <div
                  key={p.id}
                  onPointerDown={(e) => { if (!done && !playing) onDown(e, p.id); else peek(p.id); }}
                  className="flex items-center gap-3 p-2"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `2px solid ${done ? "#5cc060" : "#141318"}`,
                    cursor: done || playing ? "default" : "grab",
                    opacity: movingId === p.id ? 0.3 : done ? 0.6 : 1,
                    touchAction: "none",
                  }}
                >
                  <PixelSprite rows={p.art} scale={3} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold" style={{ color: "var(--fg)" }}>
                      {p.name}
                      {done && <span className="text-[9px] ml-2" style={{ fontFamily: "var(--font-pixel)", color: "#5cc060" }}>{SLOT_LABELS[slot]}</span>}
                    </p>
                    <p className="text-xs" style={{ color: "var(--fg-muted)" }}>{p.note}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {drag?.moved && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed", left: drag.x - 28, top: drag.y - 28, width: 56, height: 56, pointerEvents: "none", zIndex: 60,
            filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.35))",
          }}
        >
          <PixelSprite rows={patientById[drag.payload.id].art} />
        </div>
      )}

      {finished && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center" style={{ background: "rgba(5,5,12,0.92)" }}>
          <div className="flex gap-3 mb-4">
            {PATIENTS.map((p) => <PixelSprite key={p.id} rows={p.art} scale={4} />)}
          </div>
          <p className="text-[10px] mb-3" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>
            DAY BOOKED · {mistakes === 0 ? "NO DOUBLE-BOOKINGS" : `${mistakes} AWKWARD PHONE CALL${mistakes > 1 ? "S" : ""}`}
          </p>
          <p className="text-sm mb-6" style={{ color: "var(--fg)", maxWidth: 460 }}>
            Four patients, one day, everyone happy. A real clinic does this all day, by phone and by hand. That&apos;s when I started wondering how much of it could run itself.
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
