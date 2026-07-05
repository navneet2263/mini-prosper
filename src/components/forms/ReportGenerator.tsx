"use client";

import { ReportData } from "@/types/well";

function buildMarkdownReport(data: ReportData): string {
  const { wellConfig, iprModel, vlpModel, iprResult, vlpResult, nodalResult, sensitivityRuns, generatedAt } = data;
  const lines: string[] = [];

  lines.push("# Production Well Performance Simulator — Report Summary");
  lines.push(`Generated: ${generatedAt}`);
  lines.push("");
  lines.push("## 1. Well Configuration");
  lines.push(`- Fluid type: ${wellConfig.fluidType}`);
  lines.push(`- Water handling: ${wellConfig.waterHandling}`);
  lines.push(`- Reservoir pressure: ${wellConfig.general.reservoirPressure} psi`);
  lines.push(`- Reservoir temperature: ${wellConfig.general.reservoirTemperature} °F`);
  lines.push(`- True vertical depth: ${wellConfig.general.trueVerticalDepth} ft`);
  lines.push(`- Tubing length: ${wellConfig.general.tubingLength} ft`);
  lines.push(`- Tubing inner diameter: ${wellConfig.general.tubingInnerDiameter} in`);
  lines.push(`- Wellhead pressure: ${wellConfig.general.wellheadPressure} psi`);

  if (wellConfig.fluidType === "oil") {
    lines.push("");
    lines.push("### Oil PVT Properties");
    lines.push(`- Oil viscosity: ${wellConfig.oil.oilViscosity} cp`);
    lines.push(`- Oil FVF: ${wellConfig.oil.oilFVF} rb/STB`);
    lines.push(`- Oil density: ${wellConfig.oil.oilDensity} lb/ft3`);
    lines.push(`- Water cut: ${wellConfig.oil.waterCut} %`);
    lines.push(`- GOR: ${wellConfig.oil.gor} scf/STB`);
  } else {
    lines.push("");
    lines.push("### Gas PVT Properties");
    lines.push(`- Gas gravity: ${wellConfig.gas.gasGravity}`);
    lines.push(`- Gas viscosity: ${wellConfig.gas.gasViscosity} cp`);
    lines.push(`- Gas Z factor: ${wellConfig.gas.gasZFactor}`);
    lines.push(`- Temperature: ${wellConfig.gas.gasTemperature} °F`);
  }

  lines.push("");
  lines.push("## 2. Selected Models");
  lines.push(`- IPR model: ${iprModel}`);
  lines.push(`- VLP model: ${vlpModel}`);

  if (iprResult) {
    lines.push("");
    lines.push("## 3. IPR Results");
    if (iprResult.productivityIndex !== undefined) {
      lines.push(`- Productivity Index (J): ${iprResult.productivityIndex.toFixed(4)} STB/d/psi`);
    }
    if (iprResult.qMax !== undefined) {
      lines.push(`- qmax / AOF: ${iprResult.qMax.toFixed(1)}`);
    }
  }

  if (nodalResult) {
    lines.push("");
    lines.push("## 4. Operating Point");
    lines.push(
      nodalResult.operatingPoint.found
        ? `- Rate: ${nodalResult.operatingPoint.rate.toFixed(1)}\n- FBHP: ${nodalResult.operatingPoint.pressure.toFixed(1)} psi`
        : "- No intersection found within the evaluated rate range."
    );
  }

  if (sensitivityRuns.length > 0) {
    lines.push("");
    lines.push("## 5. Sensitivity Analysis");
    sensitivityRuns.forEach((run) => {
      lines.push(`### Parameter: ${run.parameter}`);
      run.cases.forEach((c) => {
        lines.push(
          `- ${c.label}: ${c.operatingPoint.found ? `${c.operatingPoint.rate.toFixed(0)} STB/d @ ${c.operatingPoint.pressure.toFixed(0)} psi` : "no intersection"}`
        );
      });
    });
  }

  lines.push("");
  lines.push("## 6. Limitations");
  lines.push("Vertical wells only · constant PVT properties · no PVT correlations · no artificial lift design · no transient reservoir behavior · simplified VLP calculation.");

  return lines.join("\n");
}

export function ReportGenerator({ data }: { data: ReportData }) {
  const handleDownload = () => {
    const markdown = buildMarkdownReport(data);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "well-performance-report.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleDownload}
      className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium bg-[var(--wsn-oil)] text-[#1a1206] hover:opacity-90 transition-opacity"
    >
      Download Report (.md)
      <span aria-hidden>↓</span>
    </button>
  );
}
