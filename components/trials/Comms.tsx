"use client";

import { useState } from "react";
import { COMMS_PROMPTS, TOO_BIG_OPTIONS } from "@/lib/content";
import { TrialFrame, PrimaryButton, Choice, Chip, TextField, SectionLabel, GhostButton } from "@/components/ui";

export default function Comms({
  clientName,
  onDone,
}: {
  clientName: string;
  onDone: (patch: Record<string, unknown>) => void;
}) {
  const [step, setStep] = useState(0); // 0,1,2 = prompts | 3 = safety | 4 = support
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [tags, setTags] = useState<Record<string, string[]>>({});
  const [tooBig, setTooBig] = useState<string | null>(null);

  const toggleTag = (key: string, chip: string) =>
    setTags((t) => {
      const cur = t[key] ?? [];
      return { ...t, [key]: cur.includes(chip) ? cur.filter((c) => c !== chip) : [...cur, chip] };
    });

  const payload = (finalTooBig: string) => ({
    comms: {
      tough: { text: answers.tough ?? "", tags: tags.tough ?? [] },
      win: { text: answers.win ?? "", tags: tags.win ?? [] },
      wish: { text: answers.wish ?? "", tags: tags.wish ?? [] },
      tooBig: finalTooBig,
    },
  });

  /* --- 6a-c. The three transmissions --- */
  if (step < 3) {
    const p = COMMS_PROMPTS[step];
    const answered = (answers[p.key] ?? "").trim().length > 0 || (tags[p.key] ?? []).length > 0;

    return (
      <TrialFrame
        index={6}
        title="Comms Channel"
        brief="Open channel. Nobody sees this but Keith. Type as much or as little as you want."
        action={
          <div>
            <PrimaryButton onClick={() => setStep(step + 1)}>
              {answered ? "Send transmission" : "Continue"}
            </PrimaryButton>
            {!answered && <GhostButton onClick={() => setStep(step + 1)}>Skip this one</GhostButton>}
          </div>
        }
      >
        <div className="hud mb-2 text-[10px] text-amber">{p.label}</div>
        <p className="mb-5 text-lg leading-snug text-beskar">{p.prompt}</p>

        <SectionLabel>Tap any that fit</SectionLabel>
        <div className="mb-5 flex flex-wrap gap-2">
          {p.chips.map((c) => (
            <Chip key={c} selected={(tags[p.key] ?? []).includes(c)} onClick={() => toggleTag(p.key, c)}>
              {c}
            </Chip>
          ))}
        </div>

        <SectionLabel>In your own words (optional)</SectionLabel>
        <TextField
          value={answers[p.key] ?? ""}
          onChange={(v) => setAnswers({ ...answers, [p.key]: v })}
          placeholder="Say it however it comes out..."
          rows={5}
        />
      </TrialFrame>
    );
  }

  /* --- 6d. The safety item --- */
  if (step === 3) {
    return (
      <TrialFrame
        index={6}
        title="Weight Check"
        brief="One straight question, no trick to it."
        action={
          <PrimaryButton
            disabled={!tooBig}
            onClick={() => {
              if (tooBig === "no") onDone(payload("no"));
              else setStep(4);
            }}
          >
            {tooBig ? "Send it" : "Pick one"}
          </PrimaryButton>
        }
      >
        <p className="mb-6 text-lg leading-snug text-beskar">
          Was anything this week too big to carry on your own?
        </p>
        <div className="grid gap-2">
          {TOO_BIG_OPTIONS.map((o) => (
            <Choice
              key={o.key}
              selected={tooBig === o.key}
              accent={o.key === "no" ? "#4a9e9c" : "#e3a33b"}
              onClick={() => setTooBig(o.key)}
            >
              <span className="stencil block text-[15px] text-beskar">{o.label}</span>
              <span className="block text-[13px] text-muted">{o.sub}</span>
            </Choice>
          ))}
        </div>
      </TrialFrame>
    );
  }

  /* --- 6e. Shown only if they said yes / kind of. Never leave this unanswered. --- */
  return (
    <TrialFrame
      index={6}
      title="You Flagged It"
      action={<PrimaryButton onClick={() => onDone(payload(tooBig ?? "kinda"))}>Keep going</PrimaryButton>}
    >
      <div className="plate-cut border-l-2 border-amber bg-hull p-5">
        <p className="text-lg leading-relaxed text-beskar">
          {clientName ? `${clientName}, that` : "That"} took guts to say. It's already sent to Keith
          and he'll bring it up, so you don't have to figure out how to start that conversation.
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          A Mandalorian who calls for backup isn't weak. Calling for backup is the whole point of
          having a covert.
        </p>
      </div>

      <div className="mt-5 plate-cut border border-line bg-hull p-5">
        <div className="hud mb-2 text-[10px] text-alarm">If you need someone right now</div>
        <p className="text-[15px] leading-relaxed text-muted">
          Call or text <span className="stencil text-beskar">988</span> any hour of any day, or tell
          any adult near you. If someone is in danger this second, call{" "}
          <span className="stencil text-beskar">911</span>.
        </p>
      </div>
    </TrialFrame>
  );
}
