export function Panel({
  title,
  eyebrow,
  children,
  className = "",
  actions,
}: {
  title?: string;
  eyebrow?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}) {
  return (
    <section className={`card p-5 sm:p-6 ${className}`}>
      {(title || eyebrow) && (
        <div className="flex items-start justify-between mb-4 gap-4">
          <div>
            {eyebrow && (
              <p className="text-[10px] font-mono tracking-[0.15em] text-[var(--wsn-text-faint)] uppercase mb-1">
                {eyebrow}
              </p>
            )}
            {title && <h2 className="font-display text-base font-semibold text-[var(--wsn-text)]">{title}</h2>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
