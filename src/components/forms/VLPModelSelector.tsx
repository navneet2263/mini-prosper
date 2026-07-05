"use client";

import { VLPModelType } from "@/types/well";

const MODELS: { value: VLPModelType; label: string; sub: string }[] = [
  { value: "analytical", label: "Simple Analytical VLP", sub: "Hydrostatic + Darcy-Weisbach friction" },
  { value: "hagedorn-brown-placeholder", label: "Hagedorn-Brown", sub: "Placeholder — coming soon" },
];

export function VLPModelSelector({ value, onChange }: { value: VLPModelType; onChange: (v: VLPModelType) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {MODELS.map((m) => (
        <button
          key={m.value}
          onClick={() => onChange(m.value)}
          className={`px-4 py-2.5 rounded-md text-left transition-colors border ${
            value === m.value
              ? "border-[var(--wsn-gas)] bg-[var(--wsn-gas)]/10"
              : "border-[var(--wsn-border-strong)] bg-[var(--wsn-bg-raised)] hover:border-[var(--wsn-text-faint)]"
          }`}
        >
          <span className={`block text-sm font-medium ${value === m.value ? "text-[var(--wsn-gas)]" : "text-[var(--wsn-text)]"}`}>
            {m.label}
          </span>
          <span className="block text-[10px] font-mono text-[var(--wsn-text-faint)] mt-0.5">{m.sub}</span>
        </button>
      ))}
    </div>
  );
}
