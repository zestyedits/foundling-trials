"use client";

import { useState } from "react";
import { BOUNTIES, THREAT_LEVELS } from "@/lib/content";
import { TrialFrame, PrimaryButton, Choice, SectionLabel, TextField } from "@/components/ui";

const MAX = 5;

type Picked = { key: string; name: string; sub: string };

export default function BountyBoard({ onDone }: { onDone: (patch: Record<string, unknown>) => void }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [custom, setCustom] = useState("");
  const [threats, setThreats] = useState<Record<string, number>>({});
  const [rating, setRating] = useState(0);

  const toggle = (b: Picked) =>
    setPicked((p) => {
      if (p.some((x) => x.key === b.key)) return p.filter((x) => x.key !== b.key);
      if (p.length >= MAX) return p;
      return [...p, b];
    });

  const startRating = () => {
    const list = [...picked];
    const text = custom.trim();
    if (text && list.length < MAX) list.push({ key: "custom", name: text, sub: "Your own bounty" });
    setPicked(list);
    if (list.length === 0) {
      onDone({ bounties: [] });
      return;
    }
    setStep(1);
  };

  /* --- 4a. Choose the bounties --- */
  if (step === 0) {
    return (
      <TrialFrame
        index={4}
        title="Bounty Board"
        brief="These are the things hunting you right now. Tag up to five that are actually live this week."
        action={
          <PrimaryButton onClick={startRating}>
            {picked.length || custom.trim() ? "Take these bounties" : "Nothing is live right now"}
          </PrimaryButton>
        }
      >
        <SectionLabel>
          {picked.length} / {MAX} tagged
        </SectionLabel>

        <div className="grid gap-2 sm:grid-cols-2">
          {BOUNTIES.map((b) => {
            const on = picked.some((x) => x.key === b.key);
            const locked = !on && picked.length >= MAX;
            return (
              <Choice key={b.key} selected={on} accent="#c1613a" onClick={() => toggle(b)}>
                <span
                  className={`stencil block text-[14px] ${
                    locked ? "text-dim" : on ? "text-rust" : "text-beskar"
                  }`}
                >
                  {b.name}
                </span>
                <span className={`block text-[12px] ${locked ? "text-dim" : "text-muted"}`}>
                  {b.sub}
                </span>
              </Choice>
            );
          })}
        </div>

        <div className="mt-6">
          <SectionLabel>Not on the board? Write your own</SectionLabel>
          <TextField
            value={custom}
            onChange={setCustom}
            placeholder="The thing nobody put on a card..."
            rows={2}
          />
        </div>
      </TrialFrame>
    );
  }

  /* --- 4b. Threat level, one bounty at a time --- */
  const current = picked[rating];
  const level = threats[current.key] ?? 3;

  const next = () => {
    const updated = { ...threats, [current.key]: level };
    setThreats(updated);
    if (rating + 1 < picked.length) {
      setRating(rating + 1);
    } else {
      onDone({
        bounties: picked.map((p) => ({ ...p, threat: updated[p.key] ?? 3 })),
      });
    }
  };

  return (
    <TrialFrame
      index={4}
      title="Threat Assessment"
      brief={`Bounty ${rating + 1} of ${picked.length}. How hard is this one to take down?`}
      action={
        <PrimaryButton onClick={next}>
          {rating + 1 < picked.length ? "Next bounty" : "File the assessment"}
        </PrimaryButton>
      }
    >
      <div className="plate-cut border border-line bg-hull p-5">
        <div className="stencil text-xl text-rust">{current.name}</div>
        <div className="mt-1 text-[13px] text-muted">{current.sub}</div>
      </div>

      <div className="mt-7 grid gap-2">
        {THREAT_LEVELS.map((t, i) => (
          <Choice
            key={t}
            selected={level === i + 1}
            accent="#e3a33b"
            onClick={() => setThreats({ ...threats, [current.key]: i + 1 })}
            badge={
              <span className="hud text-[10px] text-dim">
                {"|".repeat(i + 1)}
              </span>
            }
          >
            <span className="stencil block pr-14 text-[14px] text-beskar">{t}</span>
          </Choice>
        ))}
      </div>
    </TrialFrame>
  );
}
