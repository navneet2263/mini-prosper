// ============================================================================
// VERTICAL LIFT PERFORMANCE (VLP) MODELS
//
// VLP describes the pressure required at the bottom of the tubing (Pwf) to
// lift a given rate to surface against a fixed wellhead pressure, accounting
// for the hydrostatic (elevation) and frictional pressure losses in the
// tubing string.
// ============================================================================

import {
  AnalyticalVLPInputs,
  HagedornBrownPlaceholderInputs,
  RatePressurePoint,
  VLPResult,
} from "@/types/well";

const CURVE_RESOLUTION = 40;
const GC = 32.174; // gravitational constant, lbm-ft / (lbf-s^2)
const BBL_TO_FT3 = 5.614583; // ft3 per stock-tank barrel
const SECONDS_PER_DAY = 86400;

/**
 * Cross-sectional flow area of the tubing, in ft^2, from an inner diameter
 * given in inches.
 */
export function tubingAreaFt2(idInches: number): number {
  const idFt = idInches / 12;
  return (Math.PI / 4) * idFt * idFt;
}

/**
 * Superficial fluid velocity in the tubing, ft/s, from a liquid rate in
 * STB/day (barrels of liquid at stock-tank conditions, used here as a
 * simplification in place of full multiphase in-situ rate).
 */
export function velocityFtPerSec(rateSTBperDay: number, idInches: number): number {
  const areaFt2 = tubingAreaFt2(idInches);
  if (areaFt2 <= 0) return 0;
  const ft3PerDay = rateSTBperDay * BBL_TO_FT3;
  const ft3PerSec = ft3PerDay / SECONDS_PER_DAY;
  return ft3PerSec / areaFt2;
}

// ----------------------------------------------------------------------------
// OPTION 1 — SIMPLE ANALYTICAL VLP
//
//   Pwf = Pwh + dPh + dPf
//
//   Hydrostatic:   dPh = 0.433 * SG * Depth                (psi)
//   Friction:      dPf = f (L/D) (rho * v^2 / 2) / (gc)     (converted to psi)
//   Velocity:      v = q / A
//
// This model treats the fluid as a single-phase column of constant density
// and a constant (user- or default-supplied) Darcy friction factor — it does
// not model liquid holdup, slip, or flow regime changes. It is a first-order
// approximation suitable for quick nodal analysis and screening studies.
// ----------------------------------------------------------------------------

export function hydrostaticPressureDrop(specificGravity: number, depthFt: number): number {
  // 0.433 psi/ft is the gradient of fresh water (62.4 lb/ft3); scaling by
  // specific gravity adapts it to the produced fluid.
  return 0.433 * specificGravity * depthFt;
}

export function frictionPressureDrop(
  frictionFactor: number,
  lengthFt: number,
  idInches: number,
  densityLbFt3: number,
  velocityFtPerSecVal: number
): number {
  const idFt = idInches / 12;
  if (idFt <= 0) return 0;

  // Darcy-Weisbach: dP (lbf/ft^2) = f * (L/D) * (rho * v^2) / (2 * gc)
  const dPLbfPerFt2 =
    frictionFactor * (lengthFt / idFt) * (densityLbFt3 * velocityFtPerSecVal * velocityFtPerSecVal) / (2 * GC);

  // Convert lbf/ft^2 to psi (lbf/in^2): divide by 144 in^2/ft^2
  return dPLbfPerFt2 / 144;
}

export function requiredFlowingBottomholePressure(
  rateSTBperDay: number,
  inputs: AnalyticalVLPInputs
): number {
  const { wellheadPressure, tubingLength, tubingInnerDiameter, fluidDensity, fluidSpecificGravity, frictionFactor } = inputs;

  const dPh = hydrostaticPressureDrop(fluidSpecificGravity, tubingLength);
  const v = velocityFtPerSec(rateSTBperDay, tubingInnerDiameter);
  const dPf = frictionPressureDrop(frictionFactor, tubingLength, tubingInnerDiameter, fluidDensity, v);

  return wellheadPressure + dPh + dPf;
}

export function generateAnalyticalVLP(
  inputs: AnalyticalVLPInputs,
  maxRate: number
): VLPResult {
  const curve: RatePressurePoint[] = [];

  for (let i = 0; i <= CURVE_RESOLUTION; i++) {
    // Skip q = 0 to avoid a degenerate velocity term; start just above zero.
    const rate = (maxRate / CURVE_RESOLUTION) * i;
    const pwf = requiredFlowingBottomholePressure(rate, inputs);
    curve.push({ rate, pressure: pwf });
  }

  return {
    model: "analytical",
    curve,
    inputs,
  };
}

// ----------------------------------------------------------------------------
// OPTION 2 — HAGEDORN-BROWN CORRELATION (PLACEHOLDER ARCHITECTURE)
//
// This is intentionally NOT fully implemented. The functions below define
// the clean interface future work should fill in: liquid holdup, two-phase
// Reynolds number, two-phase friction factor, and the multiphase pressure
// gradient equation. They currently return a not-implemented result so the
// UI can display this option as "Coming soon" while keeping the module
// boundary correct.
// ----------------------------------------------------------------------------

/** Future: compute liquid holdup (fraction) from the Hagedorn-Brown correlation. */
export function calculateLiquidHoldup(/* params: HB holdup inputs */): number {
  throw new Error("Hagedorn-Brown liquid holdup calculation not yet implemented.");
}

/** Future: compute the two-phase Reynolds number for friction factor lookup. */
export function calculateTwoPhaseReynoldsNumber(/* params: HB Reynolds inputs */): number {
  throw new Error("Hagedorn-Brown Reynolds number calculation not yet implemented.");
}

/** Future: compute the two-phase friction factor (Moody chart / correlation). */
export function calculateTwoPhaseFrictionFactor(/* params: HB friction inputs */): number {
  throw new Error("Hagedorn-Brown friction factor calculation not yet implemented.");
}

/** Future: integrate the multiphase pressure gradient equation over depth. */
export function calculateMultiphasePressureGradient(/* params: HB gradient inputs */): number {
  throw new Error("Hagedorn-Brown multiphase gradient calculation not yet implemented.");
}

export function generateHagedornBrownPlaceholder(
  inputs: HagedornBrownPlaceholderInputs
): VLPResult {
  return {
    model: "hagedorn-brown-placeholder",
    curve: [],
    inputs,
  };
}
