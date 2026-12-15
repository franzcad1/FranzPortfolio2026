"use client";
import { useEffect, useRef, useState } from "react";
import { GameShell, type GameProps } from "./GameShell";
import { PixelSprite } from "./PixelSprite";
import { RoomBackdrop } from "./RoomBackdrop";
import { useDrag } from "./useDrag";
import { PackScene, VH, VW, slotCenter, type CloseStage, type SceneBubble } from "./PackScene";
import { CheckInScene } from "./CheckInScene";
import { PlaneScene } from "./PlaneScene";
import { ItemDresser } from "./ItemDresser";
import { PACK_ITEMS, packById } from "./packArt";

type Beat = "pack" | "checkin" | "boarding";

const LIMIT = 23;
const MAX_CLOSE = 27;
const FLIGHT_MS = 620;

// A 2:1 panorama: as wide as the screen allows, and no taller than fits above the dresser.
const WIDTH = "min(100%, calc((100svh - 290px) * 2), 1120px)";

const BEATS: Record<Beat, { title: string; hint: string }> = {
  pack: { title: "PACK YOUR SUITCASE", hint: "Your last night at home. The airline limit is 23 kg and the zipper gives out at 27. Click or drag things in, then pull the zipper." },
  checkin: { title: "AIRPORT CHECK-IN", hint: "Over 23 kg? Click or drag things onto the trolley to leave them behind." },
  boarding: { title: "TAKEOFF", hint: "One-way ticket. Seat 14A. No turning back." },
};

const QUEUE_LINES = ["Come on, I have a flight!", "Some of us have planes to catch!", "Just take something out already!", "Seriously?"];

const FLY_CSS = `
@keyframes lh-pulse {
  0%, 100% { box-shadow: 0 0 0 2px rgba(255,255,255,0.15), 0 0 12px var(--glow), 0 6px 0 rgba(0,0,0,0.4); transform: scale(1); }
  50% { box-shadow: 0 0 0 2px #fff, 0 0 34px var(--glow), 0 6px 0 rgba(0,0,0,0.4); transform: scale(1.06); }
}
@keyframes lh-fly {
  0% { transform: translate(var(--fx), var(--fy)) scale(1) rotate(0deg); }
  50% { transform: translate(var(--mx), var(--my)) scale(1.15) rotate(12deg); }
  100% { transform: translate(var(--tx), var(--ty)) scale(var(--es)) rotate(0deg); }
}
`;

interface Flight { id: string; key: number; fx: number; fy: number; tx: number; ty: number; size: number; es: number }

