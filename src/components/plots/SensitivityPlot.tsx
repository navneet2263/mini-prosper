"use client";

import { ResponsiveContainer, ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Scatter } from "recharts";
import { SensitivityCase } from "@/types/well";

const PALETTE = ["#e8a33d", "#3fc7b0", "#4f8fe8", "#e2574c", "#c084fc", "#facc15"];

interface SensitivityPlotProps {
  cases: SensitivityCase[];
  curveType: "ipr" | "vlp" | "both";
  rateUnit?: string;
  height?: number;
}

export function SensitivityPlot({ cases, curveType, rateUnit = "STB/d", height = 420 }: SensitivityPlotProps) {
  // Build one merged dataset keyed by rate, with one column per case/curve.
  const rows = new Map<number, Record<string, number>>();

  const seriesKeys: { key: string; label: string; color: string; dash?: boolean }[] = [];

  cases.forEach((c, i) => {
    const color = PALETTE[i % PALETTE.length];
    if (curveType === "ipr" || curveType === "both") {
      const key = `ipr_${i}`;
      seriesKeys.push({ key, label: `IPR · ${c.label}`, color });
      c.ipr.forEach((p) => {
        const row = rows.get(p.rate) ?? { rate: p.rate };
        row[key] = p.pressure;
        rows.set(p.rate, row);
      });
    }
    if (curveType === "vlp" || curveType === "both") {
      const key = `vlp_${i}`;
      seriesKeys.push({ key, label: `VLP · ${c.label}`, color, dash: true });
      c.vlp.forEach((p) => {
        const row = rows.get(p.rate) ?? { rate: p.rate };
        row[key] = p.pressure;
        rows.set(p.rate, row);
      });
    }
  });

  const data = Array.from(rows.values()).sort((a, b) => a.rate - b.rate);
  const opPoints = cases
    .filter((c) => c.operatingPoint.found)
    .map((c) => ({ rate: c.operatingPoint.rate, op: c.operatingPoint.pressure }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
        <CartesianGrid stroke="var(--wsn-grid)" strokeDasharray="3 3" />
        <XAxis
          dataKey="rate"
          type="number"
          stroke="var(--wsn-text-faint)"
          tick={{ fill: "var(--wsn-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
          label={{ value: `Production Rate (${rateUnit})`, position: "insideBottom", offset: -5, fill: "var(--wsn-text-faint)", fontSize: 11 }}
        />
        <YAxis
          stroke="var(--wsn-text-faint)"
          tick={{ fill: "var(--wsn-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
          label={{ value: "Pressure (psi)", angle: -90, position: "insideLeft", fill: "var(--wsn-text-faint)", fontSize: 11 }}
        />
        <Tooltip
          contentStyle={{ background: "var(--wsn-panel-2)", border: "1px solid var(--wsn-border-strong)", borderRadius: 8, fontSize: 12 }}
          labelFormatter={(v) => `${Number(v).toFixed(0)} ${rateUnit}`}
        />
        <Legend wrapperStyle={{ fontSize: 11, color: "var(--wsn-text-muted)" }} />
        {seriesKeys.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stroke={s.color}
            strokeDasharray={s.dash ? "5 4" : undefined}
            dot={false}
            strokeWidth={2}
            connectNulls
          />
        ))}
        {opPoints.length > 0 && (
          <Scatter data={opPoints} dataKey="op" name="Operating Points" fill="#ffffff" shape="star" legendType="star" />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
