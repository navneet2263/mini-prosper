// ============================================================================
// CORE ENGINEERING TYPES
// Units are fixed to US field units throughout the app (documented per field).
// ============================================================================

export type FluidType = "oil" | "gas";
export type WaterHandling = "dry" | "withWater";

export type IPRModelType = "linear-pi" | "vogel" | "gas-deliverability";
export type VLPModelType = "analytical" | "hagedorn-brown-placeholder";

/** Page 1 — General well data, common to oil and gas wells */
export interface GeneralWellData {
  reservoirPressure: number; // Pr, psi
  reservoirTemperature: number; // deg F
  trueVerticalDepth: number; // TVD, ft
  tubingLength: number; // L, ft
  tubingInnerDiameter: number; // ID, in
  wellheadPressure: number; // Pwh, psi
}

/** Oil well PVT / fluid inputs (user supplied, no correlations computed) */
export interface OilFluidData {
  oilViscosity: number; // cp
  oilFVF: number; // Bo, rb/STB
  oilDensity: number; // lb/ft3
  waterCut: number; // %
  waterDensity: number; // lb/ft3
  waterViscosity: number; // cp
  gor: number; // scf/STB
}

/** Gas well PVT inputs (user supplied, no correlations computed) */
export interface GasFluidData {
  gasGravity: number; // dimensionless (air = 1)
  gasViscosity: number; // cp
  gasZFactor: number; // dimensionless
  gasTemperature: number; // deg F (flowing temperature used in gas calcs)
}

export interface WellConfiguration {
  fluidType: FluidType;
  waterHandling: WaterHandling;
  general: GeneralWellData;
  oil: OilFluidData;
  gas: GasFluidData;
}

// ---------------------------------------------------------------------------
// IPR (Inflow Performance Relationship)
// ---------------------------------------------------------------------------

export interface LinearPIInputs {
  permeability: number; // k, md
  thickness: number; // h, ft
  drainageRadius: number; // re, ft
  wellboreRadius: number; // rw, ft
  skinFactor: number; // S, dimensionless
  oilViscosity: number; // cp
  oilFVF: number; // rb/STB
}

export interface VogelInputs {
  reservoirPressure: number; // Pr, psi
  testRate: number; // qtest, STB/d
  testFlowingPressure: number; // Pwf_test, psi
}

export interface GasDeliverabilityInputs {
  reservoirPressure: number; // Pr, psi
  coefficientC: number; // C, deliverability coefficient
  exponentN: number; // n, dimensionless (typically 0.5 - 1.0)
}

/** A single point on an IPR or VLP curve */
export interface RatePressurePoint {
  rate: number; // STB/d (oil) or Mscf/d (gas)
  pressure: number; // psi
}

export interface IPRResult {
  model: IPRModelType;
  curve: RatePressurePoint[];
  productivityIndex?: number; // J, STB/d/psi (linear PI model only)
  qMax?: number; // AOF / max rate, for Vogel and gas models
  inputs: LinearPIInputs | VogelInputs | GasDeliverabilityInputs;
}

// ---------------------------------------------------------------------------
// VLP (Vertical Lift Performance)
// ---------------------------------------------------------------------------

export interface AnalyticalVLPInputs {
  wellheadPressure: number; // Pwh, psi
  tubingLength: number; // L, ft (~ true vertical depth for vertical wells)
  tubingInnerDiameter: number; // in
  fluidDensity: number; // lb/ft3 (mixture density)
  fluidSpecificGravity: number; // SG relative to water
  frictionFactor: number; // Moody/Darcy friction factor (dimensionless)
  fluidViscosity: number; // cp, used for Reynolds-informed friction factor
}

export interface HagedornBrownPlaceholderInputs {
  wellheadPressure: number;
  tubingLength: number;
  tubingInnerDiameter: number;
  note: string;
}

export interface VLPResult {
  model: VLPModelType;
  curve: RatePressurePoint[];
  inputs: AnalyticalVLPInputs | HagedornBrownPlaceholderInputs;
}

// ---------------------------------------------------------------------------
// Nodal Analysis
// ---------------------------------------------------------------------------

export interface OperatingPoint {
  rate: number; // STB/d or Mscf/d
  pressure: number; // psi (FBHP at solution node)
  found: boolean;
}

export interface NodalResult {
  ipr: IPRResult;
  vlp: VLPResult;
  operatingPoint: OperatingPoint;
}

// ---------------------------------------------------------------------------
// Sensitivity Analysis
// ---------------------------------------------------------------------------

export type SensitivityParameter =
  | "reservoirPressure"
  | "skinFactor"
  | "permeability"
  | "tubingID"
  | "wellheadPressure"
  | "waterCut"
  | "oilViscosity";

export interface SensitivityCase {
  parameter: SensitivityParameter;
  value: number;
  label: string;
  ipr: RatePressurePoint[];
  vlp: RatePressurePoint[];
  operatingPoint: OperatingPoint;
}

export interface SensitivityRun {
  parameter: SensitivityParameter;
  baseValue: number;
  cases: SensitivityCase[];
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

export interface ReportData {
  wellConfig: WellConfiguration;
  iprModel: IPRModelType;
  vlpModel: VLPModelType;
  iprResult: IPRResult | null;
  vlpResult: VLPResult | null;
  nodalResult: NodalResult | null;
  sensitivityRuns: SensitivityRun[];
  generatedAt: string;
}
