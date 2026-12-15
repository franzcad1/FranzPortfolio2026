"use client";
import { useEffect, useRef, useState } from "react";
import { GameShell, type GameProps } from "./GameShell";
import { PixelSprite } from "./PixelSprite";
import { MonitorDesk } from "./MonitorDesk";
import { BackOfficeBackdrop } from "./BackOfficeBackdrop";
import { makeSprite } from "./pixelArt";
import { PATIENTS, SAM, SLOT_LABELS, patientById } from "./clinicArt";
import { projects } from "@/content/content";

type Phase = "boot" | "inbox" | "cancel" | "recall" | "done";
type Tone = "alert" | "ok" | undefined;
interface LogLine { text: string; tone?: Tone }

const RECALL_TOTAL = 142;
const RECALL_MS = 3000;
const SCAN_MS = 280;

// The stage grows with the window: as wide as the level's height allows, capped for huge screens.
const WIDTH = "min(100%, calc((100svh - 190px) * 96 / 72), 1100px)";

const MESSAGES: Record<string, { text: string; understand: string; reply: string }> = {
  maria: { text: "Toothache since last night. Anything this morning??", understand: "She's in pain and needs the earliest opening.", reply: "You're in at 9:00 AM. Feel better soon!" },
  devon: { text: "Night-shift nurse here. Can I come in late morning?", understand: "He works nights, so late morning is best.", reply: "11:00 AM is yours. Sleep well after!" },
  priya: { text: "I can only come on my lunch break.", understand: "She only has her lunch hour free.", reply: "1:00 PM works. Enjoy lunch!" },
  lucas: { text: "Lucas needs a cleaning. We're free after school.", understand: "He's in school, so it has to be after class.", reply: "4:00 PM is booked. See you both then!" },
};

// What the agent "thinks" about each time while it scans the day.
const SCAN: Record<string, string[]> = {
  maria: ["✓ first opening"],
  devon: ["✗ asleep after shift", "✓ late morning"],
  priya: ["✗ at work", "✗ in a meeting", "✓ lunch hour"],
  lucas: ["✗ at school", "✗ at school", "✗ at school", "✓ after school"],
};

const STEPS = {
  book: ["READ", "UNDERSTAND", "CHECK", "BOOK", "REPLY"],
  cancel: ["NOTICE", "FREE UP", "WAITLIST", "DRAFT", "SEND"],
  recall: ["LOAD", "WRITE", "READY"],
} as const;

const NAMES = ["Alex", "Jordan", "Taylor", "Casey", "Riley", "Morgan", "Jamie", "Quinn", "Avery", "Drew"];
const MONTHS = [7, 8, 9, 10, 12, 14];
const KINDS = ["cleaning", "check-up", "cleaning", "check-up"];
const recallLine = (i: number) =>
  `Hi ${NAMES[i % NAMES.length]}, it's been ${MONTHS[(i * 3) % MONTHS.length]} months since your last ${KINDS[i % KINDS.length]}. Want a spot next week?`;

const CSS = `
@keyframes dai-nudge { 0%,100%{transform:translateX(0)} 50%{transform:translateX(-4px)} }
@keyframes dai-ring { 0%,100%{box-shadow:inset 0 0 0 1px #7ff, 0 0 4px rgba(127,255,255,0.4)} 50%{box-shadow:inset 0 0 0 2px #7ff, 0 0 14px rgba(127,255,255,0.9)} }
@keyframes dai-pop { 0%{transform:scale(0)} 60%{transform:scale(1.15)} 100%{transform:scale(1)} }
@keyframes dai-blink { 0%,100%{opacity:1} 50%{opacity:0} }
@keyframes dai-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-1.5px)} }
@keyframes dai-work { 0%,100%{transform:translateY(0) rotate(0)} 25%{transform:translateY(-2px) rotate(-4deg)} 75%{transform:translateY(-2px) rotate(4deg)} }
@keyframes dai-scan { 0%{opacity:0.4} 50%{opacity:1} 100%{opacity:0.4} }
@keyframes dai-dots { 0%{content:"."} 33%{content:".."} 66%{content:"..."} }
@media (prefers-reduced-motion: reduce) { .dai * { animation-duration: .01s !important; } }
`;

