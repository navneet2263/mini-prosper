export function PageHeader({
  tag,
  title,
  description,
}: {
  tag: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-8 pb-6 border-b border-[var(--wsn-border)]">
      <span className="text-[11px] font-mono tracking-[0.2em] text-[var(--wsn-oil)]">{tag}</span>
      <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-1 text-[var(--wsn-text)]">{title}</h1>
      {description && <p className="mt-2 text-sm text-[var(--wsn-text-muted)] max-w-2xl">{description}</p>}
    </div>
  );
}
