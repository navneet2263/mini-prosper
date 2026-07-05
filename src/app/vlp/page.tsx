"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Field } from "@/components/ui/Field";
import { VLPModelSelector } from "@/components/forms/VLPModelSelector";
import { IPRPlot } from "@/components/plots/IPRPlot";
import { useWellStore } from "@/lib/store/useWellStore";
import { generateAnalyticalVLP } from "@/lib/calculations/vlp";

export default function VLPPage() {
  const { vlpModel, setVLPModel, analyticalVLPInputs, setAnalyticalVLPInputs, maxRateForVLP, setMaxRateForVLP } = useWellStore();

  const result = useMemo(() => {
    if (vlpModel !== "analytical") return null;
    return generateAnalyticalVLP(analyticalVLPInputs, maxRateForVLP);
  }, [vlpModel, analyticalVLPInputs, maxRateForVLP]);

  return (
    <div>
      <PageHeader
        tag="STAGE 03 · TUBING"
        title="Vertical Lift Performance (VLP)"
        description="The VLP curve is the flowing bottomhole pressure required to lift a given rate through the tubing string to a fixed wellhead pressure, accounting for hydrostatic head and friction losses."
      />

      <Panel eyebrow="Model Selection" title="Choose a VLP model" className="mb-6">
        <VLPModelSelector value={vlpModel} onChange={setVLPModel} />
      </Panel>

      {vlpModel === "analytical" ? (
        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Panel eyebrow="Analytical VLP Inputs" title="Tubing & fluid properties">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Wellhead pressure (Pwh)" unit="psi" value={analyticalVLPInputs.wellheadPressure} onChange={(v) => setAnalyticalVLPInputs({ wellheadPressure: v })} step={5} />
                <Field label="Tubing length (L)" unit="ft" value={analyticalVLPInputs.tubingLength} onChange={(v) => setAnalyticalVLPInputs({ tubingLength: v })} step={50} />
                <Field label="Tubing ID" unit="in" value={analyticalVLPInputs.tubingInnerDiameter} onChange={(v) => setAnalyticalVLPInputs({ tubingInnerDiameter: v })} step={0.01} />
                <Field label="Fluid density (ρ)" unit="lb/ft³" value={analyticalVLPInputs.fluidDensity} onChange={(v) => setAnalyticalVLPInputs({ fluidDensity: v })} step={0.5} />
                <Field label="Specific gravity (SG)" unit="—" value={analyticalVLPInputs.fluidSpecificGravity} onChange={(v) => setAnalyticalVLPInputs({ fluidSpecificGravity: v })} step={0.01} />
                <Field label="Friction factor (f)" unit="Darcy" value={analyticalVLPInputs.frictionFactor} onChange={(v) => setAnalyticalVLPInputs({ frictionFactor: v })} step={0.001} />
                <Field label="Max plot rate" unit="STB/d" value={maxRateForVLP} onChange={setMaxRateForVLP} step={100} />
              </div>
              <div className="mt-4 space-y-1 text-[11px] font-mono text-[var(--wsn-text-faint)] leading-relaxed">
                <p>Pwf = Pwh + ΔPh + ΔPf</p>
                <p>ΔPh = 0.433·SG·Depth</p>
                <p>ΔPf = f·(L/D)·(ρ·v²/2) / gc &nbsp;·&nbsp; v = q/A</p>
              </div>
            </Panel>
          </div>
          <div className="lg:col-span-3">
            <Panel eyebrow="Live Result" title="VLP Curve — Required Pwf vs Rate">
              {result && <IPRPlot curve={result.curve} rateUnit="STB/d" />}
            </Panel>
          </div>
        </div>
      ) : (
        <Panel eyebrow="Coming Soon" title="Hagedorn-Brown Correlation">
          <p className="text-sm text-[var(--wsn-text-muted)] leading-relaxed mb-4">
            Full multiphase Hagedorn-Brown lift performance is not yet implemented. The module architecture below is
            in place so this correlation can be added without touching the rest of the application:
          </p>
          <ul className="space-y-2 text-sm text-[var(--wsn-text-muted)] font-mono">
            <li>→ calculateLiquidHoldup()</li>
            <li>→ calculateTwoPhaseReynoldsNumber()</li>
            <li>→ calculateTwoPhaseFrictionFactor()</li>
            <li>→ calculateMultiphasePressureGradient()</li>
          </ul>
          <p className="text-xs text-[var(--wsn-text-faint)] mt-4">
            Defined in <code className="font-mono">/lib/calculations/vlp.ts</code>. Select &ldquo;Simple Analytical
            VLP&rdquo; above to continue using the tool today.
          </p>
        </Panel>
      )}

      <div className="flex justify-end mt-6">
        <Link href="/nodal" className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium bg-[var(--wsn-oil)] text-[#1a1206] hover:opacity-90 transition-opacity">
          Continue to Nodal Analysis
          <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
