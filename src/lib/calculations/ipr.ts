// ============================================================================
// RESERVOIR INFLOW PERFORMANCE RELATIONSHIP (IPR) MODELS
//
// Three models are implemented, each valid for a different reservoir /
// fluid regime. All models return a discretized curve of (rate, Pwf) points
// so they can be plotted and intersected with a VLP curve during nodal
// analysis.
// ============================================================================

import {
  LinearPIInputs,
  VogelInputs,
  GasDeliverabilityInputs,
  RatePressurePoint,
  IPRResult,
} from "@/types/well";

const CURVE_RESOLUTION = 40; // number of points generated per IPR curve

// ----------------------------------------------------------------------------
// MODEL 1 — LINEAR PRODUCTIVITY INDEX (PI) MODEL
// Application: undersaturated oil reservoirs, single-phase liquid flow above
// bubble point, where rate varies linearly with drawdown.
//
// Darcy radial flow (steady state, field units):
//
//         0.00708 * k * h
//   J = ----------------------------------
//        mu_o * Bo * ( ln(re/rw) - 0.75 + S )
//
//   q = J * (Pr - Pwf)
// ----------------------------------------------------------------------------

export function calculateProductivityIndex(inputs: LinearPIInputs): number {
  const { permeability: k, thickness: h, drainageRadius: re, wellboreRadius: rw, skinFactor: S, oilViscosity: mu, oilFVF: Bo } = inputs;

  const denominator = mu * Bo * (Math.log(re / rw) - 0.75 + S);
  if (denominator <= 0) {
    // Guard against non-physical inputs (e.g. extreme negative skin) that
    // would make J infinite or negative.
    return 0;
  }
  const J = (0.00708 * k * h) / denominator;
  return J;
}

export function generateLinearPIIPR(
  inputs: LinearPIInputs,
  reservoirPressure: number
): IPRResult {
  const J = calculateProductivityIndex(inputs);
  const curve: RatePressurePoint[] = [];

  for (let i = 0; i <= CURVE_RESOLUTION; i++) {
    const pwf = reservoirPressure * (1 - i / CURVE_RESOLUTION);
    const rate = J * (reservoirPressure - pwf);
    curve.push({ rate, pressure: pwf });
  }

  return {
    model: "linear-pi",
    curve,
    productivityIndex: J,
    inputs,
  };
}

// ----------------------------------------------------------------------------
// MODEL 2 — VOGEL IPR
// Application: saturated (below bubble-point) oil reservoirs, where gas
// evolves in the formation and relative permeability effects curve the IPR.
//
//   qmax = qtest / [ 1 - 0.2(Pwf/Pr) - 0.8(Pwf/Pr)^2 ]
//   q    = qmax * [ 1 - 0.2(Pwf/Pr) - 0.8(Pwf/Pr)^2 ]
// ----------------------------------------------------------------------------

function vogelDimensionlessFlow(pwfOverPr: number): number {
  return 1 - 0.2 * pwfOverPr - 0.8 * pwfOverPr * pwfOverPr;
}

export function calculateVogelQMax(inputs: VogelInputs): number {
  const { reservoirPressure: Pr, testRate: qtest, testFlowingPressure: pwfTest } = inputs;
  const ratio = pwfTest / Pr;
  const denom = vogelDimensionlessFlow(ratio);
  if (denom <= 0) return 0;
  return qtest / denom;
}

export function generateVogelIPR(inputs: VogelInputs): IPRResult {
  const { reservoirPressure: Pr } = inputs;
  const qMax = calculateVogelQMax(inputs);
  const curve: RatePressurePoint[] = [];

  for (let i = 0; i <= CURVE_RESOLUTION; i++) {
    const pwf = Pr * (1 - i / CURVE_RESOLUTION);
    const ratio = pwf / Pr;
    const rate = qMax * vogelDimensionlessFlow(ratio);
    curve.push({ rate, pressure: pwf });
  }

  return {
    model: "vogel",
    curve,
    qMax,
    inputs,
  };
}

// ----------------------------------------------------------------------------
// MODEL 3 — GAS WELL DELIVERABILITY (pressure-squared / empirical method)
// Application: gas wells, simplified deliverability equation. The
// pseudo-pressure method is intentionally NOT implemented (per scope).
//
//   qg = C * (Pr^2 - Pwf^2)^n
// ----------------------------------------------------------------------------

export function generateGasDeliverabilityIPR(inputs: GasDeliverabilityInputs): IPRResult {
  const { reservoirPressure: Pr, coefficientC: C, exponentN: n } = inputs;
  const curve: RatePressurePoint[] = [];

  for (let i = 0; i <= CURVE_RESOLUTION; i++) {
    const pwf = Pr * (1 - i / CURVE_RESOLUTION);
    const deltaPSquared = Math.max(Pr * Pr - pwf * pwf, 0);
    const rate = C * Math.pow(deltaPSquared, n);
    curve.push({ rate, pressure: pwf });
  }

  // AOF = Absolute Open Flow potential, i.e. rate at Pwf = 0
  const qMax = C * Math.pow(Pr * Pr, n);

  return {
    model: "gas-deliverability",
    curve,
    qMax,
    inputs,
  };
}
