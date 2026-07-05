interface FieldProps {
  label: string;
  unit?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  hint?: string;
}

export function Field({ label, unit, value, onChange, step = 1, min, max, hint }: FieldProps) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-xs text-[var(--wsn-text-muted)] mb-1.5">
        <span>{label}</span>
        {unit && <span className="font-mono text-[10px] text-[var(--wsn-text-faint)]">{unit}</span>}
      </span>
      <input
        type="number"
        value={Number.isFinite(value) ? value : ""}
        step={step}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value === "" ? 0 : parseFloat(e.target.value))}
        className="w-full rounded-md px-3 py-2 text-sm"
      />
      {hint && <span className="block mt-1 text-[10px] text-[var(--wsn-text-faint)] leading-snug">{hint}</span>}
    </label>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="block text-xs text-[var(--wsn-text-muted)] mb-1.5">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-md px-3 py-2 text-sm">
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
