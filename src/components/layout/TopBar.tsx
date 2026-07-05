"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const STAGES = [
  { href: "/well-config", label: "Well Configuration" },
  { href: "/ipr", label: "Reservoir Inflow (IPR)" },
  { href: "/vlp", label: "Vertical Lift (VLP)" },
  { href: "/nodal", label: "Nodal Analysis" },
  { href: "/sensitivity", label: "Sensitivity Analysis" },
  { href: "/report", label: "Report Summary" },
  { href: "/limitations", label: "Limitations & Scope" },
];

export function TopBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden sticky top-0 z-30 bg-[var(--wsn-bg-raised)] border-b border-[var(--wsn-border)]">
      <div className="flex items-center justify-between px-4 py-3">
        <span className="font-display font-semibold text-sm">
          Well<span style={{ color: "var(--wsn-oil)" }}>Sim</span>
        </span>
        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          className="p-2 rounded-md border border-[var(--wsn-border-strong)]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M4 7h16M4 12h16M4 17h16" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {open && (
        <nav className="px-4 pb-4 flex flex-col gap-1">
          {STAGES.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              onClick={() => setOpen(false)}
              className={`text-sm px-3 py-2 rounded-md ${
                pathname === s.href ? "bg-[var(--wsn-panel)] text-[var(--wsn-oil)]" : "text-[var(--wsn-text-muted)]"
              }`}
            >
              {s.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
