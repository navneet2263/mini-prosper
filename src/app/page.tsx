import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";

const WORKFLOW = [
  { n: "01", title: "Well Configuration", desc: "Enter reservoir, wellbore, and fluid PVT data.", href: "/well-config" },
  { n: "02", title: "Reservoir Inflow (IPR)", desc: "Model deliverability with Linear PI, Vogel, or gas deliverability.", href: "/ipr" },
  { n: "03", title: "Vertical Lift (VLP)", desc: "Compute the tubing string's outflow pressure requirement.", href: "/vlp" },
  { n: "04", title: "Nodal Analysis", desc: "Intersect IPR and VLP at the bottomhole solution node.", href: "/nodal" },
  { n: "05", title: "Sensitivity Analysis", desc: "Sweep reservoir, tubing, and fluid parameters.", href: "/sensitivity" },
  { n: "06", title: "Report Summary", desc: "Review and export a complete engineering summary.", href: "/report" },
];

export default function Home() {
  return (
    <div>
      <PageHeader
        tag="OVERVIEW"
        title="Production Well Performance Simulator"
        description="A simplified, PROSPER-style nodal analysis workbench for vertical oil and gas wells — built on fundamental IPR and VLP relationships, with a transparent, auditable calculation engine."
      />

      <Panel eyebrow="Workflow" title="Six-stage nodal analysis pipeline" className="mb-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {WORKFLOW.map((step) => (
            <Link
              key={step.href}
              href={step.href}
              className="card-raised p-4 hover:border-[var(--wsn-oil)] transition-colors group block"
            >
              <span className="font-mono text-xs text-[var(--wsn-oil)]">{step.n}</span>
              <h3 className="font-display font-semibold text-sm mt-1.5 text-[var(--wsn-text)] group-hover:text-[var(--wsn-oil)] transition-colors">
                {step.title}
              </h3>
              <p className="text-xs text-[var(--wsn-text-muted)] mt-1 leading-relaxed">{step.desc}</p>
            </Link>
          ))}
        </div>
      </Panel>

      <div className="grid md:grid-cols-2 gap-6">
        <Panel eyebrow="Method" title="What this tool models">
          <ul className="space-y-2.5 text-sm text-[var(--wsn-text-muted)]">
            <li className="flex gap-2">
              <span className="text-[var(--wsn-oil)]">→</span>
              Darcy radial inflow (Linear PI) for undersaturated oil reservoirs
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--wsn-oil)]">→</span>
              Vogel&apos;s empirical IPR for saturated, two-phase reservoirs
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--wsn-gas)]">→</span>
              Pressure-squared gas deliverability (C, n coefficients)
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--wsn-gas)]">→</span>
              Analytical VLP using Darcy-Weisbach friction + hydrostatic head
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--wsn-text-faint)]">→</span>
              Numerical IPR/VLP intersection to solve the operating point
            </li>
          </ul>
        </Panel>
        <Panel eyebrow="Scope" title="Intentional limitations">
          <p className="text-sm text-[var(--wsn-text-muted)] leading-relaxed">
            This is a screening-level tool, not a full multiphase flow simulator. PVT properties are user-supplied
            rather than correlated, the VLP model is single-phase analytical (Hagedorn-Brown is scaffolded but not
            implemented), and only vertical wells are supported. See the{" "}
            <Link href="/limitations" className="text-[var(--wsn-oil)] hover:underline">
              Limitations &amp; Scope
            </Link>{" "}
            page for the complete list and planned upgrades.
          </p>
        </Panel>
      </div>
    </div>
  );
}
