"use client";

import { useEffect, useRef, useState } from "react";
import { RANGE_CONFIG } from "@/lib/content";
import { TrialFrame, PrimaryButton } from "@/components/ui";

const { totalTargets: TOTAL, interval: INTERVAL, visible: VISIBLE, noGoRate: NOGO } = RANGE_CONFIG;

type Kind = "go" | "nogo";
type Spawn = { cell: number; kind: Kind };
type Live = Spawn & { at: number; id: number; resolved: boolean };
type Result = { kind: Kind; outcome: "hit" | "miss" | "falsealarm" | "hold"; rt: number | null };

/* Random sequence, no two targets in a row in the same scope. */
function makeSequence(): Spawn[] {
  const out: Spawn[] = [];
  let last = -1;
  for (let i = 0; i < TOTAL; i++) {
    let cell = Math.floor(Math.random() * 9);
    if (cell === last) cell = (cell + 1 + Math.floor(Math.random() * 8)) % 9;
    last = cell;
    out.push({ cell, kind: Math.random() < NOGO ? "nogo" : "go" });
  }
  return out;
}

export default function BlasterRange({ onDone }: { onDone: (patch: Record<string, unknown>) => void }) {
  const [phase, setPhase] = useState<"brief" | "count" | "run" | "done">("brief");
  const [countdown, setCountdown] = useState(3);
  const [live, setLive] = useState<Live | null>(null);
  const [showing, setShowing] = useState(false);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<"hit" | "bad" | null>(null);
  const [progress, setProgress] = useState(0);

  const liveRef = useRef<Live | null>(null);
  const results = useRef<Result[]>([]);

  /* 3-2-1 */
  useEffect(() => {
    if (phase !== "count") return;
    if (countdown <= 0) {
      setPhase("run");
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  /* One rAF loop drives spawning, expiry and the clock. Self-correcting if a frame drops. */
  useEffect(() => {
    if (phase !== "run") return;

    const seq = makeSequence();
    const t0 = performance.now();
    let i = 0;
    let raf = 0;

    const retire = () => {
      const cur = liveRef.current;
      if (!cur) return;
      if (!cur.resolved) {
        results.current.push(
          cur.kind === "go"
            ? { kind: "go", outcome: "miss", rt: null }
            : { kind: "nogo", outcome: "hold", rt: null }
        );
      }
      liveRef.current = null;
    };

    const loop = () => {
      const now = performance.now();
      const elapsed = now - t0;
      const due = Math.floor(elapsed / INTERVAL);

      while (i <= due && i < seq.length) {
        retire();
        const next: Live = { ...seq[i], at: t0 + i * INTERVAL, id: i, resolved: false };
        liveRef.current = next;
        setLive(next);
        i++;
        setProgress(i);
      }

      if (i >= seq.length && elapsed >= seq.length * INTERVAL) {
        retire();
        setShowing(false);
        setPhase("done");
        return;
      }

      const cur = liveRef.current;
      setShowing(!!cur && !cur.resolved && now - cur.at < VISIBLE);
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 180);
    return () => clearTimeout(t);
  }, [flash]);

  const fire = (cell: number) => {
    const cur = liveRef.current;
    const now = performance.now();
    // Tapping an empty scope costs nothing. Punishing exploration kills the fun.
    if (!cur || cur.resolved || cur.cell !== cell || now - cur.at >= VISIBLE) return;

    cur.resolved = true;
    const rt = now - cur.at;
    if (cur.kind === "go") {
      results.current.push({ kind: "go", outcome: "hit", rt });
      setScore((s) => s + 10);
      setFlash("hit");
    } else {
      results.current.push({ kind: "nogo", outcome: "falsealarm", rt });
      setScore((s) => Math.max(0, s - 5));
      setFlash("bad");
    }
    setShowing(false);
  };

  const finish = () => {
    const r = results.current;
    const hits = r.filter((x) => x.outcome === "hit");
    const rts = hits.map((x) => x.rt as number);
    const mean = rts.length ? rts.reduce((a, b) => a + b, 0) / rts.length : null;
    const sd = rts.length > 1 && mean !== null
      ? Math.sqrt(rts.reduce((a, b) => a + (b - mean) ** 2, 0) / (rts.length - 1))
      : null;
    const goTotal = r.filter((x) => x.kind === "go").length;
    const nogoTotal = r.filter((x) => x.kind === "nogo").length;

    onDone({
      range: {
        score,
        hits: hits.length,
        misses: r.filter((x) => x.outcome === "miss").length,
        falseAlarms: r.filter((x) => x.outcome === "falsealarm").length,
        holds: r.filter((x) => x.outcome === "hold").length,
        goTotal,
        nogoTotal,
        meanRt: mean === null ? null : Math.round(mean),
        sdRt: sd === null ? null : Math.round(sd),
      },
    });
  };

  /* --- Briefing --- */
  if (phase === "brief") {
    return (
      <TrialFrame
        index={5}
        title="Blaster Range"
        brief="Live-fire drill. Nine scopes, targets pop fast."
        action={<PrimaryButton onClick={() => setPhase("count")}>Load the blaster</PrimaryButton>}
      >
        <div className="grid gap-3">
          <div className="plate-cut-sm flex items-center gap-4 border border-line bg-hull p-4">
            <Droid />
            <div>
              <div className="stencil text-[15px] text-rust">Shoot the droids</div>
              <div className="text-[13px] text-muted">Sharp edges, red. Tap them fast.</div>
            </div>
          </div>
          <div className="plate-cut-sm flex items-center gap-4 border border-line bg-hull p-4">
            <Foundling />
            <div>
              <div className="stencil text-[15px] text-calm">Never shoot the foundlings</div>
              <div className="text-[13px] text-muted">Round, blue. Hold your fire and let them pass.</div>
            </div>
          </div>
        </div>
        <p className="mt-5 text-[13px] leading-relaxed text-dim">
          Takes about 40 seconds. Holding fire is the hard part. That's on purpose.
        </p>
      </TrialFrame>
    );
  }

  /* --- Countdown --- */
  if (phase === "count") {
    return (
      <div className="relative z-10 flex min-h-dvh items-center justify-center">
        <div className="stencil text-8xl text-rust animate-pop" key={countdown}>
          {countdown > 0 ? countdown : "GO"}
        </div>
      </div>
    );
  }

  /* --- Results --- */
  if (phase === "done") {
    const r = results.current;
    const hits = r.filter((x) => x.outcome === "hit").length;
    const goTotal = r.filter((x) => x.kind === "go").length;
    const held = r.filter((x) => x.outcome === "hold").length;
    const nogoTotal = r.filter((x) => x.kind === "nogo").length;

    return (
      <TrialFrame
        index={5}
        title="Range Report"
        brief="Nobody scores perfect on this. It's built that way."
        action={<PrimaryButton onClick={finish}>Holster the blaster</PrimaryButton>}
      >
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Score" value={String(score)} tone="amber" />
          <Stat label="Droids hit" value={`${hits}/${goTotal}`} tone="rust" />
          <Stat label="Fire held" value={`${held}/${nogoTotal}`} tone="calm" />
          <Stat
            label="Avg reaction"
            value={
              r.some((x) => x.outcome === "hit")
                ? `${Math.round(
                    r.filter((x) => x.outcome === "hit").reduce((a, b) => a + (b.rt as number), 0) /
                      hits
                  )}ms`
                : "--"
            }
            tone="beskar"
          />
        </div>
        <p className="mt-5 text-[13px] leading-relaxed text-muted">
          The tricky part of this drill is the same thing that's tricky in a loud hallway: your hand
          moves before your brain finishes the sentence. That's worth talking about, not worth
          feeling bad about.
        </p>
      </TrialFrame>
    );
  }

  /* --- The drill --- */
  return (
    <div className="relative z-10 flex min-h-dvh flex-col px-4 pb-6 pt-5">
      <div
        className={`pointer-events-none fixed inset-0 z-20 transition-opacity duration-150 ${
          flash ? "opacity-100" : "opacity-0"
        }`}
        style={{
          boxShadow: flash === "bad" ? "inset 0 0 90px rgba(217,83,79,0.55)" : "inset 0 0 90px rgba(225,163,59,0.25)",
        }}
        aria-hidden
      />

      <div className="mx-auto w-full max-w-md">
        <div className="hud mb-1 flex items-center justify-between text-[10px]">
          <span className="text-dim">Target {Math.min(progress, TOTAL)} / {TOTAL}</span>
          <span className="text-amber">Score {score}</span>
        </div>
        <div className="h-1 w-full bg-line" aria-hidden>
          <div className="h-full bg-rust transition-all" style={{ width: `${(progress / TOTAL) * 100}%` }} />
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }).map((_, cell) => {
            const on = showing && live?.cell === cell;
            return (
              <button
                key={cell}
                type="button"
                onClick={() => fire(cell)}
                aria-label={`Scope ${cell + 1}`}
                className="relative flex aspect-square items-center justify-center border border-line bg-hull active:bg-plate"
              >
                <span className="absolute h-3 w-px bg-line-hot" aria-hidden />
                <span className="absolute h-px w-3 bg-line-hot" aria-hidden />
                {on && (
                  <span className="animate-pop">
                    {live?.kind === "go" ? <Droid /> : <Foundling />}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="hud mt-6 text-center text-[10px] text-dim">
          Red angular = fire &nbsp;/&nbsp; Blue round = hold
        </p>
      </div>
    </div>
  );
}

/* ---------- Bits ---------- */

function Droid() {
  return (
    <span
      className="block h-11 w-11 shrink-0 bg-rust"
      style={{ clipPath: "polygon(50% 0, 100% 30%, 100% 70%, 50% 100%, 0 70%, 0 30%)" }}
      aria-hidden
    >
      <span className="mx-auto mt-[18px] block h-1.5 w-6 bg-void" />
    </span>
  );
}

function Foundling() {
  return (
    <span
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-4 border-calm bg-calm/25"
      aria-hidden
    >
      <span className="h-2.5 w-2.5 rounded-full bg-calm" />
    </span>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  const colors: Record<string, string> = {
    amber: "text-amber",
    rust: "text-rust",
    calm: "text-calm",
    beskar: "text-beskar",
  };
  return (
    <div className="plate-cut-sm border border-line bg-hull p-4">
      <div className="hud text-[9px] text-dim">{label}</div>
      <div className={`stencil mt-1 text-2xl tabular-nums ${colors[tone]}`}>{value}</div>
    </div>
  );
}
