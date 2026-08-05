"use client";

import { useState } from "react";
import { CREED } from "@/lib/content";
import { TrialFrame, PrimaryButton, Choice, SectionLabel } from "@/components/ui";

const MAX = 3;

export default function Creed({ onDone }: { onDone: (patch: Record<string, unknown>) => void }) {
  const [picked, setPicked] = useState<string[]>([]);

  const toggle = (k: string) =>
    setPicked((p) => {
      if (p.includes(k)) return p.filter((x) => x !== k);
      if (p.length >= MAX) return p;
      return [...p, k];
    });

  const full = picked.length === MAX;

  return (
    <TrialFrame
      index={2}
      title="The Creed"
      brief="Every Mandalorian carries a code. Pick the three lines that matter most to you this week. Order matters, so pick your first one first."
      action={
        <PrimaryButton disabled={!full} onClick={() => onDone({ creed: picked })}>
          {full ? "Swear the creed" : `Pick ${MAX - picked.length} more`}
        </PrimaryButton>
      }
    >
      <SectionLabel>
        {picked.length} / {MAX} chosen
      </SectionLabel>

      <div className="grid gap-2">
        {CREED.map((c) => {
          const rank = picked.indexOf(c.key);
          const on = rank !== -1;
          const locked = !on && full;
          return (
            <Choice
              key={c.key}
              selected={on}
              accent="#e3a33b"
              onClick={() => toggle(c.key)}
              badge={
                on ? (
                  <span className="stencil flex h-7 w-7 items-center justify-center bg-amber text-sm text-void">
                    {rank + 1}
                  </span>
                ) : null
              }
            >
              <span
                className={`block pr-9 text-[15px] leading-snug ${
                  locked ? "text-dim" : on ? "text-beskar" : "text-muted"
                }`}
              >
                {c.text}
              </span>
            </Choice>
          );
        })}
      </div>
    </TrialFrame>
  );
}
