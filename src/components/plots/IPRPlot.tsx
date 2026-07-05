"use client";

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { RatePressurePoint } from "@/types/well";

export function IPRPlot({ curve, rateUnit = "STB/d", height = 360 }: { curve: RatePressurePoint[]; rateUnit?: string; height?: number }) {
  const data = curve.map((p) => ({ rate: p.rate, pressure: p.pressure }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
        <CartesianGrid stroke="var(--wsn-grid)" strokeDasharray="3 3" />
        <XAxis
          dataKey="rate"
          type="number"
          stroke="var(--wsn-text-faint)"
          tick={{ fill: "var(--wsn-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
          label={{ value: `Rate (${rateUnit})`, position: "insideBottom", offset: -5, fill: "var(--wsn-text-faint)", fontSize: 11 }}
        />
        <YAxis
          stroke="var(--wsn-text-faint)"
          tick={{ fill: "var(--wsn-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
          label={{ value: "Pwf (psi)", angle: -90, position: "insideLeft", fill: "var(--wsn-text-faint)", fontSize: 11 }}
        />
        <Tooltip
          contentStyle={{ background: "var(--wsn-panel-2)", border: "1px solid var(--wsn-border-strong)", borderRadius: 8, fontSize: 12 }}
          formatter={(value) => [`${Number(value).toFixed(0)} psi`, "Pwf"]}
          labelFormatter={(v) => `${Number(v).toFixed(0)} ${rateUnit}`}
        />
        <Line type="monotone" dataKey="pressure" stroke="var(--wsn-oil)" strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
