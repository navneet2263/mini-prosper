"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Field } from "@/components/ui/Field";
import { MetricCard } from "@/components/ui/MetricCard";
import { IPRModelSelector } from "@/components/forms/IPRModelSelector";
import { IPRPlot } from "@/components/plots/IPRPlot";
import { useWellStore } from "@/lib/store/useWellStore";
import { generateLinearPIIPR, generateVogelIPR, generateGasDeliverabilityIPR } from "@/lib/calculations/ipr";

export default function IPRPage() {
  const {
    iprModel,
    setIPRModel,
    linearPIInputs,
    setLinearPIInputs,
    vogelInputs,
    setVogelInputs,
    gasDeliverabilityInputs,
    setGasDeliverabilityInputs,
    wellConfig,
  } = useWellStore();

  const reservoirPressure = wellConfig.general.reservoirPressure;

  const result = useMemo(() => {
    if (iprModel === "linear-pi") return generateLinearPIIPR(linearPIInputs, reservoirPressure);
    if (iprModel === "vogel") return generateVogelIPR(vogelInputs);
    return generateGasDeliverabilityIPR(gasDeliverabilityInputs);
  }, [iprModel, linearPIInputs, vogelInputs, gasDeliverabilityInputs, reservoirPressure]);

  const rateUnit = iprModel === "gas-deliverability" ? "Mscf/d" : "STB/d";

  return (
    <div>
      <PageHeader
        tag="STAGE 02 · SANDFACE"
        title="Reservoir Inflow Performance (IPR)"
        description="The IPR describes how much fluid the reservoir can deliver to the wellbore at a given flowing bottomhole pressure. Select the model appropriate for the reservoir and fluid regime."
      />

      <Panel eyebrow="Model Selection" title="Choose an IPR model" className="mb-6">
        <IPRModelSelector value={iprModel} onChange={setIPRModel} />
      </Panel>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {iprModel === "linear-pi" && (
            <Panel eyebrow="Linear PI Inputs" title="Reservoir & rock properties">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Permeability (k)" unit="md" value={linearPIInputs.permeability} onChange={(v) => setLinearPIInputs({ permeability: v })} step={1} />
                <Field label="Thickness (h)" unit="ft" value={linearPIInputs.thickness} onChange={(v) => setLinearPIInputs({ thickness: v })} step={1} />
                <Field label="Drainage radius (re)" unit="ft" value={linearPIInputs.drainageRadius} onChange={(v) => setLinearPIInputs({ drainageRadius: v })} step={10} />
                <Field label="Wellbore radius (rw)" unit="ft" value={linearPIInputs.wellboreRadius} onChange={(v) => setLinearPIInputs({ wellboreRadius: v })} step={0.01} />
                <Field label="Skin factor (S)" unit="—" value={linearPIInputs.skinFactor} onChange={(v) => setLinearPIInputs({ skinFactor: v })} step={0.5} />
                <Field label="Oil viscosity (μo)" unit="cp" value={linearPIInputs.oilViscosity} onChange={(v) => setLinearPIInputs({ oilViscosity: v })} step={0.1} />
                <Field label="Oil FVF (Bo)" unit="rb/STB" value={linearPIInputs.oilFVF} onChange={(v) => setLinearPIInputs({ oilFVF: v })} step={0.01} />
              </div>
              <p className="mt-4 text-[11px] font-mono text-[var(--wsn-text-faint)] leading-relaxed">
                J = 0.00708·k·h / [μo·Bo·(ln(re/rw) − 0.75 + S)] &nbsp;·&nbsp; q = J·(Pr − Pwf)
              </p>
            </Panel>
          )}

          {iprModel === "vogel" && (
            <Panel eyebrow="Vogel Inputs" title="Reservoir test data">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Reservoir pressure (Pr)" unit="psi" value={vogelInputs.reservoirPressure} onChange={(v) => setVogelInputs({ reservoirPressure: v })} step={10} />
                <Field label="Test rate (qtest)" unit="STB/d" value={vogelInputs.testRate} onChange={(v) => setVogelInputs({ testRate: v })} step={10} />
                <Field label="Test flowing pressure" unit="psi" value={vogelInputs.testFlowingPressure} onChange={(v) => setVogelInputs({ testFlowingPressure: v })} step={10} />
              </div>
              <p className="mt-4 text-[11px] font-mono text-[var(--wsn-text-faint)] leading-relaxed">
                qmax = qtest / [1 − 0.2(Pwf/Pr) − 0.8(Pwf/Pr)²]
              </p>
            </Panel>
          )}

          {iprModel === "gas-deliverability" && (
            <Panel eyebrow="Gas Deliverability Inputs" title="Pressure-squared method">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Reservoir pressure (Pr)" unit="psi" value={gasDeliverabilityInputs.reservoirPressure} onChange={(v) => setGasDeliverabilityInputs({ reservoirPressure: v })} step={10} />
                <Field label="Coefficient (C)" unit="—" value={gasDeliverabilityInputs.coefficientC} onChange={(v) => setGasDeliverabilityInputs({ coefficientC: v })} step={0.0001} />
                <Field label="Exponent (n)" unit="—" value={gasDeliverabilityInputs.exponentN} onChange={(v) => setGasDeliverabilityInputs({ exponentN: v })} step={0.01} min={0.5} max={1} />
              </div>
              <p className="mt-4 text-[11px] font-mono text-[var(--wsn-text-faint)] leading-relaxed">
                qg = C·(Pr² − Pwf²)ⁿ &nbsp;(pseudo-pressure method not implemented)
              </p>
            </Panel>
          )}

          <div className="grid grid-cols-2 gap-4">
            {result.productivityIndex !== undefined && (
              <MetricCard label="Productivity Index (J)" value={result.productivityIndex.toFixed(3)} unit="STB/d/psi" />
            )}
            {result.qMax !== undefined && (
              <MetricCard label={iprModel === "gas-deliverability" ? "AOF" : "qmax"} value={result.qMax.toFixed(0)} unit={rateUnit} accent="gas" />
            )}
          </div>
        </div>

        <div className="lg:col-span-3">
          <Panel eyebrow="Live Result" title="IPR Curve">
            <IPRPlot curve={result.curve} rateUnit={rateUnit} />
          </Panel>
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <Link href="/vlp" className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium bg-[var(--wsn-oil)] text-[#1a1206] hover:opacity-90 transition-opacity">
          Continue to Vertical Lift (VLP)
          <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
