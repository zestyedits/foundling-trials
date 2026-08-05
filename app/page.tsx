"use client";

import { useEffect, useState } from "react";
import { join, save, complete } from "@/lib/db";
import { ARMOR } from "@/lib/content";
import { ArmorRail, PrimaryButton } from "@/components/ui";
import SystemsCheck from "@/components/trials/SystemsCheck";
import Creed from "@/components/trials/Creed";
import Hyperspace from "@/components/trials/Hyperspace";
import BountyBoard from "@/components/trials/BountyBoard";
import BlasterRange from "@/components/trials/BlasterRange";
import Comms from "@/components/trials/Comms";
import Forge from "@/components/trials/Forge";

type Stage = "join" | "oath" | 1 | 2 | 3 | 4 | 5 | 6 | 7 | "done";

export default function Page() {
  const [stage, setStage] = useState<Stage>("join");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<Record<string, any>>({});

  /* A direct link like /?c=AB4KP prefills the code so the kid taps once. */
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    if (c) setCode(c.toUpperCase().slice(0, 5));
  }, []);

  const attemptJoin = async () => {
    if (code.trim().length < 4) return;
    setBusy(true);
    setError(null);
    try {
      const res = await join(code);
      if (!res) {
        setError("No mission with that code. Check the letters and try again.");
      } else {
        setSessionId(res.id);
        setName(res.label === "Foundling" ? "" : res.label);
        setStage("oath");
      }
    } catch {
      setError("Couldn't reach the covert. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  /* Each trial saves as it finishes, so a bailed-out session still shows up on the dashboard. */
  const advance = (patch: Record<string, unknown>, next: Stage) => {
    setAnswers((a) => ({ ...a, ...patch }));
    if (sessionId) void save(sessionId, patch).catch(() => {});
    if (next === "done" && sessionId) void complete(sessionId).catch(() => {});
    setStage(next);
    window.scrollTo(0, 0);
  };

  /* ---------- Join ---------- */
  if (stage === "join") {
    return (
      <main className="relative z-10 flex min-h-dvh flex-col items-center justify-center px-6">
        <Helmet className="mb-8 h-28 w-24" />
        <h1 className="stencil text-center text-3xl leading-none text-beskar">
          The Foundling
          <br />
          Trials
        </h1>
        <p className="hud mt-3 text-center text-[10px] text-rust">Seven trials / one covert</p>

        <div className="mt-10 w-full max-w-xs">
          <label className="hud mb-2 block text-[10px] text-dim" htmlFor="code">
            Enter your mission code
          </label>
          <input
            id="code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5));
              setError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && attemptJoin()}
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
            placeholder="ABC12"
            className="stencil w-full border-2 border-line bg-hull py-5 text-center text-4xl tracking-[0.35em] text-beskar outline-none placeholder:text-line-hot focus:border-rust"
          />

          {error && <p className="mt-3 text-center text-[13px] text-alarm">{error}</p>}

          <div className="mt-4">
            <PrimaryButton disabled={code.length < 4 || busy} onClick={attemptJoin}>
              {busy ? "Opening channel..." : "Begin the trials"}
            </PrimaryButton>
          </div>
        </div>

        <p className="mt-10 max-w-xs text-center text-[12px] leading-relaxed text-dim">
          Takes about 25 minutes. There are no wrong answers and no score that decides anything
          about you.
        </p>
      </main>
    );
  }

  /* ---------- Oath ---------- */
  if (stage === "oath") {
    return (
      <main className="relative z-10 flex min-h-dvh flex-col justify-center px-6 py-10">
        <div className="mx-auto w-full max-w-md">
          <Helmet className="mb-8 h-24 w-20" />
          <h1 className="stencil text-2xl leading-tight text-beskar">
            {name ? `${name}.` : "Foundling."} You've been brought in.
          </h1>
          <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted">
            <p>
              Every Mandalorian starts as a foundling. Nobody is born in the armor. You earn it a
              piece at a time, by showing up and telling the truth about how the week actually went.
            </p>
            <p>
              Seven trials. About twenty-five minutes. Some are questions, some you play. Answer
              honestly, not impressively. Keith reads all of it. Nobody else does.
            </p>
          </div>

          <div className="mt-7 border border-line bg-hull p-4">
            <div className="hud mb-3 text-[10px] text-dim">Armor you'll earn</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {ARMOR.map((a, i) => (
                <div key={a.key} className="flex items-baseline gap-2 text-[13px] text-muted">
                  <span className="hud text-[9px] text-line-hot">{String(i + 1).padStart(2, "0")}</span>
                  {a.name}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-7">
            <PrimaryButton onClick={() => setStage(1)}>This is the Way</PrimaryButton>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- Complete ---------- */
  if (stage === "done") {
    return (
      <main className="relative z-10 flex min-h-dvh flex-col items-center justify-center px-6 py-12 text-center">
        <div className="animate-rise">
          <Helmet className="mx-auto h-32 w-28" full />
        </div>

        <h1 className="stencil mt-8 text-3xl leading-none text-amber">Full Armor</h1>
        <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">
          Seven trials, seven pieces. {name ? `${name}, you` : "You"} showed up and told the truth,
          which is the hard part and the whole point.
        </p>

        <div className="mt-8 grid w-full max-w-sm grid-cols-2 gap-x-4 gap-y-2">
          {ARMOR.map((a) => (
            <div key={a.key} className="flex items-center gap-2 text-left text-[13px] text-beskar">
              <span className="h-1.5 w-1.5 shrink-0 bg-amber" aria-hidden />
              {a.name}
            </div>
          ))}
        </div>

        {answers.forge?.firstStep && (
          <div className="plate-cut mt-9 w-full max-w-sm border-l-2 border-amber bg-hull p-5 text-left">
            <div className="hud text-[10px] text-dim">Your first move this week</div>
            <div className="stencil mt-1.5 text-lg text-beskar">{answers.forge.firstStep}</div>
            {answers.forge.target && (
              <div className="mt-2 text-[13px] text-muted">Against: {answers.forge.target}</div>
            )}
            {answers.forge.backup && (
              <div className="mt-1 text-[13px] text-muted">Backup: {answers.forge.backup}</div>
            )}
          </div>
        )}

        <p className="hud mt-10 text-[11px] text-rust">This is the Way</p>
        <p className="mt-6 text-[12px] text-dim">You can close this now. Keith has it.</p>
      </main>
    );
  }

  /* ---------- Trials ---------- */
  const trial = stage as number;

  return (
    <main className="relative z-10">
      <div className="fixed inset-x-0 top-0 z-30 px-4 pt-2 sm:px-6">
        <div className="mx-auto max-w-2xl">
          <ArmorRail earned={trial - 1} total={7} />
        </div>
      </div>

      <div className="pt-3">
        {trial === 1 && <SystemsCheck onDone={(p) => advance(p, 2)} />}
        {trial === 2 && <Creed onDone={(p) => advance(p, 3)} />}
        {trial === 3 && <Hyperspace onDone={(p) => advance(p, 4)} />}
        {trial === 4 && <BountyBoard onDone={(p) => advance(p, 5)} />}
        {trial === 5 && <BlasterRange onDone={(p) => advance(p, 6)} />}
        {trial === 6 && <Comms clientName={name} onDone={(p) => advance(p, 7)} />}
        {trial === 7 && (
          <Forge bounties={answers.bounties ?? []} onDone={(p) => advance(p, "done")} />
        )}
      </div>
    </main>
  );
}

/* Generic T-visor helmet. Reads as Mandalorian without lifting any actual artwork. */
function Helmet({ className, full = false }: { className?: string; full?: boolean }) {
  return (
    <svg viewBox="0 0 120 150" className={className} role="img" aria-label="Mandalorian helmet">
      <path
        d="M60 3 C89 3 105 26 105 57 L105 97 C105 129 87 147 60 147 C33 147 15 129 15 97 L15 57 C15 26 31 3 60 3 Z"
        fill={full ? "#d6dde3" : "#1c2228"}
        stroke={full ? "#e3a33b" : "#3d4852"}
        strokeWidth="2"
      />
      <path
        d="M60 3 C89 3 105 26 105 57 L105 66 L15 66 L15 57 C15 26 31 3 60 3 Z"
        fill={full ? "#c9d1d6" : "#232a31"}
      />
      <path
        d="M26 56 L94 56 L94 78 L71 78 L71 114 L49 114 L49 78 L26 78 Z"
        fill="#0b0e10"
      />
      <rect x="15" y="94" width="90" height="2" fill={full ? "#e3a33b" : "#2b333b"} />
    </svg>
  );
}
