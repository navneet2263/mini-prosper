"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavStage {
  href: string;
  label: string;
  tag: string;
  number: string;
}

const STAGES: NavStage[] = [
  { href: "/well-config", label: "Well Configuration", tag: "SURFACE", number: "01" },
  { href: "/ipr", label: "Reservoir Inflow (IPR)", tag: "SANDFACE", number: "02" },
  { href: "/vlp", label: "Vertical Lift (VLP)", tag: "TUBING", number: "03" },
  { href: "/nodal", label: "Nodal Analysis", tag: "NODE", number: "04" },
  { href: "/sensitivity", label: "Sensitivity Analysis", tag: "WHAT-IF", number: "05" },
  { href: "/report", label: "Report Summary", tag: "SUMMARY", number: "06" },
  { href: "/limitations", label: "Limitations & Scope", tag: "SCOPE", number: "07" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-72 shrink-0 flex-col border-r border-[var(--wsn-border)] bg-[var(--wsn-bg-raised)] h-screen sticky top-0">
      <div className="px-6 py-6 border-b border-[var(--wsn-border)]">
        <div className="flex items-center gap-2">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-4z" stroke="var(--wsn-oil)" strokeWidth="1.6" />
            <path d="M12 8v8M9 11h6" stroke="var(--wsn-oil)" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="font-display font-semibold text-[15px] tracking-tight text-[var(--wsn-text)]">
            Well<span style={{ color: "var(--wsn-oil)" }}>Sim</span>
          </span>
        </div>
        <p className="mt-1 text-[11px] font-mono text-[var(--wsn-text-faint)] uppercase tracking-wider">
          Nodal Analysis Workbench
        </p>
      </div>

      {/* Vertical wellbore rail — surface at top, node stages descending like depth */}
      <nav className="flex-1 overflow-y-auto py-8 pl-10 pr-4 relative">
        <div className="absolute left-[38px] top-8 bottom-8 w-px bg-[var(--wsn-border-strong)]" />
        <ol className="space-y-1">
          {STAGES.map((stage) => {
            const active = pathname === stage.href;
            return (
              <li key={stage.href} className="depth-tick relative">
                <Link
                  href={stage.href}
                  className={`group flex items-start gap-3 rounded-md px-3 py-3 -ml-3 transition-colors ${
                    active ? "bg-[var(--wsn-panel)]" : "hover:bg-[var(--wsn-panel)]/60"
                  }`}
                >
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[9px] font-mono"
                    style={{
                      borderColor: active ? "var(--wsn-oil)" : "var(--wsn-border-strong)",
                      color: active ? "var(--wsn-oil)" : "var(--wsn-text-faint)",
                      background: "var(--wsn-bg-raised)",
                    }}
                  >
                    {stage.number}
                  </span>
                  <span className="flex flex-col">
                    <span
                      className={`text-[13px] leading-tight font-medium ${
                        active ? "text-[var(--wsn-text)]" : "text-[var(--wsn-text-muted)] group-hover:text-[var(--wsn-text)]"
                      }`}
                    >
                      {stage.label}
                    </span>
                    <span className="text-[10px] font-mono tracking-widest text-[var(--wsn-text-faint)] mt-0.5">
                      {stage.tag}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="px-6 py-4 border-t border-[var(--wsn-border)]">
        <p className="text-[10px] font-mono text-[var(--wsn-text-faint)] leading-relaxed">
          Vertical wells · single-phase VLP · user-supplied PVT
        </p>
      </div>
    </aside>
  );
}
