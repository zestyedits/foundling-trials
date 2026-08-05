"use client";

import React from "react";

/* ---------- Layout shell ---------- */

export function TrialFrame({
  index,
  title,
  brief,
  children,
  action,
}: {
  index: number;
  title: string;
  brief?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="relative z-10 flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-4 pt-5 sm:px-6">
        <div className="mb-5">
          <div className="hud flex items-center gap-2 text-[10px] text-rust">
            <span className="inline-block h-1.5 w-1.5 bg-rust animate-blink" />
            Trial {index} of 7
          </div>
          <h1 className="stencil mt-2 text-2xl leading-none text-beskar sm:text-3xl">{title}</h1>
          {brief && <p className="mt-2 text-[15px] leading-snug text-muted">{brief}</p>}
        </div>

        <div className="flex-1">{children}</div>

        {action && (
          <div className="sticky bottom-0 mt-6 -mx-4 bg-void/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:-mx-6 sm:px-6">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Buttons ---------- */

export function PrimaryButton({
  children,
  disabled,
  onClick,
  tone = "rust",
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  tone?: "rust" | "amber" | "calm";
}) {
  const tones = {
    rust: "bg-rust text-void",
    amber: "bg-amber text-void",
    calm: "bg-calm text-void",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`plate-cut-sm stencil w-full px-6 py-4 text-sm transition active:translate-y-px disabled:cursor-not-allowed disabled:bg-plate disabled:text-dim ${
        disabled ? "" : tones[tone]
      }`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="hud w-full py-3 text-[11px] text-dim transition hover:text-muted"
    >
      {children}
    </button>
  );
}

/* ---------- Selection cards ---------- */

export function Choice({
  selected,
  onClick,
  children,
  accent,
  badge,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  accent?: string;
  badge?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`plate-cut-sm relative w-full border px-4 py-3.5 text-left transition ${
        selected
          ? "border-transparent bg-plate"
          : "border-line bg-hull hover:border-line-hot"
      }`}
      style={selected && accent ? { boxShadow: `inset 3px 0 0 ${accent}, 0 0 0 1px ${accent}66` } : undefined}
    >
      {children}
      {badge && <div className="absolute right-3 top-1/2 -translate-y-1/2">{badge}</div>}
    </button>
  );
}

export function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`border px-3 py-2 text-[13px] transition ${
        selected
          ? "border-amber bg-amber/12 text-amber"
          : "border-line bg-hull text-muted hover:border-line-hot hover:text-beskar"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------- Inputs ---------- */

export function Scale({
  value,
  onChange,
  min = 1,
  max = 10,
  lowLabel,
  highLabel,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  lowLabel: string;
  highLabel: string;
}) {
  return (
    <div>
      <div className="mb-1 text-center">
        <span className="stencil text-5xl text-beskar tabular-nums">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${lowLabel} to ${highLabel}`}
      />
      <div className="hud flex justify-between text-[10px] text-dim">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}

export function TextField({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (s: string) => void;
  placeholder: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      maxLength={1200}
      className="w-full resize-none border border-line bg-hull px-3.5 py-3 text-[15px] leading-relaxed text-beskar outline-none placeholder:text-dim focus:border-line-hot"
    />
  );
}

/* ---------- Progress ---------- */

export function ArmorRail({ earned, total }: { earned: number; total: number }) {
  return (
    <div className="flex gap-1" aria-label={`${earned} of ${total} armor pieces earned`}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1 flex-1 transition-colors duration-500 ${
            i < earned ? "bg-rust" : "bg-line"
          }`}
        />
      ))}
    </div>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="hud mb-2.5 text-[10px] text-dim">{children}</div>;
}
