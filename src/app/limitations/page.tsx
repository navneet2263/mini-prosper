import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";

const ASSUMPTIONS = [
  "Vertical wells only — no deviated or horizontal well trajectories.",
  "Constant PVT properties — fluid properties do not vary with pressure or temperature along the wellbore.",
  "No automatic PVT correlations — oil, water, and gas properties are entered directly by the user.",
  "No artificial lift design — the tool models natural flow only (no gas lift, ESP, or rod pump modules).",
  "No transient reservoir behavior — IPR models assume pseudo-steady-state / stabilized flow.",
  "Simplified VLP calculation — single-phase analytical friction and hydrostatic model; no multiphase flow regime map.",
];

const UPGRADES = [
  "Hagedorn-Brown complete correlation — full multiphase liquid holdup and pressure gradient calculation.",
  "Beggs-Brill correlation — flow-regime-dependent multiphase pressure drop for inclined and horizontal sections.",
  "Artificial lift module — gas lift, ESP, and rod pump performance curves integrated into the nodal solver.",
  "Horizontal wells — inflow models for horizontal completions (Joshi, Babu-Odeh).",
  "PVT package — correlations for Bo, Rs, viscosity, and Z-factor from field data (Standing, Vazquez-Beggs, etc.).",
];

export default function LimitationsPage() {
  return (
    <div>
      <PageHeader
        tag="STAGE 07 · SCOPE"
        title="Limitations & Scope"
        description="This simulator is intentionally scoped as a screening-level nodal analysis tool built on fundamental production engineering relationships — not a full-featured commercial well performance package."
      />

      <div className="grid md:grid-cols-2 gap-6">
        <Panel eyebrow="Current Assumptions" title="What this version does not model">
          <ol className="space-y-3">
            {ASSUMPTIONS.map((item, i) => (
              <li key={i} className="flex gap-3 text-sm text-[var(--wsn-text-muted)]">
                <span className="font-mono text-[var(--wsn-alert)] shrink-0">{String(i + 1).padStart(2, "0")}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel eyebrow="Roadmap" title="Planned future upgrades">
          <ol className="space-y-3">
            {UPGRADES.map((item, i) => (
              <li key={i} className="flex gap-3 text-sm text-[var(--wsn-text-muted)]">
                <span className="font-mono text-[var(--wsn-gas)] shrink-0">{String(i + 1).padStart(2, "0")}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <Panel eyebrow="Why This Matters" title="Engineering rationale" className="mt-6">
        <p className="text-sm text-[var(--wsn-text-muted)] leading-relaxed">
          Every simplification above is a deliberate scope decision, not an oversight: each IPR and VLP model
          implemented here is a textbook-standard method (Darcy radial inflow, Vogel, pressure-squared gas
          deliverability, and Darcy-Weisbach friction) chosen so the underlying physics can be explained and defended
          formula-by-formula. The Hagedorn-Brown scaffolding in <code className="font-mono text-xs">/lib/calculations/vlp.ts</code>{" "}
          shows where multiphase flow modeling would be added next, without requiring changes to the IPR, nodal
          solver, or UI layers.
        </p>
      </Panel>
    </div>
  );
}
