"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Scatter,
} from "recharts";
import { RatePressurePoint, OperatingPoint } from "@/types/well";

interface NodalPlotProps {
  iprCurve: RatePressurePoint[];
  vlpCurve: RatePressurePoint[];
  operatingPoint?: OperatingPoint;
  rateUnit?: string;
  height?: number;
}

// Recharts wants a single array of objects keyed by a shared x field. We
// merge the two curves onto rate "bins" so both series can share one X axis
// while remaining independently interpolated curves.
function mergeCurvesForChart(ipr: RatePressurePoint[], vlp: RatePressurePoint[]) {
  const merged: { rate: number; ipr?: number; vlp?: number }[] = [];
  ipr.forEach((p) => merged.push({ rate: p.rate, ipr: p.pressure }));
  vlp.forEach((p) => merged.push({ rate: p.rate, vlp: p.pressure }));
  return merged.sort((a, b) => a.rate - b.rate);
}

export function NodalPlot({ iprCurve, vlpCurve, operatingPoint, rateUnit = "STB/d", height = 380 }: NodalPlotProps) {
  const data = mergeCurvesForChart(iprCurve, vlpCurve);
  const opDatum = operatingPoint?.found ? [{ rate: operatingPoint.rate, op: operatingPoint.pressure }] : [];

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
          labelStyle={{ color: "var(--wsn-text-muted)" }}
          formatter={(value, name) => [`${Number(value).toFixed(0)} psi`, name]}
          labelFormatter={(v) => `${Number(v).toFixed(0)} ${rateUnit}`}
        />
        <Legend wrapperStyle={{ fontSize: 12, color: "var(--wsn-text-muted)" }} />
        <Line type="monotone" dataKey="ipr" name="IPR (Inflow)" stroke="var(--wsn-oil)" dot={false} strokeWidth={2.25} connectNulls />
        <Line type="monotone" dataKey="vlp" name="VLP (Outflow)" stroke="var(--wsn-gas)" dot={false} strokeWidth={2.25} connectNulls />
        {opDatum.length > 0 && (
          <Scatter data={opDatum} dataKey="op" name="Operating Point" fill="#ffffff" shape="star" legendType="star" />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
