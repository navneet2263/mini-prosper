"use client";

import { useWellStore } from "@/lib/store/useWellStore";
import { Field, SelectField } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";

export function WellInputForm() {
  const { wellConfig, setGeneral, setOil, setGas, setFluidType, setWaterHandling } = useWellStore();
  const { general, oil, gas, fluidType, waterHandling } = wellConfig;

  return (
    <div className="space-y-6">
      <Panel eyebrow="Step 1" title="General Well Data">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Reservoir pressure (Pr)" unit="psi" value={general.reservoirPressure} onChange={(v) => setGeneral({ reservoirPressure: v })} step={10} />
          <Field label="Reservoir temperature" unit="°F" value={general.reservoirTemperature} onChange={(v) => setGeneral({ reservoirTemperature: v })} step={1} />
          <Field label="Well true vertical depth" unit="ft" value={general.trueVerticalDepth} onChange={(v) => setGeneral({ trueVerticalDepth: v })} step={50} />
          <Field label="Tubing length" unit="ft" value={general.tubingLength} onChange={(v) => setGeneral({ tubingLength: v })} step={50} />
          <Field label="Tubing inner diameter" unit="in" value={general.tubingInnerDiameter} onChange={(v) => setGeneral({ tubingInnerDiameter: v })} step={0.01} />
          <Field label="Wellhead pressure" unit="psi" value={general.wellheadPressure} onChange={(v) => setGeneral({ wellheadPressure: v })} step={5} />
        </div>
      </Panel>

      <Panel eyebrow="Step 2" title="Fluid Selection">
        <div className="grid sm:grid-cols-2 gap-4 max-w-xl">
          <SelectField
            label="Well fluid type"
            value={fluidType}
            onChange={(v) => setFluidType(v as "oil" | "gas")}
            options={[
              { value: "oil", label: "Oil Well" },
              { value: "gas", label: "Gas Well" },
            ]}
          />
          <SelectField
            label="Water handling"
            value={waterHandling}
            onChange={(v) => setWaterHandling(v as "dry" | "withWater")}
            options={[
              { value: "dry", label: "Dry" },
              { value: "withWater", label: "With Water" },
            ]}
          />
        </div>
      </Panel>

      {fluidType === "oil" && (
        <Panel eyebrow="Step 3 · Oil PVT" title="Oil Fluid Properties" actions={<span className="text-[10px] font-mono text-[var(--wsn-text-faint)]">USER-SUPPLIED — NO CORRELATIONS</span>}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Oil viscosity (μo)" unit="cp" value={oil.oilViscosity} onChange={(v) => setOil({ oilViscosity: v })} step={0.1} />
            <Field label="Oil FVF (Bo)" unit="rb/STB" value={oil.oilFVF} onChange={(v) => setOil({ oilFVF: v })} step={0.01} />
            <Field label="Oil density" unit="lb/ft³" value={oil.oilDensity} onChange={(v) => setOil({ oilDensity: v })} step={0.5} />
            {waterHandling === "withWater" && (
              <>
                <Field label="Water cut" unit="%" value={oil.waterCut} onChange={(v) => setOil({ waterCut: v })} step={1} min={0} max={100} />
                <Field label="Water density" unit="lb/ft³" value={oil.waterDensity} onChange={(v) => setOil({ waterDensity: v })} step={0.5} />
                <Field label="Water viscosity" unit="cp" value={oil.waterViscosity} onChange={(v) => setOil({ waterViscosity: v })} step={0.05} />
              </>
            )}
            <Field label="GOR" unit="scf/STB" value={oil.gor} onChange={(v) => setOil({ gor: v })} step={10} />
          </div>
        </Panel>
      )}

      {fluidType === "gas" && (
        <Panel eyebrow="Step 3 · Gas PVT" title="Gas Fluid Properties" actions={<span className="text-[10px] font-mono text-[var(--wsn-text-faint)]">USER-SUPPLIED — NO CORRELATIONS</span>}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Gas gravity" unit="air = 1" value={gas.gasGravity} onChange={(v) => setGas({ gasGravity: v })} step={0.01} />
            <Field label="Gas viscosity" unit="cp" value={gas.gasViscosity} onChange={(v) => setGas({ gasViscosity: v })} step={0.001} />
            <Field label="Gas Z factor" unit="—" value={gas.gasZFactor} onChange={(v) => setGas({ gasZFactor: v })} step={0.01} />
            <Field label="Temperature" unit="°F" value={gas.gasTemperature} onChange={(v) => setGas({ gasTemperature: v })} step={1} />
          </div>
        </Panel>
      )}
    </div>
  );
}
