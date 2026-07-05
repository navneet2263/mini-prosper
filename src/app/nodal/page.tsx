"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { MetricCard } from "@/components/ui/MetricCard";
import { NodalPlot } from "@/components/plots/NodalPlot";
import { useWellStore } from "@/lib/store/useWellStore";
import { generateLinearPIIPR, generateVogelIPR, generateGasDeliverabilityIPR } from "@/lib/calculations/ipr";
import { generateAnalyticalVLP } from "@/lib/calculations/vlp";
import { runNodalAnalysis } from "@/lib/calculations/nodal";

export default function NodalPage() {
  const {
    iprModel,
    vlpModel,
    linearPIInputs,
    vogelInputs,
    gasDeliverabilityInputs,
    analyticalVLPInputs,
    maxRateForVLP,
    wellConfig,
  } = useWellStore();

  const reservoirPressure = wellConfig.general.reservoirPressure;
  const rateUnit = iprModel === "gas-deliverability" ? "Mscf/d" : "STB/d";

  const ipr = useMemo(() => {
    if (iprModel === "linear-pi") return generateLinearPIIPR(linearPIInputs, reservoirPressure);
    if (iprModel === "vogel") return generateVogelIPR(vogelInputs);
    return generateGasDeliverabilityIPR(gasDeliverabilityInputs);
  }, [iprModel, linearPIInputs, vogelInputs, gasDeliverabilityInputs, reservoirPressure]);

  const vlp = useMemo(() => generateAnalyticalVLP(analyticalVLPInputs, maxRateForVLP), [analyticalVLPInputs, maxRateForVLP]);

  const nodal = useMemo(() => runNodalAnalysis(ipr, vlp), [ipr, vlp]);
  const canSolve = vlpModel === "analytical";

  return (
    <div>
      <PageHeader
        tag="STAGE 04 · NODE"
        title="Nodal Analysis Solver"
        description="The bottomhole is used as the solution node. The operating point is where the IPR (what the reservoir can deliver) intersects the VLP (what the tubing requires) — found here by numerical interpolation."
      />

      {!canSolve && (
        <Panel className="mb-6">
          <p className="text-sm text-[var(--wsn-alert)]">
            Select &ldquo;Simple Analytical VLP&rdquo; on the VLP page to run nodal analysis. Hagedorn-Brown is not yet implemented.
          </p>
        </Panel>
      )}

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <MetricCard
          label="Operating Rate"
          value={nodal.operatingPoint.found ? nodal.operatingPoint.rate.toFixed(0) : "—"}
          unit={rateUnit}
        />
        <MetricCard
          label="Flowing Bottomhole Pressure (FBHP)"
          value={nodal.operatingPoint.found ? nodal.operatingPoint.pressure.toFixed(0) : "—"}
          unit="psi"
          accent="gas"
        />
      </div>

      <Panel eyebrow="Interactive Plot" title="IPR / VLP Intersection">
        <NodalPlot iprCurve={ipr.curve} vlpCurve={vlp.curve} operatingPoint={nodal.operatingPoint} rateUnit={rateUnit} height={420} />
        {!nodal.operatingPoint.found && (
          <p className="mt-3 text-xs text-[var(--wsn-text-faint)]">
            No intersection found within the current rate range — the IPR and VLP curves may not overlap. Try adjusting
            the reservoir pressure, tubing size, or the VLP plot&apos;s max rate.
          </p>
        )}
      </Panel>

      <div className="flex justify-end mt-6">
        <Link href="/sensitivity" className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium bg-[var(--wsn-oil)] text-[#1a1206] hover:opacity-90 transition-opacity">
          Continue to Sensitivity Analysis
          <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
