// ============================================================================
// SENSITIVITY ANALYSIS
//
// Sweeps a single input parameter across a range of values while holding
// everything else constant, recalculating the IPR curve, VLP curve, and
// resulting operating point for each case. This isolates the effect of one
// variable at a time (e.g. skin damage, tubing size, reservoir depletion).
//
// Sensitivity is run against the Linear PI IPR model and the Simple
// Analytical VLP model, since those are the two fully implemented models
// with a complete set of physical inputs to perturb.
// ============================================================================

import { LinearPIInputs, AnalyticalVLPInputs, SensitivityParameter, SensitivityCase, SensitivityRun } from "@/types/well";
import { generateLinearPIIPR } from "./ipr";
import { generateAnalyticalVLP } from "./vlp";
import { findOperatingPoint } from "./nodal";

export interface SensitivityBaseInputs {
  linearPI: LinearPIInputs;
  reservoirPressure: number;
  vlp: AnalyticalVLPInputs;
  oilDensity: number; // lb/ft3, used to remix fluid density when water cut is varied
  waterDensity: number; // lb/ft3
  maxRateForVLP: number; // upper bound of the rate axis used to build the VLP curve
}

const PARAMETER_LABELS: Record<SensitivityParameter, (v: number) => string> = {
  reservoirPressure: (v) => `Pr = ${v.toFixed(0)} psi`,
  skinFactor: (v) => `S = ${v.toFixed(1)}`,
  permeability: (v) => `k = ${v.toFixed(0)} md`,
  tubingID: (v) => `ID = ${v.toFixed(2)} in`,
  wellheadPressure: (v) => `Pwh = ${v.toFixed(0)} psi`,
  waterCut: (v) => `WC = ${v.toFixed(0)} %`,
  oilViscosity: (v) => `\u03bco = ${v.toFixed(2)} cp`,
};

function buildCase(
  parameter: SensitivityParameter,
  value: number,
  base: SensitivityBaseInputs
): SensitivityCase {
  // Clone base structures so each case is fully independent.
  const linearPI: LinearPIInputs = { ...base.linearPI };
  const vlp: AnalyticalVLPInputs = { ...base.vlp };
  let reservoirPressure = base.reservoirPressure;

  switch (parameter) {
    case "reservoirPressure":
      reservoirPressure = value;
      break;
    case "skinFactor":
      linearPI.skinFactor = value;
      break;
    case "permeability":
      linearPI.permeability = value;
      break;
    case "tubingID":
      vlp.tubingInnerDiameter = value;
      break;
    case "wellheadPressure":
      vlp.wellheadPressure = value;
      break;
    case "oilViscosity":
      linearPI.oilViscosity = value;
      break;
    case "waterCut": {
      // Re-mix fluid density using a simple volumetric weighting between
      // oil and water density as water cut (%) changes.
      const wc = value / 100;
      vlp.fluidDensity = wc * base.waterDensity + (1 - wc) * base.oilDensity;
      vlp.fluidSpecificGravity = vlp.fluidDensity / 62.4;
      break;
    }
  }

  const ipr = generateLinearPIIPR(linearPI, reservoirPressure);
  const vlpResult = generateAnalyticalVLP(vlp, base.maxRateForVLP);
  const operatingPoint = findOperatingPoint(ipr.curve, vlpResult.curve);

  return {
    parameter,
    value,
    label: PARAMETER_LABELS[parameter](value),
    ipr: ipr.curve,
    vlp: vlpResult.curve,
    operatingPoint,
  };
}

export function runSensitivity(
  parameter: SensitivityParameter,
  values: number[],
  base: SensitivityBaseInputs
): SensitivityRun {
  const baseValueMap: Record<SensitivityParameter, number> = {
    reservoirPressure: base.reservoirPressure,
    skinFactor: base.linearPI.skinFactor,
    permeability: base.linearPI.permeability,
    tubingID: base.vlp.tubingInnerDiameter,
    wellheadPressure: base.vlp.wellheadPressure,
    waterCut: 0,
    oilViscosity: base.linearPI.oilViscosity,
  };

  const cases = values.map((v) => buildCase(parameter, v, base));

  return {
    parameter,
    baseValue: baseValueMap[parameter],
    cases,
  };
}

/** Convenience helper: builds a sensible default sweep of values around a base value. */
export function defaultSweepValues(parameter: SensitivityParameter, baseValue: number): number[] {
  switch (parameter) {
    case "reservoirPressure":
      return [baseValue * 0.6, baseValue * 0.8, baseValue, baseValue * 1.1].filter((v) => v > 0);
    case "skinFactor":
      return [0, 2, 5, 10, 20];
    case "permeability":
      return [baseValue * 0.5, baseValue * 0.75, baseValue, baseValue * 1.5];
    case "tubingID":
      return [baseValue * 0.7, baseValue * 0.85, baseValue, baseValue * 1.2];
    case "wellheadPressure":
      return [baseValue * 0.5, baseValue * 0.75, baseValue, baseValue * 1.5].filter((v) => v > 0);
    case "waterCut":
      return [0, 25, 50, 75];
    case "oilViscosity":
      return [baseValue * 0.5, baseValue, baseValue * 2, baseValue * 4];
    default:
      return [baseValue];
  }
}
