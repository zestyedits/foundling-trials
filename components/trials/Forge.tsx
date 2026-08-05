"use client";

import { useState } from "react";
import { FIRST_STEPS, BACKUP_OPTIONS } from "@/lib/content";
import { TrialFrame, PrimaryButton, Choice, Chip, TextField, SectionLabel } from "@/components/ui";

type Bounty = { key: string; name: string; sub: string; threat: number };

export default function Forge({
  bounties,
  onDone,
}: {
  bounties: Bounty[];
  onDone: (patch: Record<string, unknown>) => void;
}) {
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState<string | null>(null);
  const [firstStep, setFirstStep] = useState<string | null>(null);
  const [customStep, setCustomStep] = useState("");
  const [backup, setBackup] = useState<string | null>(null);

  const chosen = bounties.find((b) => b.name === target);

  /* If they tagged no bounties, there's nothing to forge against. Ask for one directly. */
  const noBounties = bounties.length === 0;

  const finish = () =>
    onDone({
      forge: {
        target: target ?? customStep ?? null,
        firstStep: customStep.trim() || firstStep,
        backup,
      },
    });

  /* --- 7a. Pick the one to take on --- */
  if (step === 0) {
    return (
      <TrialFrame
        index={7}
        title="The Forge"
        brief={
          noBounties
            ? "One thing to work on before we talk again. Name it."
            : "You can't take every bounty at once. Pick the one you'll actually go after before we talk again."
        }
        action={
          <PrimaryButton disabled={!target && !customStep.trim()} onClick={() => setStep(1)}>
            {target || customStep.trim() ? "Mark the target" : "Pick one"}
          </PrimaryButton>
        }
      >
        {!noBounties && (
          <div className="mb-6 grid gap-2">
            {bounties.map((b) => (
              <Choice
                key={b.key + b.name}
                selected={target === b.name}
                accent="#e3a33b"
                onClick={() => {
                  setTarget(b.name);
                  setCustomStep("");
                }}
                badge={<span className="hud text-[10px] text-dim">{"|".repeat(b.threat)}</span>}
              >
                <span className="stencil block pr-14 text-[15px] text-beskar">{b.name}</span>
              </Choice>
            ))}
          </div>
        )}

        <SectionLabel>{noBounties ? "Name it" : "Or something else entirely"}</SectionLabel>
        <TextField
          value={customStep}
          onChange={(v) => {
            setCustomStep(v);
            if (v.trim()) setTarget(null);
          }}
          placeholder="The one thing I'm going after..."
          rows={2}
        />
      </TrialFrame>
    );
  }

  /* --- 7b. Smallest first move --- */
  if (step === 1) {
    return (
      <TrialFrame
        index={7}
        title="First Move"
        brief="Not the whole hunt. Just the first ten feet. What's the smallest move you could actually make?"
        action={
          <PrimaryButton disabled={!firstStep} onClick={() => setStep(2)}>
            {firstStep ? "Lock it in" : "Pick a first move"}
          </PrimaryButton>
        }
      >
        <div className="plate-cut mb-6 border-l-2 border-amber bg-hull p-4">
          <div className="hud text-[10px] text-dim">Target</div>
          <div className="stencil mt-1 text-lg text-amber">{target || customStep}</div>
          {chosen && <div className="mt-1 text-[13px] text-muted">{chosen.sub}</div>}
        </div>

        <div className="flex flex-wrap gap-2">
          {FIRST_STEPS.map((s) => (
            <Chip key={s} selected={firstStep === s} onClick={() => setFirstStep(s)}>
              {s}
            </Chip>
          ))}
        </div>
      </TrialFrame>
    );
  }

  /* --- 7c. Who's your backup --- */
  return (
    <TrialFrame
      index={7}
      title="Call For Backup"
      brief="Nobody hunts alone. Who are you calling if this one gets away from you?"
      action={
        <PrimaryButton disabled={!backup} tone="amber" onClick={finish}>
          {backup ? "Forge the beskar" : "Pick your backup"}
        </PrimaryButton>
      }
    >
      <div className="grid gap-2">
        {BACKUP_OPTIONS.map((b) => (
          <Choice key={b} selected={backup === b} accent="#4a9e9c" onClick={() => setBackup(b)}>
            <span className="stencil block text-[15px] text-beskar">{b}</span>
          </Choice>
        ))}
      </div>
    </TrialFrame>
  );
}
