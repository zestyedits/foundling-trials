"use client";

import { useState } from "react";
import { VISORS, REST_OPTIONS, BODY_ZONES } from "@/lib/content";
import { TrialFrame, PrimaryButton, Choice, Scale, SectionLabel } from "@/components/ui";

export default function SystemsCheck({ onDone }: { onDone: (patch: Record<string, unknown>) => void }) {
  const [step, setStep] = useState(0);
  const [visor, setVisor] = useState<string | null>(null);
  const [fuel, setFuel] = useState(50);
  const [rest, setRest] = useState<string | null>(null);
  const [zones, setZones] = useState<string[]>([]);

  const toggleZone = (k: string) =>
    setZones((z) => (z.includes(k) ? z.filter((x) => x !== k) : [...z, k]));

  const finish = () =>
    onDone({ systems: { visor, fuel, rest, zones } });

  /* --- 1a. Visor colour = mood --- */
  if (step === 0) {
    return (
      <TrialFrame
        index={1}
        title="Systems Check"
        brief="Before any hunt, you check your gear. Pick the visor that matches how you're running today."
      >
        <div className="grid gap-2">
          {VISORS.map((v) => (
            <Choice
              key={v.key}
              accent={v.color}
              selected={visor === v.key}
              onClick={() => {
                setVisor(v.key);
                setTimeout(() => setStep(1), 180);
              }}
            >
              <div className="flex items-center gap-3.5">
                <span
                  className="h-9 w-2.5 shrink-0"
                  style={{ background: v.color }}
                  aria-hidden
                />
                <span>
                  <span className="stencil block text-[15px] text-beskar">{v.label}</span>
                  <span className="block text-[13px] text-muted">{v.sub}</span>
                </span>
              </div>
            </Choice>
          ))}
        </div>
      </TrialFrame>
    );
  }

  /* --- 1b. Fuel + sleep --- */
  if (step === 1) {
    return (
      <TrialFrame
        index={1}
        title="Fuel Gauge"
        brief="How much is in the tank right now?"
        action={
          <PrimaryButton disabled={!rest} onClick={() => setStep(2)}>
            {rest ? "Continue" : "Pick a rest cycle"}
          </PrimaryButton>
        }
      >
        <div className="mb-8">
          <Scale
            value={fuel}
            min={0}
            max={100}
            onChange={setFuel}
            lowLabel="Empty"
            highLabel="Full burn"
          />
        </div>

        <SectionLabel>Rest cycle / hours of sleep last night</SectionLabel>
        <div className="grid grid-cols-2 gap-2">
          {REST_OPTIONS.map((r) => (
            <Choice key={r.key} selected={rest === r.key} accent="#e3a33b" onClick={() => setRest(r.key)}>
              <span className="stencil block text-lg text-beskar">{r.label}</span>
              <span className="block text-[12px] text-muted">{r.sub}</span>
            </Choice>
          ))}
        </div>
      </TrialFrame>
    );
  }

  /* --- 1c. Body scan --- */
  return (
    <TrialFrame
      index={1}
      title="Armor Scan"
      brief="Stress leaves dents. Tap anywhere you're feeling it in your body. Tap as many as you want, or none."
      action={<PrimaryButton onClick={finish}>Lock in systems check</PrimaryButton>}
    >
      <div className="grid gap-2">
        {BODY_ZONES.map((z) => (
          <Choice
            key={z.key}
            selected={zones.includes(z.key)}
            accent="#c1613a"
            onClick={() => toggleZone(z.key)}
            badge={
              zones.includes(z.key) ? (
                <span className="hud text-[10px] text-rust">dent</span>
              ) : null
            }
          >
            <span className="stencil block text-[15px] text-beskar">{z.label}</span>
            <span className="block text-[13px] text-muted">{z.hint}</span>
          </Choice>
        ))}
      </div>
    </TrialFrame>
  );
}
