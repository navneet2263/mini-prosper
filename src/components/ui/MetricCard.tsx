export function MetricCard({
  label,
  value,
  unit,
  accent = "oil",
}: {
  label: string;
  value: string;
  unit?: string;
  accent?: "oil" | "gas" | "water" | "alert";
}) {
  const colorVar = `var(--wsn-${accent})`;
  return (
    <div className="card-raised px-5 py-4 flex flex-col gap-1">
      <span className="text-[10px] font-mono tracking-[0.15em] text-[var(--wsn-text-faint)] uppercase">{label}</span>
      <span className="font-mono text-2xl font-semibold" style={{ color: colorVar }}>
        {value}
        {unit && <span className="text-sm ml-1.5 text-[var(--wsn-text-muted)] font-normal">{unit}</span>}
      </span>
    </div>
  );
}
