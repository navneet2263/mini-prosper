"use client";

import { IPRModelType } from "@/types/well";

const MODELS: { value: IPRModelType; label: string; sub: string }[] = [
  { value: "linear-pi", label: "Linear PI", sub: "Undersaturated oil" },
  { value: "vogel", label: "Vogel IPR", sub: "Saturated oil" },
  { value: "gas-deliverability", label: "Gas Deliverability", sub: "Pressure-squared" },
];

export function IPRModelSelector({ value, onChange }: { value: IPRModelType; onChange: (v: IPRModelType) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {MODELS.map((m) => (
        <button
          key={m.value}
          onClick={() => onChange(m.value)}
          className={`px-4 py-2.5 rounded-md text-left transition-colors border ${
            value === m.value
              ? "border-[var(--wsn-oil)] bg-[var(--wsn-oil)]/10"
              : "border-[var(--wsn-border-strong)] bg-[var(--wsn-bg-raised)] hover:border-[var(--wsn-text-faint)]"
          }`}
        >
          <span className={`block text-sm font-medium ${value === m.value ? "text-[var(--wsn-oil)]" : "text-[var(--wsn-text)]"}`}>
            {m.label}
          </span>
          <span className="block text-[10px] font-mono text-[var(--wsn-text-faint)] mt-0.5">{m.sub}</span>
        </button>
      ))}
    </div>
  );
}
