"use client";
import { useEffect, useRef, useState } from "react";
import { GameShell, type GameProps } from "./GameShell";
import { PixelSprite } from "./PixelSprite";
import { ClinicScene, type Bubble } from "./ClinicScene";
import { FrontDesk } from "./FrontDesk";
import { useDrag } from "./useDrag";
import { PATIENTS, SLOT_LABELS, patientById } from "./clinicArt";

const OPEN_FIRST_MS = 900;
const OPEN_EVERY_MS = 1500;

// The hallway is a 2:1 panorama: as wide as the screen allows, and no taller than fits above the desk.
const WIDTH = "min(100%, calc((100svh - 290px) * 2), 1120px)";
const INSTRUCTIONS = "Drag a patient file onto the door of the time that fits them, or click a file and then a door.";

export function ScheduleGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [placed, setPlaced] = useState<Record<string, number>>({});
  const [line, setLine] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [stomp, setStomp] = useState<{ id: string; key: number } | null>(null);
  const [flashSlot, setFlashSlot] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [sunGo, setSunGo] = useState(false);
  const [opened, setOpened] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const showBubble = (id: string, text: string, bad: boolean) => {
    const key = Date.now();
    setBubble({ id, text, bad, key });
    later(() => setBubble((b) => (b && b.key === key ? null : b)), 3400);
  };

  const runTheDay = () => {
    setPlaying(true);
    setLine("Everyone's booked. Here's how the day goes...");
    later(() => setSunGo(true), 80);
    for (let i = 0; i < SLOT_LABELS.length; i++) {
      later(() => setOpened((o) => [...o, i]), OPEN_FIRST_MS + i * OPEN_EVERY_MS);
    }
    later(() => setFinished(true), OPEN_FIRST_MS + SLOT_LABELS.length * OPEN_EVERY_MS + 900);
  };

  const book = (id: string, slot: number) => {
    setSelected(null);
    if (placed[id] !== undefined || playing) return;
    if (Object.values(placed).includes(slot)) return;
    const patient = patientById[id];
    if (patient.slot === slot) {
      const next = { ...placed, [id]: slot };
      setPlaced(next);
      showBubble(id, patient.happy, false);
      setLine(`${patient.name} is booked for ${SLOT_LABELS[slot]}.`);
      if (Object.keys(next).length === PATIENTS.length) later(runTheDay, 2400);
    } else {
      setMistakes((m) => m + 1);
      setStomp({ id, key: Date.now() });
      setFlashSlot(slot);
      later(() => setFlashSlot(null), 350);
      showBubble(id, patient.wrong[slot], true);
    }
  };

  const { drag, startDrag } = useDrag<{ id: string }>(
    (p, target) => {
      setHoverId(null);
      if (target?.startsWith("slot:")) book(p.id, Number(target.split(":")[1]));
    },
    (p) => {
      if (placed[p.id] !== undefined || playing) return;
      setSelected((s) => (s === p.id ? null : p.id));
      showBubble(p.id, patientById[p.id].note, false);
    },
  );

  const onDown = (e: React.PointerEvent, id: string) => {
    if (!playing) startDrag(e, { id });
  };

  const movingId = drag?.moved ? drag.payload.id : null;
  const overSlot = drag?.moved && drag.target?.startsWith("slot:") ? Number(drag.target.split(":")[1]) : null;
  const px = { fontFamily: "var(--font-pixel)" } as const;

  return (
    <GameShell
      title="LEVEL 4: THE FRONT DESK"
      instructions={line || INSTRUCTIONS}
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
      contentWidth={WIDTH}
    >
      <div className="select-none flex flex-col items-center" style={{ width: WIDTH }}>
        <div
          className="relative w-full"
          style={{
            aspectRatio: "160 / 80",
            border: "5px solid #141318",
            borderRadius: 6,
            boxShadow: `0 0 0 3px ${accentColor}55, 0 0 70px ${accentColor}33, 0 30px 50px rgba(0,0,0,0.6)`,
            background: "#2f4552",
            overflow: "visible",
          }}
        >
          <ClinicScene
            placed={placed}
            movingId={movingId}
            selectedId={selected}
            overSlot={overSlot}
            flashSlot={flashSlot}
            stomp={stomp}
            opened={opened}
            playing={playing}
            sunGo={sunGo}
            accent={accentColor}
            bubble={bubble}
            onDown={onDown}
            onDoor={(slot) => { if (selected) book(selected, slot); }}
          />
          <span className="absolute right-2 top-2 text-[8px] px-1.5 py-0.5" style={{ ...px, color: "#fff", background: "rgba(0,0,0,0.65)" }}>
            BOOKED {Object.keys(placed).length}/{PATIENTS.length} · AWKWARD CALLS {mistakes}
          </span>
          <span className="absolute left-2 bottom-2 text-[8px] px-1.5 py-0.5" style={{ ...px, color: "var(--fg-muted)", background: "rgba(0,0,0,0.65)" }}>
            WAITING ROOM
          </span>
        </div>
      </div>

      <FrontDesk placed={placed} movingId={movingId} selectedId={selected} hoverId={hoverId} accent={accentColor} setHoverId={setHoverId} onDown={onDown} />

      {drag?.moved && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed", left: drag.x - 30, top: drag.y - 30, width: 60, height: 60, pointerEvents: "none", zIndex: 60,
            filter: `drop-shadow(0 0 4px ${accentColor}) drop-shadow(0 10px 0 rgba(0,0,0,0.35))`,
          }}
        >
          <PixelSprite rows={patientById[drag.payload.id].art} />
        </div>
      )}

      {finished && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center" style={{ background: "rgba(5,5,12,0.94)" }}>
          <div className="flex gap-3 mb-4">
            {PATIENTS.map((p) => <PixelSprite key={p.id} rows={p.art} scale={4} />)}
          </div>
          <p className="text-[10px] mb-3" style={{ ...px, color: accentColor }}>
            DAY BOOKED · {mistakes === 0 ? "NO DOUBLE-BOOKINGS" : `${mistakes} AWKWARD PHONE CALL${mistakes > 1 ? "S" : ""}`}
          </p>
          <p className="text-sm mb-6" style={{ color: "var(--fg)", maxWidth: 460 }}>
            Four patients, one day, everyone happy. A real clinic does this all day, by phone and by hand. That&apos;s when I started wondering how much of it could run itself.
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
