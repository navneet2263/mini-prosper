// ============================================================================
// NODAL ANALYSIS SOLVER
//
// The bottomhole (sandface) is used as the solution node. The operating
// point is where the reservoir's ability to deliver fluid (IPR) equals the
// tubing's requirement to lift that fluid to surface (VLP):
//
//   Pwf_IPR(q) = Pwf_VLP(q)
//
// Both curves are discretized point sets, so the intersection is found by
// resampling both onto a shared rate grid and locating the sign change of
// (Pwf_IPR - Pwf_VLP), then linearly interpolating within that bracket.
// ============================================================================

import { RatePressurePoint, IPRResult, VLPResult, OperatingPoint, NodalResult } from "@/types/well";

/** Linear interpolation of pressure at a given rate along a sorted curve. */
function interpolatePressure(curve: RatePressurePoint[], rate: number): number | null {
  if (curve.length < 2) return null;
  const sorted = [...curve].sort((a, b) => a.rate - b.rate);

  if (rate < sorted[0].rate || rate > sorted[sorted.length - 1].rate) return null;

  for (let i = 0; i < sorted.length - 1; i++) {
    const p0 = sorted[i];
    const p1 = sorted[i + 1];
    if (rate >= p0.rate && rate <= p1.rate) {
      if (p1.rate === p0.rate) return p0.pressure;
      const t = (rate - p0.rate) / (p1.rate - p0.rate);
      return p0.pressure + t * (p1.pressure - p0.pressure);
    }
  }
  return null;
}

export function findOperatingPoint(
  iprCurve: RatePressurePoint[],
  vlpCurve: RatePressurePoint[],
  steps: number = 500
): OperatingPoint {
  const iprSorted = [...iprCurve].sort((a, b) => a.rate - b.rate);
  const vlpSorted = [...vlpCurve].sort((a, b) => a.rate - b.rate);

  if (iprSorted.length < 2 || vlpSorted.length < 2) {
    return { rate: 0, pressure: 0, found: false };
  }

  const minRate = Math.max(iprSorted[0].rate, vlpSorted[0].rate);
  const maxRate = Math.min(iprSorted[iprSorted.length - 1].rate, vlpSorted[vlpSorted.length - 1].rate);

  if (maxRate <= minRate) {
    return { rate: 0, pressure: 0, found: false };
  }

  const step = (maxRate - minRate) / steps;
  let prevRate = minRate;
  let prevDiff = (interpolatePressure(iprSorted, minRate) ?? 0) - (interpolatePressure(vlpSorted, minRate) ?? 0);

  for (let i = 1; i <= steps; i++) {
    const rate = minRate + step * i;
    const iprP = interpolatePressure(iprSorted, rate);
    const vlpP = interpolatePressure(vlpSorted, rate);
    if (iprP === null || vlpP === null) continue;

    const diff = iprP - vlpP;

    if (prevDiff === 0) {
      return { rate: prevRate, pressure: interpolatePressure(iprSorted, prevRate) ?? 0, found: true };
    }

    // Sign change between prevDiff and diff -> intersection lies in this bracket
    if (prevDiff > 0 !== diff > 0) {
      const t = prevDiff / (prevDiff - diff);
      const solutionRate = prevRate + t * (rate - prevRate);
      const solutionPressure = interpolatePressure(iprSorted, solutionRate) ?? 0;
      return { rate: solutionRate, pressure: solutionPressure, found: true };
    }

    prevRate = rate;
    prevDiff = diff;
  }

  return { rate: 0, pressure: 0, found: false };
}

export function runNodalAnalysis(ipr: IPRResult, vlp: VLPResult): NodalResult {
  const operatingPoint = findOperatingPoint(ipr.curve, vlp.curve);
  return { ipr, vlp, operatingPoint };
}