// DentalAI's little tooth-robot.
const BOT = makeSprite(16, 16, (d) => {
  d.px(8, 0, "t"); d.rect(8, 1, 1, 2, "a");
  d.rect(3, 3, 10, 9, "w"); d.rect(3, 3, 10, 1, "a");
  d.rect(2, 5, 1, 4, "g"); d.rect(13, 5, 1, 4, "g");
  d.rect(5, 6, 2, 2, "B"); d.rect(9, 6, 2, 2, "B"); d.px(5, 6, "t"); d.px(9, 6, "t");
  d.rect(6, 10, 4, 1, "G");
  d.rect(4, 12, 3, 2, "w"); d.rect(9, 12, 3, 2, "w"); d.rect(4, 14, 3, 1, "g"); d.rect(9, 14, 3, 1, "g");
});

const artOf = (id: string) => (id === "sam" ? SAM : patientById[id].art);
const nameOf = (id: string) => (id === "sam" ? "Sam" : patientById[id].name);

export function DentalAIGame({ accentColor, onComplete, onSkip }: GameProps) {
  const [phase, setPhase] = useState<Phase>("boot");
  const [handled, setHandled] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [booked, setBooked] = useState<Record<number, string>>({});
  const [log, setLog] = useState<LogLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [cancelled, setCancelled] = useState(false);
  const [draft, setDraft] = useState(false);
  const [sent, setSent] = useState(false);
  const [remaining, setRemaining] = useState(RECALL_TOTAL);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1);
  const [scan, setScan] = useState<{ row: number; notes: string[] } | null>(null);
  const [replying, setReplying] = useState(false);
  const [speech, setSpeech] = useState("Remember Level 4? Same four patients. Let's see what DentalAI does with them.");

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  const pushLog = (text: string, tone?: Tone) => setLog((l) => [...l.slice(-3), { text, tone }]);

  useEffect(() => {
    const t = timers.current;
    return () => {
      t.forEach(clearTimeout);
      if (ticker.current) clearInterval(ticker.current);
    };
  }, []);

  // Boot sequence.
  useEffect(() => {
    const add = (text: string, tone?: Tone) => setLog((l) => [...l.slice(-3), { text, tone }]);
    const ids = [
      setTimeout(() => add("DentalAI is waking up..."), 200),
      setTimeout(() => add("Connecting to the AI assistant"), 600),
      setTimeout(() => add("Loading 14 tools"), 1000),
      setTimeout(() => add("Patient privacy protection is on"), 1400),
      setTimeout(() => {
        add("Ready. You have 4 new messages.", "ok");
        setPhase("inbox");
        setSpeech("Four messages in the inbox. Click one and watch the assistant work.");
      }, 1900),
    ];
    return () => ids.forEach(clearTimeout);
  }, []);

  const handle = (id: string) => {
    if (busy || phase !== "inbox" || handled.includes(id)) return;
    const p = patientById[id];
    const m = MESSAGES[id];
    const notes = SCAN[id];
    setBusy(true);
    setActiveId(id);
    setReplying(false);
    setClicks((c) => c + 1);

    const scanStart = 950;
    const scanEnd = scanStart + (p.slot + 1) * SCAN_MS + 200;
    later(() => { pushLog(`Reading ${p.name}'s message...`); setStep(0); }, 0);
    later(() => pushLog("Hiding private details first."), 300);
    later(() => { pushLog(m.understand); setStep(1); }, 600);
    later(() => { pushLog("Checking the schedule..."); setStep(2); }, scanStart);
    for (let k = 0; k <= p.slot; k++) {
      later(() => setScan({ row: k, notes: notes.slice(0, k + 1) }), scanStart + k * SCAN_MS);
    }
    later(() => { pushLog(`${SLOT_LABELS[p.slot]} is free. Booking it.`); setStep(3); }, scanEnd);
    later(() => { pushLog(`Booked! Confirming with ${p.name}.`, "ok"); setStep(4); setReplying(true); }, scanEnd + 350);

    const wasLast = handled.length + 1 === PATIENTS.length;
    later(() => {
      setBooked((b) => ({ ...b, [p.slot]: id }));
      setHandled((h) => [...h, id]);
      setBusy(false);
      setActiveId(null);
      setReplying(false);
      setScan(null);
      setStep(5);
      setSpeech(`Booked ${p.name} at ${SLOT_LABELS[p.slot]}: "${m.reply}" Nobody had to call back.`);
      if (wasLast) later(startCancel, 1300);
    }, scanEnd + 900);
  };

  const startCancel = () => {
    setPhase("cancel");
    setStep(0);
    setSpeech("A cancellation. Last time, that meant a frantic round of phone calls.");
    const lines: { text: string; tone?: Tone; step: number }[] = [
      { text: "Devon cancelled his 11:00 AM.", tone: "alert", step: 0 },
      { text: "That slot is open again.", step: 1 },
      { text: "Checking the waitlist...", step: 2 },
      { text: "Sam wants mornings. He's a match.", step: 2 },
      { text: "Wrote Sam a friendly message. Waiting for your OK.", tone: "ok", step: 3 },
    ];
    lines.forEach((l, i) =>
      later(() => {
        pushLog(l.text, l.tone);
        setStep(l.step);
        if (i === 0) setCancelled(true);
      }, i * 420),
    );
    later(() => {
      setDraft(true);
      setSpeech("DentalAI drafted a message to the waitlist. I just have to approve it.");
    }, lines.length * 420);
  };

  const approve = () => {
    if (!draft || sent || busy) return;
    setBusy(true);
    setClicks((c) => c + 1);
    setStep(4);
    later(() => pushLog("Sending Sam the message..."), 0);
    later(() => pushLog("Sam said yes!", "ok"), 400);
    later(() => pushLog("11:00 AM is booked. All done.", "ok"), 800);
    later(() => {
      setBooked((b) => ({ ...b, 1: "sam" }));
      setSent(true);
      setBusy(false);
      setStep(5);
      setSpeech("Slot refilled. One approval, zero phone calls.");
      later(startRecall, 1700);
    }, 1200);
  };

  const startRecall = () => {
    setPhase("recall");
    setStep(0);
    setSpeech("Recalls: patients overdue for a visit. By hand, that's days of calls. Let's run the whole list.");
    pushLog("Loading everyone who's overdue...");
    later(() => pushLog(`${RECALL_TOTAL} patients are overdue.`, "alert"), 400);
  };

  const runRecall = () => {
    if (running) return;
    setRunning(true);
    setBusy(true);
    setClicks((c) => c + 1);
    setStep(1);
    setSpeech("Writing a personal message for every overdue patient...");
    pushLog("Writing a personal message for each patient...");
    let elapsed = 0;
    ticker.current = setInterval(() => {
      elapsed += 40;
      const f = Math.min(1, elapsed / RECALL_MS);
      setRemaining(Math.round(RECALL_TOTAL * (1 - f)));
      if (f >= 1) {
        if (ticker.current) clearInterval(ticker.current);
        pushLog(`All ${RECALL_TOTAL} messages are ready.`, "ok");
        setStep(3);
        setBusy(false);
        later(() => setPhase("done"), 1100);
      }
    }, 40);
  };

  const drafted = RECALL_TOTAL - remaining;
  const live = projects.find((p) => p.id === "dental-ai")?.links.live;
  const px = { fontFamily: "var(--font-pixel)" } as const;
  const btn: React.CSSProperties = { ...px, fontSize: 7, color: "#06121c", background: "#7ff", border: "2px solid #0b3a52", padding: "5px 8px", cursor: "pointer" };
  const stepSet = phase === "cancel" ? STEPS.cancel : phase === "recall" || phase === "done" ? STEPS.recall : STEPS.book;

  const scheduleCol = (
    <div>
      <p style={{ ...px, fontSize: 6, color: "#7ec8ff", marginBottom: 3 }}>SCHEDULE · TUE</p>
      {SLOT_LABELS.map((label, i) => {
        const id = booked[i];
        const gone = i === 1 && cancelled && id !== "sam";
        const scanning = scan?.row === i;
        const note = scan?.notes[i];
        return (
          <div
            key={label}
            className="flex items-center gap-2"
            style={{
              height: 29, borderTop: "1px solid #1d4a68", padding: "0 2px",
              background: scanning ? "rgba(127,255,255,0.14)" : "transparent",
              outline: scanning ? "1px solid #7ff" : "none",
              animation: scanning ? "dai-scan 0.28s linear" : undefined,
            }}
          >
            <span style={{ ...px, fontSize: 6, width: 48, color: "#7ec8ff" }}>{label}</span>
            {gone ? (
              <span style={{ color: "#ff6b6b", textDecoration: "line-through", fontSize: 9 }}>Devon · CANCELLED</span>
            ) : id ? (
              <div key={id} className="flex items-center gap-2" style={{ animation: "dai-pop 0.4s ease-out" }}>
                <PixelSprite rows={artOf(id)} scale={1.5} />
                <span style={{ fontSize: 9, color: "#cffff0" }}>{nameOf(id)}</span>
              </div>
            ) : note ? (
              <span style={{ fontSize: 9, color: note.startsWith("✓") ? "#7CFF8A" : "#ff8a8a" }}>{note}</span>
            ) : (
              <span style={{ color: "#3b6f8f", fontSize: 9 }}>-- open --</span>
            )}
          </div>
        );
      })}
    </div>
  );

  const screen = (
    <div className="dai w-full h-full flex flex-col" style={{ background: "#0b1626", color: "#9ef", fontSize: 9 }}>
      <style>{CSS}</style>

      <div className="flex items-center justify-between px-2" style={{ height: 22, background: "#12304a", borderBottom: "1px solid #2b6a8f" }}>
        <div className="flex items-center gap-2">
          <div style={{ animation: busy ? "dai-work 0.5s ease-in-out infinite" : "dai-bob 1.6s ease-in-out infinite" }}>
            <PixelSprite rows={BOT} scale={1} />
          </div>
          <span style={{ ...px, fontSize: 7, color: "#7ff" }}>DENTALAI</span>
          <span style={{ ...px, fontSize: 6, color: busy ? "#ffcc66" : "#7CFF8A" }}>{busy ? "WORKING" : phase === "boot" ? "STARTING" : "READY"}</span>
        </div>
        <span style={{ ...px, fontSize: 6, color: "#7ec8ff" }}>
          {phase === "boot" ? "" : phase === "recall" || phase === "done" ? "RECALL QUEUE" : "INBOX + SCHEDULE"}
        </span>
      </div>

      <div className="flex-1 min-h-0" style={{ padding: "5px 8px 0" }}>
        {phase === "boot" && (
          <div className="h-full flex items-center justify-center">
            <span style={{ ...px, fontSize: 12, color: "#7ff", animation: "dai-blink 0.8s steps(2) infinite" }}>DENTALAI</span>
          </div>
        )}

        {(phase === "inbox" || phase === "cancel") && (
          <div className="grid grid-cols-2 gap-3">
            {phase === "inbox" ? (
              <div>
                <p style={{ ...px, fontSize: 6, color: busy ? "#7ec8ff" : "#ffe28a", marginBottom: 3, animation: busy ? undefined : "dai-blink 1.1s steps(2) infinite" }}>
                  {busy ? "DENTALAI IS WORKING..." : "▼ CLICK A MESSAGE TO HAND IT TO DENTALAI"}
                </p>
                {PATIENTS.map((p) => {
                  const done = handled.includes(p.id);
                  const active = activeId === p.id;
                  const firstOpen = !busy && PATIENTS.find((q) => !handled.includes(q.id))?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handle(p.id)}
                      disabled={done || busy}
                      className="relative flex items-center gap-2 w-full text-left"
                      style={{
                        height: 29, borderTop: "1px solid #1d4a68", color: "inherit", padding: "0 2px",
                        background: active ? "rgba(127,255,255,0.14)" : done || busy ? "transparent" : "rgba(127,255,255,0.05)",
                        opacity: done ? 0.4 : 1, cursor: done || busy ? "default" : "pointer",
                        animation: firstOpen ? "dai-ring 1.1s ease-in-out infinite" : undefined,
                      }}
                    >
                      <PixelSprite rows={p.art} scale={1.5} />
                      <span className="min-w-0 flex-1" style={{ lineHeight: 1.15 }}>
                        <span style={{ color: "#cffff0", fontWeight: 700 }}>{p.name} </span>
                        <span style={{ fontSize: 8, color: "#7ec8ff" }}>
                          {done ? `✓ ${SLOT_LABELS[p.slot]}` : active && replying ? "writing a reply..." : MESSAGES[p.id].text}
                        </span>
                        {active && replying && <span style={{ animation: "dai-blink 0.5s steps(2) infinite", color: "#7ff" }}> ●●●</span>}
                      </span>
                      {!done && !active && (
                        <span className="shrink-0" style={{ ...px, fontSize: 6, color: "#06121c", background: busy ? "#3b6f8f" : "#7ff", border: "1px solid #0b3a52", padding: "3px 4px" }}>HANDLE ▶</span>
                      )}
                      {firstOpen && (
                        <span aria-hidden="true" className="absolute" style={{ left: -13, top: 6, fontSize: 14, color: "#ffe28a", animation: "dai-nudge 0.7s ease-in-out infinite" }}>👉</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div>
                <div style={{ border: "1px solid #ffcc66", padding: 4, marginBottom: 4 }}>
                  <p style={{ ...px, fontSize: 6, color: "#ffcc66", animation: "dai-blink 0.9s steps(2) infinite" }}>CANCELLATION</p>
                  <p style={{ fontSize: 9, color: "#cffff0" }}>Devon · 11:00 AM</p>
                </div>
                <div style={{ border: "1px solid #2b6a8f", padding: 4, minHeight: 62 }}>
                  <p style={{ ...px, fontSize: 6, color: "#7ec8ff", marginBottom: 2 }}>MESSAGE FOR SAM (WAITLIST)</p>
                  {draft ? (
                    <>
                      <p style={{ fontSize: 9, color: "#cffff0", marginBottom: 4 }}>
                        {sent ? "Sent. Sam: \"Yes please!\"" : "\"Hi Sam, a 11:00 AM spot just opened up. Want it?\""}
                      </p>
                      {!sent && <button onClick={approve} disabled={busy} style={btn}>APPROVE &amp; SEND</button>}
                    </>
                  ) : (
                    <p style={{ fontSize: 9, color: "#7ec8ff" }}>writing<span style={{ animation: "dai-blink 0.6s steps(2) infinite" }}> ●●●</span></p>
                  )}
                </div>
              </div>
            )}
            {scheduleCol}
          </div>
        )}

        {(phase === "recall" || phase === "done") && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p style={{ ...px, fontSize: 6, color: "#7ec8ff", marginBottom: 3 }}>OVERDUE FOR A VISIT</p>
              <p style={{ ...px, fontSize: 22, color: remaining === 0 ? "#7CFF8A" : "#ffcc66", lineHeight: 1.1 }}>{remaining}</p>
              <div className="relative mt-2 mb-2" style={{ height: 8, border: "1px solid #2b6a8f" }}>
                <div className="absolute inset-y-0 left-0" style={{ width: `${(drafted / RECALL_TOTAL) * 100}%`, background: "#7CFF8A" }} />
              </div>
              <p style={{ fontSize: 8, color: "#7ec8ff", marginBottom: 6 }}>{drafted} of {RECALL_TOTAL} messages written</p>
              {!running && <button onClick={runRecall} style={btn}>WRITE THEM ALL ▶</button>}
            </div>
            <div style={{ overflow: "hidden" }}>
              <p style={{ ...px, fontSize: 6, color: "#7ec8ff", marginBottom: 3 }}>MESSAGES</p>
              {[0, 1, 2].map((k) => {
                const i = drafted - 1 - k;
                return (
                  <p key={k} style={{ fontSize: 8, lineHeight: 1.2, color: "#cffff0", opacity: 1 - k * 0.3, marginBottom: 4, minHeight: 20 }}>
                    {i >= 0 ? recallLine(i) : k === 0 ? "waiting for you to press the button..." : ""}
                  </p>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Progress steps + the assistant's running commentary */}
      <div style={{ height: 70, borderTop: "1px solid #2b6a8f", background: "#06101c", padding: "4px 8px", overflow: "hidden" }}>
        {phase !== "boot" && (
          <div className="flex gap-1 mb-1">
            {stepSet.map((label, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <span
                  key={label}
                  style={{
                    ...px, fontSize: 5, padding: "2px 3px",
                    color: active ? "#06121c" : done ? "#7CFF8A" : "#3b6f8f",
                    background: active ? "#7ff" : "transparent",
                    border: `1px solid ${active ? "#7ff" : done ? "#2d7a3a" : "#1d4a68"}`,
                    animation: active && busy ? "dai-scan 0.5s linear infinite" : undefined,
                  }}
                >
                  {done ? "✓ " : ""}{label}
                </span>
              );
            })}
          </div>
        )}
        <div style={{ fontSize: 9, lineHeight: "11px" }}>
          {log.map((l, i) => (
            <div key={`${i}-${l.text}`} style={{ color: l.tone === "alert" ? "#ffcc66" : l.tone === "ok" ? "#7CFF8A" : "#9ef" }}>
              ▸ {l.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <GameShell
      title="LEVEL 5: DENTALAI"
      instructions={speech}
      accentColor={accentColor}
      onComplete={onComplete}
      onSkip={onSkip}
      contentWidth={WIDTH}
      backdrop={<BackOfficeBackdrop />}
    >
      <div className="select-none relative" style={{ width: WIDTH }}>
        <div style={{ filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))" }}>
          <MonitorDesk accent={accentColor} busy={busy}>{screen}</MonitorDesk>
        </div>

        {/* Score readout sits on the desk's wood edge instead of a row of its own */}
        <div
          className="absolute text-right pointer-events-none"
          style={{ right: "3%", bottom: "1%", fontFamily: "var(--font-pixel)", fontSize: 7, color: "#fff", textShadow: "0 1px 0 #000", lineHeight: 1.8 }}
        >
          <div>CLICKS {clicks}</div>
          <div>AWKWARD CALLS 0</div>
        </div>
      </div>

      {phase === "done" && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center" style={{ background: "rgba(5,5,12,0.94)" }}>
          <div className="flex gap-2 mb-4">
            {[...PATIENTS.map((p) => p.art), SAM].map((art, i) => <PixelSprite key={i} rows={art} scale={3} />)}
          </div>
          <p className="text-[10px] mb-3" style={{ fontFamily: "var(--font-pixel)", color: accentColor }}>
            SAME PATIENTS · {clicks} CLICKS · 0 AWKWARD CALLS
          </p>
          <p className="text-sm mb-3" style={{ color: "var(--fg)", maxWidth: 480 }}>
            In Level 4, four patients took careful juggling and a few awkward phone calls. DentalAI booked the same four in a few clicks, refilled a cancellation, and wrote {RECALL_TOTAL} recall messages in seconds. By hand, those calls would take most of a day.
          </p>
          <p className="text-xs mb-6" style={{ color: "var(--fg-muted)", maxWidth: 480 }}>
            Groq-powered agent · 14 tools · PHI-redacted logging · 40-case eval harness
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onComplete}
              className="px-6 py-3 transition-opacity hover:opacity-80"
              style={{ fontFamily: "var(--font-pixel)", fontSize: 10, background: accentColor, color: "var(--bg)", border: "3px solid #141318", cursor: "pointer" }}
            >
              CONTINUE &gt;
            </button>
            {live && (
              <a
                href={live}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3 transition-opacity hover:opacity-80"
                style={{ fontFamily: "var(--font-pixel)", fontSize: 8, color: accentColor, border: `2px solid ${accentColor}`, textDecoration: "none" }}
              >
                TRY THE REAL DENTALAI ↗
              </a>
            )}
          </div>
        </div>
      )}
    </GameShell>
  );
}
