"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TrialFrame, PrimaryButton, Scale, GhostButton } from "@/components/ui";

/* Box breathing, 4-4-4-4, four cycles. The pre/post delta is the whole point. */
const PHASES = [
  { name: "Breathe in", secs: 4, from: 0.42, to: 1 },
  { name: "Hold", secs: 4, from: 1, to: 1 },
  { name: "Breathe out", secs: 4, from: 1, to: 0.42 },
  { name: "Hold", secs: 4, from: 0.42, to: 0.42 },
];
const CYCLE = 16;
const CYCLES = 4;
const TOTAL = CYCLE * CYCLES;

export default function Hyperspace({ onDone }: { onDone: (patch: Record<string, unknown>) => void }) {
  const [step, setStep] = useState<"pre" | "jump" | "post">("pre");
  const [pre, setPre] = useState(5);
  const [post, setPost] = useState(5);
  const [elapsed, setElapsed] = useState(0);
  const started = useRef<number | null>(null);

  /* Wall-clock driven so a backgrounded tab doesn't drift the count. */
  useEffect(() => {
    if (step !== "jump") return;
    started.current = performance.now();
    let frame: number;
    const tick = () => {
      const t = (performance.now() - (started.current ?? 0)) / 1000;
      setElapsed(Math.min(t, TOTAL));
      if (t < TOTAL) frame = requestAnimationFrame(tick);
      else setStep("post");
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  const stars = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: (i * 37 + 11) % 100,
        delay: (i * 0.23) % 3,
        dur: 1.1 + ((i * 7) % 12) / 10,
      })),
    []
  );

  /* --- Pre-rating --- */
  if (step === "pre") {
    return (
      <TrialFrame
        index={3}
        title="Hyperspace Jump"
        brief="Before a jump, you check the ship for tension. How much tension are you carrying right now?"
        action={<PrimaryButton tone="calm" onClick={() => setStep("jump")}>Start the jump</PrimaryButton>}
      >
        <div className="mt-10">
          <Scale value={pre} onChange={setPre} lowLabel="Totally loose" highLabel="About to blow" />
        </div>
      </TrialFrame>
    );
  }

  /* --- The jump --- */
  if (step === "jump") {
    const inCycle = elapsed % CYCLE;
    let acc = 0;
    let phase = PHASES[0];
    let phaseT = 0;
    for (const p of PHASES) {
      if (inCycle < acc + p.secs) {
        phase = p;
        phaseT = (inCycle - acc) / p.secs;
        break;
      }
      acc += p.secs;
    }
    const scale = phase.from + (phase.to - phase.from) * phaseT;
    const countdown = Math.ceil(phase.secs - phase.secs * phaseT);
    const cycle = Math.min(CYCLES, Math.floor(elapsed / CYCLE) + 1);

    return (
      <div className="relative z-10 flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6">
        {/* Star streaks */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          {stars.map((s, i) => (
            <span
              key={i}
              className="absolute top-0 h-16 w-px bg-beskar/25"
              style={{
                left: `${s.left}%`,
                animation: `ft-streak ${s.dur}s linear ${s.delay}s infinite`,
              }}
            />
          ))}
        </div>

        <div className="hud mb-10 text-[10px] text-calm">
          Jump cycle {cycle} of {CYCLES}
        </div>

        <div className="relative flex h-64 w-64 items-center justify-center">
          <div
            className="absolute h-64 w-64 border-2 border-calm"
            style={{
              transform: `scale(${scale})`,
              clipPath: "polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
              transition: "transform 90ms linear",
              background: "rgba(74,158,156,0.07)",
            }}
            aria-hidden
          />
          <div className="relative text-center">
            <div className="stencil text-xl text-beskar">{phase.name}</div>
            <div className="stencil mt-1 text-6xl tabular-nums text-calm">{countdown}</div>
          </div>
        </div>

        <div className="mt-12 h-1 w-full max-w-xs bg-line" aria-hidden>
          <div
            className="h-full bg-calm"
            style={{ width: `${(elapsed / TOTAL) * 100}%`, transition: "width 90ms linear" }}
          />
        </div>

        <div className="mt-8 w-full max-w-xs">
          <GhostButton onClick={() => setStep("post")}>Skip the jump</GhostButton>
        </div>
      </div>
    );
  }

  /* --- Post-rating --- */
  return (
    <TrialFrame
      index={3}
      title="Out Of Hyperspace"
      brief="Check the ship again. Same question, right now. There's no wrong number here."
      action={
        <PrimaryButton
          tone="calm"
          onClick={() => onDone({ hyperspace: { pre, post, delta: pre - post } })}
        >
          Log the readings
        </PrimaryButton>
      }
    >
      <div className="mt-10">
        <Scale value={post} onChange={setPost} lowLabel="Totally loose" highLabel="About to blow" />
      </div>
      <div className="hud mt-8 text-center text-[10px] text-dim">
        Tension before the jump: {pre}
      </div>
    </TrialFrame>
  );
}
