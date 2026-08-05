"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminList, adminCreate, adminDelete, type SessionRow } from "@/lib/db";
import { VISORS, REST_OPTIONS, BODY_ZONES, CREED } from "@/lib/content";
import { PrimaryButton } from "@/components/ui";

const PASS_KEY = "ft_pass";

export default function Dash() {
  const [pass, setPass] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [rows, setRows] = useState<SessionRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [newLabel, setNewLabel] = useState("");
  const [justMade, setJustMade] = useState<{ code: string } | null>(null);

  const load = useCallback(
    async (p: string) => {
      try {
        const data = await adminList(p);
        setRows(data ?? []);
        setError(null);
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  /* Remember the passcode so he isn't retyping it between sessions. */
  useEffect(() => {
    const saved = localStorage.getItem(PASS_KEY);
    if (!saved) return;
    setPass(saved);
    void load(saved).then((ok) => {
      if (ok) setUnlocked(true);
      else localStorage.removeItem(PASS_KEY);
    });
  }, [load]);

  /* Live-ish: poll while a session is in flight. */
  useEffect(() => {
    if (!unlocked) return;
    const t = setInterval(() => void load(pass), 6000);
    return () => clearInterval(t);
  }, [unlocked, pass, load]);

  const unlock = async () => {
    setBusy(true);
    const ok = await load(pass);
    setBusy(false);
    if (ok) {
      localStorage.setItem(PASS_KEY, pass);
      setUnlocked(true);
    } else {
      setError("Wrong passcode.");
    }
  };

  const createSession = async () => {
    setBusy(true);
    try {
      const res = await adminCreate(pass, newLabel);
      setJustMade({ code: res.code });
      setNewLabel("");
      await load(pass);
    } catch {
      setError("Couldn't create that one.");
    } finally {
      setBusy(false);
    }
  };

  const removeSession = async (id: string) => {
    if (!confirm("Delete this session and everything in it? This can't be undone.")) return;
    await adminDelete(pass, id);
    setOpenId(null);
    await load(pass);
  };

  const open = rows.find((r) => r.id === openId) ?? null;

  /* ---------- Lock screen ---------- */
  if (!unlocked) {
    return (
      <main className="relative z-10 flex min-h-dvh flex-col items-center justify-center px-6">
        <div className="w-full max-w-xs">
          <div className="hud mb-2 text-[10px] text-rust">Covert access</div>
          <h1 className="stencil mb-6 text-2xl text-beskar">Foundling Trials</h1>
          <input
            type="password"
            value={pass}
            onChange={(e) => {
              setPass(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && unlock()}
            placeholder="Passcode"
            className="mb-3 w-full border border-line bg-hull px-4 py-3.5 text-beskar outline-none placeholder:text-dim focus:border-rust"
          />
          {error && <p className="mb-3 text-[13px] text-alarm">{error}</p>}
          <PrimaryButton disabled={busy || !pass} onClick={unlock}>
            {busy ? "Checking..." : "Unlock"}
          </PrimaryButton>
        </div>
      </main>
    );
  }

  /* ---------- Single session report ---------- */
  if (open) {
    return (
      <Report
        row={open}
        history={rows.filter(
          (r) => r.client_label === open.client_label && r.id !== open.id && r.completed_at
        )}
        onBack={() => setOpenId(null)}
        onDelete={() => removeSession(open.id)}
      />
    );
  }

  /* ---------- Session list ---------- */
  return (
    <main className="relative z-10 mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="flex items-baseline justify-between">
        <h1 className="stencil text-2xl text-beskar">Foundling Trials</h1>
        <button
          onClick={() => {
            localStorage.removeItem(PASS_KEY);
            setUnlocked(false);
            setPass("");
          }}
          className="hud text-[10px] text-dim hover:text-muted"
        >
          Lock
        </button>
      </div>

      {/* New session */}
      <div className="plate-cut mt-6 border border-line bg-hull p-5">
        <div className="hud mb-3 text-[10px] text-rust">Start a new check-in</div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && createSession()}
            placeholder="Client initials or first name"
            className="flex-1 border border-line bg-plate px-3.5 py-3 text-beskar outline-none placeholder:text-dim focus:border-rust"
          />
          <button
            onClick={createSession}
            disabled={busy}
            className="plate-cut-sm stencil bg-rust px-6 py-3 text-sm text-void disabled:bg-plate disabled:text-dim"
          >
            Generate code
          </button>
        </div>

        {justMade && <CodeCard code={justMade.code} onClose={() => setJustMade(null)} />}
      </div>

      {/* Sessions */}
      <div className="mt-8">
        <div className="hud mb-3 text-[10px] text-dim">Sessions ({rows.length})</div>
        {rows.length === 0 && (
          <p className="text-[14px] text-dim">Nothing yet. Generate a code above and hand it over.</p>
        )}
        <div className="grid gap-2">
          {rows.map((r) => {
            const status = r.completed_at ? "Complete" : r.started_at ? "In progress" : "Not started";
            const tone = r.completed_at ? "text-calm" : r.started_at ? "text-amber" : "text-dim";
            return (
              <button
                key={r.id}
                onClick={() => setOpenId(r.id)}
                className="plate-cut-sm flex w-full items-center gap-4 border border-line bg-hull px-4 py-3.5 text-left transition hover:border-line-hot"
              >
                <div className="stencil w-16 shrink-0 text-lg text-rust">{r.code}</div>
                <div className="min-w-0 flex-1">
                  <div className="stencil truncate text-[14px] text-beskar">{r.client_label}</div>
                  <div className="text-[12px] text-dim">
                    {new Date(r.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
                {r.flagged && (
                  <span className="stencil bg-alarm px-2 py-1 text-[10px] text-void">Flag</span>
                )}
                <span className={`hud shrink-0 text-[10px] ${tone}`}>{status}</span>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}

/* ---------- Code handoff card ---------- */

function CodeCard({ code, onClose }: { code: string; onClose: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  // Derived from the live URL rather than the origin, so the link stays correct
  // whether the app is served at a domain root or under a basePath.
  const link =
    typeof window !== "undefined"
      ? `${window.location.href.split(/\/dash\/?/)[0]}/?c=${code}`
      : "";

  const copy = (text: string, which: string) => {
    void navigator.clipboard.writeText(text);
    setCopied(which);
    setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="mt-4 border-l-2 border-amber bg-plate p-4">
      <div className="hud text-[10px] text-dim">Hand this to the client</div>
      <div className="stencil mt-1 text-5xl tracking-[0.2em] text-amber">{code}</div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => copy(link, "link")}
          className="border border-line-hot px-3 py-2 text-[12px] text-beskar hover:bg-hull"
        >
          {copied === "link" ? "Copied" : "Copy direct link"}
        </button>
        <button
          onClick={() => copy(code, "code")}
          className="border border-line-hot px-3 py-2 text-[12px] text-beskar hover:bg-hull"
        >
          {copied === "code" ? "Copied" : "Copy code"}
        </button>
        <button onClick={onClose} className="hud px-3 py-2 text-[10px] text-dim hover:text-muted">
          Dismiss
        </button>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-dim">
        The link opens the game with the code already filled in. Text it, AirDrop it, or just read
        the five letters out loud.
      </p>
    </div>
  );
}

/* ---------- Report ---------- */

function Report({
  row,
  history,
  onBack,
  onDelete,
}: {
  row: SessionRow;
  history: SessionRow[];
  onBack: () => void;
  onDelete: () => void;
}) {
  const d = row.data ?? {};
  const [copied, setCopied] = useState(false);

  const visor = VISORS.find((v) => v.key === d.systems?.visor);
  const rest = REST_OPTIONS.find((r) => r.key === d.systems?.rest);
  const zones: string[] = d.systems?.zones ?? [];
  const creed: string[] = d.creed ?? [];
  const hyper = d.hyperspace;
  const bounties: any[] = d.bounties ?? [];
  const range = d.range;
  const comms = d.comms;
  const forge = d.forge;

  const note = useMemo(() => buildNote(row), [row]);

  const copyNote = () => {
    void navigator.clipboard.writeText(note);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <button onClick={onBack} className="hud mb-5 text-[10px] text-dim hover:text-muted">
        &larr; All sessions
      </button>

      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="stencil text-2xl text-beskar">{row.client_label}</h1>
          <div className="hud mt-1 text-[10px] text-dim">
            Code {row.code} &nbsp;/&nbsp;{" "}
            {new Date(row.created_at).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={copyNote}
            className="border border-line-hot px-3 py-2 text-[12px] text-beskar hover:bg-hull"
          >
            {copied ? "Copied" : "Copy session note"}
          </button>
          <button
            onClick={onDelete}
            className="border border-line px-3 py-2 text-[12px] text-dim hover:border-alarm hover:text-alarm"
          >
            Delete
          </button>
        </div>
      </div>

      {row.flagged && (
        <div className="mt-6 border-l-2 border-alarm bg-alarm/10 p-4">
          <div className="stencil text-[13px] text-alarm">Weight check flagged</div>
          <p className="mt-1 text-[14px] text-beskar">
            Answered &ldquo;{comms?.tooBig === "yes" ? "Yes" : "Kind of"}&rdquo; to: was anything
            this week too big to carry on your own? They were shown 988 and told you&apos;d bring it up.
          </p>
        </div>
      )}

      {!row.started_at && (
        <p className="mt-6 text-[14px] text-dim">Not opened yet.</p>
      )}

      {/* 1 - Systems check */}
      {d.systems && (
        <Block n={1} title="Systems Check">
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="Mood" value={visor?.label ?? "--"} sub={visor?.sub} accent={visor?.color} />
            <Metric label="Energy" value={d.systems.fuel != null ? `${d.systems.fuel}/100` : "--"} />
            <Metric label="Sleep" value={rest?.label ?? "--"} sub={rest?.sub} />
          </div>
          <Line label="Body signals">
            {zones.length
              ? zones.map((z) => BODY_ZONES.find((b) => b.key === z)?.label ?? z).join(", ")
              : "None reported"}
          </Line>
        </Block>
      )}

      {/* 2 - Creed */}
      {creed.length > 0 && (
        <Block n={2} title="The Creed">
          <ol className="grid gap-2">
            {creed.map((k, i) => (
              <li key={k} className="flex gap-3 text-[15px] text-beskar">
                <span className="stencil text-amber">{i + 1}</span>
                {CREED.find((c) => c.key === k)?.text ?? k}
              </li>
            ))}
          </ol>
        </Block>
      )}

      {/* 3 - Hyperspace */}
      {hyper && (
        <Block n={3} title="Regulation Exercise">
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="Tension before" value={`${hyper.pre}/10`} />
            <Metric label="Tension after" value={`${hyper.post}/10`} />
            <Metric
              label="Change"
              value={`${hyper.delta > 0 ? "-" : hyper.delta < 0 ? "+" : ""}${Math.abs(hyper.delta)}`}
              sub={
                hyper.delta > 1
                  ? "Down-regulated"
                  : hyper.delta < 0
                    ? "Went up"
                    : "Held steady"
              }
              accent={hyper.delta > 1 ? "#4a9e9c" : hyper.delta < 0 ? "#c1613a" : undefined}
            />
          </div>
        </Block>
      )}

      {/* 4 - Bounties */}
      {bounties.length > 0 && (
        <Block n={4} title="Current Stressors">
          <div className="grid gap-2">
            {[...bounties]
              .sort((a, b) => (b.threat ?? 0) - (a.threat ?? 0))
              .map((b, i) => (
                <div key={i} className="flex items-center gap-3 border border-line bg-hull px-4 py-3">
                  <div className="flex-1 text-[15px] text-beskar">{b.name}</div>
                  <div className="flex gap-0.5" aria-label={`Threat ${b.threat} of 5`}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <span
                        key={j}
                        className={`h-4 w-1.5 ${j < (b.threat ?? 0) ? "bg-rust" : "bg-line"}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </Block>
      )}

      {/* 5 - Range */}
      {range && (
        <Block n={5} title="Attention / Impulse Drill">
          <div className="grid gap-3 sm:grid-cols-4">
            <Metric label="Hits" value={`${range.hits}/${range.goTotal}`} />
            <Metric
              label="Fired on no-go"
              value={`${range.falseAlarms}/${range.nogoTotal}`}
              sub={rateWord(range.falseAlarms, range.nogoTotal)}
              accent={rateColor(range.falseAlarms, range.nogoTotal)}
            />
            <Metric
              label="Missed targets"
              value={`${range.misses}/${range.goTotal}`}
              sub={rateWord(range.misses, range.goTotal)}
              accent={rateColor(range.misses, range.goTotal)}
            />
            <Metric
              label="Reaction"
              value={range.meanRt ? `${range.meanRt}ms` : "--"}
              sub={range.sdRt ? `SD ${range.sdRt}ms` : undefined}
            />
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-dim">
            Descriptive only. This is a 40-second game, not a CPT. Useful as a talking point and for
            spotting week-to-week drift, not for anything diagnostic.
          </p>
        </Block>
      )}

      {/* 6 - Comms */}
      {comms && (
        <Block n={6} title="In Their Words">
          <Quote label="Toughest moment" a={comms.tough} />
          <Quote label="Something that went right" a={comms.win} />
          <Quote label="Wish an adult understood" a={comms.wish} />
        </Block>
      )}

      {/* 7 - Forge */}
      {forge && (
        <Block n={7} title="Commitment">
          <Line label="Working on">{forge.target || "--"}</Line>
          <Line label="First step">{forge.firstStep || "--"}</Line>
          <Line label="Backup">{forge.backup || "--"}</Line>
        </Block>
      )}

      {/* History */}
      {history.length > 0 && (
        <Block n={0} title={`Previous check-ins (${history.length})`}>
          <div className="grid gap-2">
            {history.map((h) => {
              const hv = VISORS.find((v) => v.key === h.data?.systems?.visor);
              return (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center gap-x-5 gap-y-1 border border-line bg-hull px-4 py-3 text-[13px]"
                >
                  <span className="hud text-[10px] text-dim">
                    {new Date(h.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <span className="text-beskar">{hv?.label ?? "--"}</span>
                  <span className="text-muted">Energy {h.data?.systems?.fuel ?? "--"}</span>
                  <span className="text-muted">
                    Tension {h.data?.hyperspace?.pre ?? "--"} &rarr; {h.data?.hyperspace?.post ?? "--"}
                  </span>
                  {h.flagged && <span className="stencil text-[10px] text-alarm">Flag</span>}
                </div>
              );
            })}
          </div>
        </Block>
      )}
    </main>
  );
}

/* ---------- Report bits ---------- */

function Block({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <div className="hud mb-3 flex items-center gap-2 text-[10px] text-rust">
        {n > 0 && <span className="text-line-hot">{String(n).padStart(2, "0")}</span>}
        {title}
      </div>
      {children}
    </section>
  );
}

function Metric({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}) {
  return (
    <div
      className="border border-line bg-hull p-4"
      style={accent ? { boxShadow: `inset 3px 0 0 ${accent}` } : undefined}
    >
      <div className="hud text-[9px] text-dim">{label}</div>
      <div className="stencil mt-1 text-xl text-beskar">{value}</div>
      {sub && <div className="mt-0.5 text-[12px] text-muted">{sub}</div>}
    </div>
  );
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-3 border-l-2 border-line pl-3 text-[15px]">
      <span className="hud pt-1 text-[9px] text-dim">{label}</span>
      <span className="flex-1 text-beskar">{children}</span>
    </div>
  );
}

function Quote({ label, a }: { label: string; a?: { text?: string; tags?: string[] } }) {
  if (!a) return null;
  const empty = !a.text?.trim() && !(a.tags ?? []).length;
  return (
    <div className="mt-3 border-l-2 border-line-hot bg-hull p-4">
      <div className="hud text-[9px] text-dim">{label}</div>
      {(a.tags ?? []).length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(a.tags ?? []).map((t) => (
            <span key={t} className="border border-line px-2 py-0.5 text-[11px] text-amber">
              {t}
            </span>
          ))}
        </div>
      )}
      {a.text?.trim() ? (
        <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-beskar">{a.text}</p>
      ) : (
        empty && <p className="mt-2 text-[13px] text-dim">Skipped</p>
      )}
    </div>
  );
}

function rateWord(n: number, total: number) {
  if (!total) return undefined;
  const r = n / total;
  return r < 0.15 ? "low" : r < 0.35 ? "moderate" : "high";
}

function rateColor(n: number, total: number) {
  if (!total) return undefined;
  const r = n / total;
  return r < 0.15 ? "#4a9e9c" : r < 0.35 ? "#e3a33b" : "#c1613a";
}

/* Plain-text summary for pasting into an EHR or progress note. */
function buildNote(row: SessionRow): string {
  const d = row.data ?? {};
  const L: string[] = [];
  const visor = VISORS.find((v) => v.key === d.systems?.visor);
  const rest = REST_OPTIONS.find((r) => r.key === d.systems?.rest);

  L.push(`FOUNDLING TRIALS CHECK-IN`);
  L.push(`Client: ${row.client_label}`);
  L.push(`Date: ${new Date(row.created_at).toLocaleString()}`);
  L.push("");

  if (d.systems) {
    L.push(`SELF-REPORT`);
    L.push(`- Mood: ${visor?.label ?? "n/a"}${visor ? ` ("${visor.sub}")` : ""}`);
    L.push(`- Energy: ${d.systems.fuel ?? "n/a"}/100`);
    L.push(`- Sleep last night: ${rest?.label ?? "n/a"} hours`);
    const zones = (d.systems.zones ?? []).map(
      (z: string) => BODY_ZONES.find((b) => b.key === z)?.label ?? z
    );
    L.push(`- Somatic: ${zones.length ? zones.join(", ") : "none reported"}`);
    L.push("");
  }

  if ((d.creed ?? []).length) {
    L.push(`VALUES PRIORITIZED (in order)`);
    (d.creed as string[]).forEach((k, i) =>
      L.push(`${i + 1}. ${CREED.find((c) => c.key === k)?.text ?? k}`)
    );
    L.push("");
  }

  if (d.hyperspace) {
    L.push(`REGULATION EXERCISE (4-4-4-4 breathing, ~64 sec)`);
    L.push(
      `- Subjective tension ${d.hyperspace.pre}/10 before, ${d.hyperspace.post}/10 after (change ${
        d.hyperspace.delta > 0 ? "-" : "+"
      }${Math.abs(d.hyperspace.delta)}).`
    );
    L.push("");
  }

  if ((d.bounties ?? []).length) {
    L.push(`REPORTED STRESSORS (client-rated severity 1-5)`);
    [...d.bounties]
      .sort((a: any, b: any) => (b.threat ?? 0) - (a.threat ?? 0))
      .forEach((b: any) => L.push(`- ${b.name} [${b.threat}/5]`));
    L.push("");
  }

  if (d.range) {
    const r = d.range;
    L.push(`GO/NO-GO DRILL (descriptive, not diagnostic)`);
    L.push(`- Hits ${r.hits}/${r.goTotal}; omissions ${r.misses}/${r.goTotal} (${rateWord(r.misses, r.goTotal)})`);
    L.push(
      `- Commission errors ${r.falseAlarms}/${r.nogoTotal} (${rateWord(r.falseAlarms, r.nogoTotal)})`
    );
    L.push(`- Mean RT ${r.meanRt ?? "n/a"}ms, SD ${r.sdRt ?? "n/a"}ms`);
    L.push("");
  }

  if (d.comms) {
    L.push(`CLIENT NARRATIVE`);
    const q = (lbl: string, a: any) => {
      if (!a) return;
      const tags = (a.tags ?? []).length ? ` [${a.tags.join(", ")}]` : "";
      L.push(`- ${lbl}:${tags} ${a.text?.trim() || "(no text)"}`);
    };
    q("Toughest moment", d.comms.tough);
    q("Went well", d.comms.win);
    q("Wishes an adult understood", d.comms.wish);
    L.push(
      `- Anything too big to carry alone: ${
        d.comms.tooBig === "yes" ? "YES - FLAGGED" : d.comms.tooBig === "kinda" ? "KIND OF - FLAGGED" : "No"
      }`
    );
    L.push("");
  }

  if (d.forge) {
    L.push(`BETWEEN-SESSION COMMITMENT`);
    L.push(`- Target: ${d.forge.target ?? "n/a"}`);
    L.push(`- First step: ${d.forge.firstStep ?? "n/a"}`);
    L.push(`- Identified support: ${d.forge.backup ?? "n/a"}`);
  }

  return L.join("\n");
}
