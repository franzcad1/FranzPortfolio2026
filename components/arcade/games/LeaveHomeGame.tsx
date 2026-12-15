"use client";
import { useEffect, useRef, useState } from "react";
import { GameShell, type GameProps } from "./GameShell";
import { PixelSprite } from "./PixelSprite";
import { RoomBackdrop } from "./RoomBackdrop";
import { useDrag } from "./useDrag";
import { PackScene, type CloseStage } from "./PackScene";
import { CheckInScene } from "./CheckInScene";
import { PlaneScene } from "./PlaneScene";
import { AGENT, MOM, PACK_ITEMS, packById } from "./packArt";

type Beat = "pack" | "checkin" | "boarding";

const LIMIT = 23;
const MAX_CLOSE = 27;
const BAR_MAX = 32;

const BEATS: Record<Beat, { title: string; hint: string }> = {
  pack: { title: "PACK YOUR SUITCASE", hint: "It's your last night at home. Drag what matters into the suitcase. Mom has opinions. Tap a packed item to take it back out." },
  checkin: { title: "AIRPORT CHECK-IN", hint: "The airline limit is 23 kg. If you're over, drag things to the Leave Behind bin." },
  boarding: { title: "TAKEOFF", hint: "" },
};

export function LeaveHomeGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [beat, setBeat] = useState<Beat>("pack");
  const [packed, setPacked] = useState<string[]>([]);
  const [closeStage, setCloseStage] = useState<CloseStage>("open");
  const [momLine, setMomLine] = useState("Drag things into the suitcase. I'll tell you what I think.");
  const [momKey, setMomKey] = useState(0);
  const [lastId, setLastId] = useState<string | null>(null);
  const [lastKey, setLastKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [info, setInfo] = useState("Tap or hover an item to remember why it matters.");
  const [shown, setShown] = useState(0);
  const [weighing, setWeighing] = useState(false);
  const [agentLine, setAgentLine] = useState("");
  const [approved, setApproved] = useState(false);
  const [settleKey, setSettleKey] = useState(0);
  const [binFlash, setBinFlash] = useState(0);
  const [finished, setFinished] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const counter = useRef<ReturnType<typeof setInterval> | null>(null);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => {
    const t = timers.current;
    return () => {
      t.forEach(clearTimeout);
      if (counter.current) clearInterval(counter.current);
    };
  }, []);

  // The boarding scene plays for a few seconds, then the result shows.
  useEffect(() => {
    if (beat !== "boarding") return;
    const id = setTimeout(() => setFinished(true), 3800);
    return () => clearTimeout(id);
  }, [beat]);

  const weight = packed.reduce((sum, id) => sum + packById[id].kg, 0);
  const tier: 0 | 1 | 2 = weight > MAX_CLOSE ? 2 : weight > LIMIT ? 1 : 0;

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
      setAgentLine("Perfect, you're under the limit. Gate 12. Safe flight!");
      later(() => setBeat("boarding"), 2200);
    } else {
      setAgentLine(`That's ${(w - LIMIT).toFixed(1)} kg over. Take something out, or it's a very big fee.`);
    }
  };

  const closeBag = () => {
    if (closeStage !== "open") return;
    if (packed.length === 0) {
      setMomLine("The suitcase is empty! Pack something first.");
      setMomKey((k) => k + 1);
      return;
    }
    if (weight > MAX_CLOSE) {
      setShakeKey((k) => k + 1);
      setMomLine(`It won't close! That's ${(weight - MAX_CLOSE).toFixed(1)} kg too much for the zipper.`);
      setMomKey((k) => k + 1);
      return;
    }
    setCloseStage("lid");
    later(() => setCloseStage("sit"), 600);
    later(() => {
      setBeat("checkin");
      setSettleKey((k) => k + 1);
      setShown(0);
      setAgentLine("Let's see how heavy that is.");
      animateTo(weight, 0, () => settle(weight));
    }, 2400);
  };

  const leaveBehind = (id: string) => {
    if (approved || weighing || !packed.includes(id)) return;
    const next = packed.filter((p) => p !== id);
    const nw = next.reduce((sum, p) => sum + packById[p].kg, 0);
    setPacked(next);
    setBinFlash((n) => n + 1);
    setTimeout(() => setBinFlash(0), 300);
    setAgentLine(packById[id].left);
    animateTo(nw, shown, () => settle(nw));
  };

  const { drag, startDrag } = useDrag<{ id: string }>(
    (p, target) => {
      if (beat === "pack" && closeStage === "open") {
        if (target !== "bag" || packed.includes(p.id)) return;
        setPacked((prev) => [...prev, p.id]);
        setLastId(p.id);
        setLastKey((k) => k + 1);
        setMomLine(packById[p.id].mom);
        setMomKey((k) => k + 1);
      } else if (beat === "checkin" && target === "leave") {
        leaveBehind(p.id);
      }
    },
    (p) => {
      if (beat === "pack" && closeStage === "open" && packed.includes(p.id)) {
        setPacked((prev) => prev.filter((x) => x !== p.id));
        setMomLine(`Putting the ${packById[p.id].name.toLowerCase()} back? OK.`);
        setMomKey((k) => k + 1);
      } else if (beat === "checkin") {
        leaveBehind(p.id);
      }
    },
  );

  const panel: React.CSSProperties = {
    background: "rgba(10,10,18,0.88)",
    border: "3px solid #141318",
    boxShadow: `inset 0 0 0 2px ${accentColor}66`,
  };
  const label = (text: string) => (
    <p className="text-[9px] mb-2" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>{text}</p>
  );

  const hover = (id: string) => ({
    onPointerDown: (e: React.PointerEvent) => {
      setInfo(`${packById[id].name}: ${packById[id].memory}`);
      startDrag(e, { id });
    },
    onPointerEnter: () => { if (!drag) setInfo(`${packById[id].name}: ${packById[id].memory}`); },
  });

  const movingId = drag?.moved ? drag.payload.id : null;
  const chip = (id: string, dim = false, mark = false) => (
    <div
      key={id}
      {...hover(id)}
      className="relative flex flex-col items-center gap-1 p-1"
      style={{
        width: 70, background: "rgba(255,255,255,0.05)", border: "2px solid #141318",
        cursor: "grab", opacity: movingId === id ? 0.3 : dim ? 0.35 : 1, touchAction: "none",
      }}
    >
      <PixelSprite rows={packById[id].art} scale={2} />
      <span className="text-[9px] leading-tight text-center" style={{ color: "var(--fg)" }}>{packById[id].name}</span>
      <span className="text-[8px]" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>{packById[id].kg}kg</span>
      {mark && <span className="absolute top-0 right-1 text-xs" style={{ color: "#5cc060" }}>✓</span>}
    </div>
  );

  const meta = BEATS[beat];
  const stayedHome = PACK_ITEMS.filter((i) => !packed.includes(i.id)).map((i) => i.name);

  return (
    <GameShell
      title={`LEVEL 1: ${meta.title}`}
      instructions={meta.hint}
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
      backdrop={<RoomBackdrop />}
    >
      <div className="w-full select-none flex flex-col md:flex-row gap-3 items-start" style={{ maxWidth: 640 }}>
        {/* Stage */}
        <div className="w-full md:w-[340px] shrink-0">
          <div
            data-drop={beat === "pack" ? "bag" : undefined}
            className="relative overflow-hidden"
            style={{
              aspectRatio: "96 / 64",
              border: `4px solid ${drag?.target === "bag" ? accentColor : "#141318"}`,
              boxShadow: `0 0 0 2px ${accentColor}55, 0 6px 0 rgba(0,0,0,0.4)`,
              background: "#2a2236",
            }}
          >
            {beat === "pack" && (
              <PackScene packed={packed} lastId={lastId} lastKey={lastKey} tier={tier} closeStage={closeStage} momKey={momKey} shakeKey={shakeKey} />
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
              />
            )}
            {beat === "boarding" && <PlaneScene />}
            {beat === "pack" && drag?.moved && <div className="absolute inset-0 pointer-events-none" style={{ background: drag.target === "bag" ? `${accentColor}22` : "transparent" }} />}
          </div>
          <p className="text-[9px] mt-3" style={{ fontFamily: "var(--font-pixel)", color: accentColor, textShadow: "0 1px 0 #000" }}>
            {beat === "pack" ? "YOUR ROOM · LAST NIGHT" : beat === "checkin" ? "NAIA · CHECK-IN" : "SEAT 14A"}
          </p>
        </div>

        {/* Panel */}
        <div className="flex-1 w-full min-w-0 rounded p-3" style={panel}>
          {beat === "pack" && (
            <>
              <div className="flex items-end gap-3 mb-3">
                <div className="flex flex-col items-center shrink-0">
                  <PixelSprite rows={MOM} scale={4} />
                  <span className="text-[8px] mt-1" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>MOM</span>
                </div>
                <div className="flex-1 rounded p-2" style={{ background: "rgba(255,255,255,0.08)", border: "2px solid #141318", minHeight: 56 }}>
                  <p className="text-sm" style={{ color: "var(--fg)" }}>&ldquo;{momLine}&rdquo;</p>
                </div>
              </div>

              <div className="mb-3">
                <div className="flex justify-between mb-1">
                  <span className="text-[8px]" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>WEIGHT</span>
                  <span className="text-[8px]" style={{ fontFamily: "var(--font-pixel)", color: tier === 2 ? "#ff4a4a" : tier === 1 ? "#f0c04a" : "#5cc060" }}>
                    {weight.toFixed(1)} KG
                  </span>
                </div>
                <div className="relative h-3 flex" style={{ border: "2px solid #141318", background: "rgba(255,255,255,0.08)" }}>
                  <div style={{ width: `${(LIMIT / BAR_MAX) * 100}%`, background: "rgba(92,192,96,0.25)" }} />
                  <div style={{ width: `${((MAX_CLOSE - LIMIT) / BAR_MAX) * 100}%`, background: "rgba(240,192,74,0.3)" }} />
                  <div style={{ flex: 1, background: "rgba(255,74,74,0.3)" }} />
                  <div
                    className="absolute inset-y-0 left-0"
                    style={{
                      width: `${Math.min(100, (weight / BAR_MAX) * 100)}%`,
                      background: tier === 2 ? "#ff4a4a" : tier === 1 ? "#f0c04a" : "#5cc060",
                      transition: "width 0.4s ease-out",
                    }}
                  />
                </div>
                <div className="flex text-[8px] mt-1" style={{ color: "var(--fg-muted)" }}>
                  <span style={{ width: `${(LIMIT / BAR_MAX) * 100}%` }}>OK</span>
                  <span style={{ width: `${((MAX_CLOSE - LIMIT) / BAR_MAX) * 100}%` }}>FEE</span>
                  <span>WON&apos;T ZIP</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {PACK_ITEMS.map((i) => chip(i.id, packed.includes(i.id), packed.includes(i.id)))}
              </div>

              <button
                onClick={closeBag}
                disabled={closeStage !== "open"}
                className="px-3 py-2 mb-2"
                style={{ fontFamily: "var(--font-pixel)", fontSize: 8, color: "var(--bg)", background: accentColor, border: "2px solid #141318", cursor: "pointer", opacity: closeStage !== "open" ? 0.5 : 1 }}
              >
                CLOSE THE SUITCASE
              </button>
              <p className="text-xs" style={{ color: "var(--fg-muted)", minHeight: "2.4em" }}>{info}</p>
            </>
          )}

          {beat === "checkin" && (
            <>
              <div className="flex items-end gap-3 mb-3">
                <div className="flex flex-col items-center shrink-0">
                  <PixelSprite rows={AGENT} scale={4} />
                  <span className="text-[8px] mt-1" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>AGENT</span>
                </div>
                <div className="flex-1 rounded p-2" style={{ background: "rgba(255,255,255,0.08)", border: "2px solid #141318", minHeight: 56 }}>
                  <p className="text-sm" style={{ color: "var(--fg)" }}>&ldquo;{agentLine}&rdquo;</p>
                </div>
              </div>
              {!approved && (
                <>
                  {label("IN YOUR BAG · TAP OR DRAG TO LEAVE BEHIND")}
                  <div className="flex flex-wrap gap-2">{packed.map((id) => chip(id))}</div>
                </>
              )}
              <p className="text-xs mt-3" style={{ color: "var(--fg-muted)", minHeight: "2.4em" }}>
                {approved ? "Boarding pass printed." : info}
              </p>
            </>
          )}

          {beat === "boarding" && (
            <div className="py-6 text-center">
              {label("BOARDING")}
              <p className="text-sm" style={{ color: "var(--fg)" }}>One-way ticket. Seat 14A. No turning back.</p>
            </div>
          )}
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
          <PixelSprite rows={packById[drag.payload.id].art} />
        </div>
      )}

      {finished && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center" style={{ background: "rgba(5,5,12,0.92)" }}>
          <p className="text-[10px] mb-3" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>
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
            style={{ fontFamily: "var(--font-pixel)", fontSize: 10, background: accentColor, color: "var(--bg)", border: "3px solid #141318", cursor: "pointer" }}
          >
            CONTINUE &gt;
          </button>
        </div>
      )}
    </GameShell>
  );
}
