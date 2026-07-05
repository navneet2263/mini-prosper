"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { SelectField } from "@/components/ui/Field";
import { SensitivityPlot } from "@/components/plots/SensitivityPlot";
import { useWellStore } from "@/lib/store/useWellStore";
import { runSensitivity, defaultSweepValues } from "@/lib/calculations/sensitivity";
import { SensitivityParameter } from "@/types/well";

const PARAMETER_OPTIONS: { value: SensitivityParameter; label: string; group: string }[] = [
  { value: "reservoirPressure", label: "Reservoir Pressure (depletion)", group: "Reservoir" },
  { value: "skinFactor", label: "Skin Factor (damage / stimulation)", group: "Reservoir" },
  { value: "permeability", label: "Permeability", group: "Reservoir" },
  { value: "tubingID", label: "Tubing Inner Diameter", group: "Tubing" },
  { value: "wellheadPressure", label: "Wellhead Pressure", group: "Tubing" },
  { value: "waterCut", label: "Water Cut", group: "Fluid" },
  { value: "oilViscosity", label: "Oil Viscosity", group: "Fluid" },
];

export default function SensitivityPage() {
  const { linearPIInputs, analyticalVLPInputs, wellConfig, maxRateForVLP } = useWellStore();
  const [parameter, setParameter] = useState<SensitivityParameter>("skinFactor");

  const base = useMemo(
    () => ({
      linearPI: linearPIInputs,
      reservoirPressure: wellConfig.general.reservoirPressure,
      vlp: analyticalVLPInputs,
      oilDensity: wellConfig.oil.oilDensity,
      waterDensity: wellConfig.oil.waterDensity,
      maxRateForVLP,
    }),
    [linearPIInputs, analyticalVLPInputs, wellConfig, maxRateForVLP]
  );

  const baseValueForParam: Record<SensitivityParameter, number> = {
    reservoirPressure: base.reservoirPressure,
    skinFactor: base.linearPI.skinFactor,
    permeability: base.linearPI.permeability,
    tubingID: base.vlp.tubingInnerDiameter,
    wellheadPressure: base.vlp.wellheadPressure,
    waterCut: wellConfig.oil.waterCut,
    oilViscosity: base.linearPI.oilViscosity,
  } as Record<SensitivityParameter, number>;

  const sweepValues = useMemo(
    () => defaultSweepValues(parameter, baseValueForParam[parameter] || 1),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [parameter, base]
  );

  const run = useMemo(() => runSensitivity(parameter, sweepValues, base), [parameter, sweepValues, base]);

  const selected = PARAMETER_OPTIONS.find((p) => p.value === parameter)!;

  return (
    <div>
      <PageHeader
        tag="STAGE 05 · WHAT-IF"
        title="Sensitivity Analysis"
        description="Sweep a single reservoir, tubing, or fluid parameter while holding everything else fixed. IPR, VLP, and the operating point are recalculated for every case and overlaid on one plot."
      />

      <Panel eyebrow="Parameter" title="Choose a variable to sweep" className="mb-6">
        <div className="max-w-sm">
          <SelectField
            label="Sensitivity parameter"
            value={parameter}
            onChange={(v) => setParameter(v as SensitivityParameter)}
            options={PARAMETER_OPTIONS.map((p) => ({ value: p.value, label: `${p.group} — ${p.label}` }))}
          />
        </div>
      </Panel>

      <Panel eyebrow={`${selected.group} Parameter`} title={`Effect of ${selected.label}`} className="mb-6">
        <SensitivityPlot cases={run.cases} curveType="both" />
      </Panel>

      <Panel eyebrow="Results" title="Operating point by case">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] font-mono tracking-wider text-[var(--wsn-text-faint)] uppercase border-b border-[var(--wsn-border)]">
                <th className="py-2 pr-4">Case</th>
                <th className="py-2 pr-4">Rate</th>
                <th className="py-2 pr-4">FBHP</th>
              </tr>
            </thead>
            <tbody>
              {run.cases.map((c, i) => (
                <tr key={i} className="border-b border-[var(--wsn-border)] last:border-0">
                  <td className="py-2.5 pr-4 text-[var(--wsn-text)]">{c.label}</td>
                  <td className="py-2.5 pr-4 font-mono">
                    {c.operatingPoint.found ? `${c.operatingPoint.rate.toFixed(0)} STB/d` : "no intersection"}
                  </td>
                  <td className="py-2.5 pr-4 font-mono">
                    {c.operatingPoint.found ? `${c.operatingPoint.pressure.toFixed(0)} psi` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="flex justify-end mt-6">
        <Link href="/report" className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium bg-[var(--wsn-oil)] text-[#1a1206] hover:opacity-90 transition-opacity">
          Continue to Report Summary
          <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