export function LeaveHomeGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [beat, setBeat] = useState<Beat>("pack");
  const [packed, setPacked] = useState<string[]>([]);
  const [closeStage, setCloseStage] = useState<CloseStage>("open");
  const [momBubble, setMomBubble] = useState<SceneBubble | null>({ text: "Drag things into the suitcase. I'll tell you what I think.", bad: false, key: 0 });
  const [lastId, setLastId] = useState<string | null>(null);
  const [lastKey, setLastKey] = useState(0);
  const [shown, setShown] = useState(0);
  const [weighing, setWeighing] = useState(false);
  const [agentLine, setAgentLine] = useState("");
  const [agentKey, setAgentKey] = useState(0);
  const [queueBubble, setQueueBubble] = useState<{ text: string; key: number } | null>(null);
  const [approved, setApproved] = useState(false);
  const [settleKey, setSettleKey] = useState(0);
  const [binFlash, setBinFlash] = useState(false);
  const [finished, setFinished] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const rectsRef = useRef<Record<string, DOMRect>>({});
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const counter = useRef<ReturnType<typeof setInterval> | null>(null);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  useEffect(() => {
    const t = timers.current;
    const first = setTimeout(() => setMomBubble((b) => (b && b.key === 0 ? null : b)), 5500);
    return () => {
      clearTimeout(first);
      t.forEach(clearTimeout);
      if (counter.current) clearInterval(counter.current);
    };
  }, []);

  // The boarding scene plays for a few seconds, then the result shows.
  useEffect(() => {
    if (beat !== "boarding") return;
    const id = setTimeout(() => setFinished(true), 5200);
    return () => clearTimeout(id);
  }, [beat]);

  const weight = packed.reduce((sum, id) => sum + packById[id].kg, 0);
  const tier: 0 | 1 | 2 = weight > MAX_CLOSE ? 2 : weight > LIMIT ? 1 : 0;

  const momSay = (text: string, bad = false) => {
    const key = Date.now();
    setMomBubble({ text, bad, key });
    later(() => setMomBubble((b) => (b && b.key === key ? null : b)), 4200);
  };
  const agentSay = (text: string) => {
    setAgentLine(text);
    setAgentKey((k) => k + 1);
  };
  const queueSay = (text: string) => {
    const key = Date.now();
    setQueueBubble({ text, key });
    later(() => setQueueBubble((b) => (b && b.key === key ? null : b)), 3200);
  };

  const animateTo = (target: number, from: number, done?: () => void) => {
    if (counter.current) clearInterval(counter.current);
    setWeighing(true);
    let i = 0;
    counter.current = setInterval(() => {
      i++;
      setShown(from + (target - from) * (i / 24));
      if (i >= 24) {
        if (counter.current) clearInterval(counter.current);
        setShown(target);
        setWeighing(false);
        done?.();
      }
    }, 40);
  };

  const settle = (w: number) => {
    if (w <= LIMIT) {
      setApproved(true);
      agentSay("Perfect, you're under the limit. Gate 12. Safe flight!");
      queueSay("Finally!");
      later(() => setBeat("boarding"), 2600);
    } else {
      agentSay(`That's ${(w - LIMIT).toFixed(1)} kg over. Take something out, or it's a very big fee.`);
      queueSay(QUEUE_LINES[Math.floor((w * 10) % QUEUE_LINES.length)]);
    }
  };

  const placeItem = (id: string, from?: DOMRect) => {
    if (beat !== "pack" || closeStage !== "open" || packed.includes(id) || flight) return;
    const commit = () => {
      setPacked((p) => (p.includes(id) ? p : [...p, id]));
      setLastId(id);
      setLastKey((k) => k + 1);
      momSay(packById[id].mom);
      setFlight(null);
    };
    const sr = stageRef.current?.getBoundingClientRect();
    if (from && sr) {
      const [sx, sy] = slotCenter(packed.length);
      const size = from.width;
      const tx = sr.left + (sx / VW) * sr.width - size / 2;
      const ty = sr.top + (sy / VH) * sr.height - size / 2;
      setFlight({ id, key: Date.now(), fx: from.left, fy: from.top, tx, ty, size, es: ((16 * sr.width) / VW) / size });
      later(commit, FLIGHT_MS);
    } else {
      commit();
    }
  };

  const unpack = (id: string) => {
    if (beat !== "pack" || closeStage !== "open") return;
    setPacked((p) => p.filter((x) => x !== id));
    momSay(`Putting the ${packById[id].name.toLowerCase()} back? OK.`);
  };

  const closeBag = () => {
    if (closeStage !== "open" || beat !== "pack" || flight) return;
    if (packed.length === 0) {
      momSay("The suitcase is empty! Pack something first.", true);
      return;
    }
    if (weight > MAX_CLOSE) {
      momSay(`It won't close! That's ${(weight - MAX_CLOSE).toFixed(1)} kg too much for the zipper.`, true);
      return;
    }
    setCloseStage("lid");
    later(() => setCloseStage("sit"), 600);
    later(() => {
      setBeat("checkin");
      setSettleKey((k) => k + 1);
      setShown(0);
      agentSay("Let's see how heavy that is.");
      animateTo(weight, 0, () => settle(weight));
    }, 2400);
  };

  const leaveBehind = (id: string) => {
    if (beat !== "checkin" || approved || weighing || !packed.includes(id)) return;
    const next = packed.filter((p) => p !== id);
    const nw = next.reduce((sum, p) => sum + packById[p].kg, 0);
    setPacked(next);
    setBinFlash(true);
    later(() => setBinFlash(false), 300);
    agentSay(packById[id].left);
    animateTo(nw, shown, () => settle(nw));
  };

  const { drag, startDrag } = useDrag<{ id: string }>(
    (p, target) => {
      setHoverId(null);
      if (beat === "pack" && target === "bag") placeItem(p.id);
      else if (beat === "checkin" && target === "leave") leaveBehind(p.id);
    },
    (p) => {
      if (beat === "pack") {
        if (packed.includes(p.id)) unpack(p.id);
        else placeItem(p.id, rectsRef.current[p.id]);
      } else if (beat === "checkin") {
        leaveBehind(p.id);
      }
    },
  );

  const onDown = (e: React.PointerEvent, id: string) => {
    rectsRef.current[id] = (e.currentTarget as HTMLElement).getBoundingClientRect();
    startDrag(e, { id });
  };

  const movingId = drag?.moved ? drag.payload.id : null;
  const meta = BEATS[beat];
  const stayedHome = PACK_ITEMS.filter((i) => !packed.includes(i.id)).map((i) => i.name);
  const px = { fontFamily: "var(--font-pixel)" } as const;
  const glow = `drop-shadow(0 0 3px ${accentColor}) drop-shadow(0 0 12px ${accentColor})`;

  return (
    <GameShell
      title={`LEVEL 1: ${meta.title}`}
      instructions={meta.hint}
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
      backdrop={<RoomBackdrop />}
      contentWidth={WIDTH}
    >
      <style>{FLY_CSS}</style>
      <div className="select-none flex flex-col items-center" style={{ width: WIDTH }}>
        <div
          ref={stageRef}
          data-drop={beat === "pack" ? "bag" : undefined}
          className="relative w-full overflow-hidden"
          style={{
            aspectRatio: "160 / 80",
            border: `5px solid ${drag?.target === "bag" ? accentColor : "#141318"}`,
            borderRadius: 6,
            boxShadow: `0 0 0 3px ${accentColor}55, 0 0 70px ${accentColor}33, 0 30px 50px rgba(0,0,0,0.6)`,
            background: "#241c2e",
          }}
        >
          {beat === "pack" && (
            <PackScene
              packed={packed}
              lastId={lastId}
              lastKey={lastKey}
              hiddenId={null}
              weight={weight}
              tier={tier}
              closeStage={closeStage}
              bubble={momBubble}
              accent={accentColor}
              onZip={closeBag}
            />
          )}
          {beat === "checkin" && (
            <CheckInScene
              shown={shown}
              limit={LIMIT}
              overweight={!weighing && shown > LIMIT}
              approved={approved}
              packed={packed}
              binOver={drag?.target === "leave"}
              binFlash={binFlash}
              settleKey={settleKey}
              agentLine={agentLine}
              agentKey={agentKey}
              queueBubble={queueBubble}
            />
          )}
          {beat === "boarding" && <PlaneScene />}
          {beat === "pack" && drag?.moved && drag.target === "bag" && <div className="absolute inset-0 pointer-events-none" style={{ background: `${accentColor}22` }} />}
          <span className="absolute left-2 top-2 text-[8px] px-1.5 py-0.5" style={{ ...px, color: accentColor, background: "rgba(0,0,0,0.65)", zIndex: 6 }}>
            {beat === "pack" ? "YOUR ROOM · LAST NIGHT" : beat === "checkin" ? "NAIA · CHECK-IN" : "SEAT 14A"}
          </span>
        </div>
      </div>

      {beat !== "boarding" && (
        <ItemDresser
          mode={beat === "pack" ? "pack" : "unpack"}
          packed={packed}
          movingId={movingId}
          hoverId={hoverId}
          flyingId={flight?.id ?? null}
          accent={accentColor}
          setHoverId={setHoverId}
          onDown={onDown}
          action={
            beat === "pack" && closeStage === "open" && packed.length > 0 && !flight ? (
              <button
                onClick={closeBag}
                style={{
                  cursor: "pointer", ...px, fontSize: 11, padding: "12px 18px", whiteSpace: "nowrap",
                  color: tier === 2 ? "#fff" : "var(--bg)", background: tier === 2 ? "#e04070" : accentColor, border: "3px solid #141318",
                  animation: "lh-pulse 1.3s ease-in-out infinite", ["--glow" as string]: tier === 2 ? "#e04070" : accentColor,
                }}
              >
                {tier === 2 ? "TOO FULL: TAKE SOMETHING OUT" : "ZIP IT UP ▶"}
              </button>
            ) : undefined
          }
        />
      )}

      {flight && (
        <div
          key={flight.key}
          aria-hidden="true"
          style={{
            position: "fixed", left: 0, top: 0, width: flight.size, height: flight.size, pointerEvents: "none", zIndex: 70,
            transformOrigin: "50% 50%", animation: `lh-fly ${FLIGHT_MS}ms ease-in-out forwards`,
            filter: glow,
            ["--fx" as string]: `${flight.fx}px`, ["--fy" as string]: `${flight.fy}px`,
            ["--tx" as string]: `${flight.tx}px`, ["--ty" as string]: `${flight.ty}px`,
            ["--mx" as string]: `${(flight.fx + flight.tx) / 2}px`, ["--my" as string]: `${Math.min(flight.fy, flight.ty) - 90}px`,
            ["--es" as string]: `${flight.es}`,
          }}
        >
          <PixelSprite rows={packById[flight.id].art} />
        </div>
      )}

      {drag?.moved && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed", left: drag.x - 28, top: drag.y - 28, width: 56, height: 56, pointerEvents: "none", zIndex: 60,
            filter: `${glow} drop-shadow(0 10px 0 rgba(0,0,0,0.35))`,
          }}
        >
          <PixelSprite rows={packById[drag.payload.id].art} />
        </div>
      )}

      {finished && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center" style={{ background: "rgba(5,5,12,0.96)" }}>
          <p className="text-[10px] mb-3" style={{ ...px, color: accentColor }}>
            {packed.length} THINGS · {weight.toFixed(1)} KG
          </p>
          <p className="text-sm mb-2" style={{ color: "var(--fg)", maxWidth: 460 }}>
            {stayedHome.length ? `Stayed home: ${stayedHome.join(", ")}.` : "You brought everything."}
          </p>
          <p className="text-sm mb-6" style={{ color: "var(--fg)", maxWidth: 460 }}>
            {stayedHome.length
              ? "You couldn't bring everything. You brought enough to start building."
              : "Somehow it all fit. Now go build something."}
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
