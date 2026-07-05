"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { MetricCard } from "@/components/ui/MetricCard";
import { ReportGenerator } from "@/components/forms/ReportGenerator";
import { useWellStore } from "@/lib/store/useWellStore";
import { generateLinearPIIPR, generateVogelIPR, generateGasDeliverabilityIPR } from "@/lib/calculations/ipr";
import { generateAnalyticalVLP } from "@/lib/calculations/vlp";
import { runNodalAnalysis } from "@/lib/calculations/nodal";
import { ReportData } from "@/types/well";

export default function ReportPage() {
  const { iprModel, vlpModel, linearPIInputs, vogelInputs, gasDeliverabilityInputs, analyticalVLPInputs, maxRateForVLP, wellConfig } =
    useWellStore();

  const reservoirPressure = wellConfig.general.reservoirPressure;

  const ipr = useMemo(() => {
    if (iprModel === "linear-pi") return generateLinearPIIPR(linearPIInputs, reservoirPressure);
    if (iprModel === "vogel") return generateVogelIPR(vogelInputs);
    return generateGasDeliverabilityIPR(gasDeliverabilityInputs);
  }, [iprModel, linearPIInputs, vogelInputs, gasDeliverabilityInputs, reservoirPressure]);

  const vlp = useMemo(() => generateAnalyticalVLP(analyticalVLPInputs, maxRateForVLP), [analyticalVLPInputs, maxRateForVLP]);
  const nodal = useMemo(() => runNodalAnalysis(ipr, vlp), [ipr, vlp]);

  const reportData: ReportData = {
    wellConfig,
    iprModel,
    vlpModel,
    iprResult: ipr,
    vlpResult: vlp,
    nodalResult: nodal,
    sensitivityRuns: [],
    generatedAt: new Date().toLocaleString(),
  };

  return (
    <div>
      <PageHeader
        tag="STAGE 06 · SUMMARY"
        title="Report Summary"
        description="A consolidated view of the well configuration, selected models, and calculated results — ready to export for interview walkthroughs or internal review."
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard label="Reservoir Pressure" value={wellConfig.general.reservoirPressure.toFixed(0)} unit="psi" />
        {ipr.productivityIndex !== undefined && (
          <MetricCard label="Productivity Index" value={ipr.productivityIndex.toFixed(3)} unit="STB/d/psi" accent="gas" />
        )}
        <MetricCard label="Operating Rate" value={nodal.operatingPoint.found ? nodal.operatingPoint.rate.toFixed(0) : "—"} unit="STB/d" />
        <MetricCard label="FBHP" value={nodal.operatingPoint.found ? nodal.operatingPoint.pressure.toFixed(0) : "—"} unit="psi" accent="water" />
      </div>

      <Panel eyebrow="Configuration" title="Well & Fluid Summary" className="mb-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2 text-sm">
          <SummaryRow label="Fluid type" value={wellConfig.fluidType} />
          <SummaryRow label="Water handling" value={wellConfig.waterHandling} />
          <SummaryRow label="TVD" value={`${wellConfig.general.trueVerticalDepth} ft`} />
          <SummaryRow label="Tubing ID" value={`${wellConfig.general.tubingInnerDiameter} in`} />
          <SummaryRow label="Wellhead pressure" value={`${wellConfig.general.wellheadPressure} psi`} />
          <SummaryRow label="IPR model" value={iprModel} />
          <SummaryRow label="VLP model" value={vlpModel} />
        </div>
      </Panel>

      <Panel eyebrow="Export" title="Download Report">
        <p className="text-sm text-[var(--wsn-text-muted)] mb-4">
          Generates a Markdown summary of all inputs, selected models, and calculated results for this session.
        </p>
        <ReportGenerator data={reportData} />
      </Panel>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-[var(--wsn-border)] py-1.5">
      <span className="text-[var(--wsn-text-faint)]">{label}</span>
      <span className="font-mono text-[var(--wsn-text)] capitalize">{value}</span>
    </div>
  );
}
