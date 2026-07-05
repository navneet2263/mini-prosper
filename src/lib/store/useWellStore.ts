"use client";

import { create } from "zustand";
import {
  WellConfiguration,
  IPRModelType,
  VLPModelType,
  LinearPIInputs,
  VogelInputs,
  GasDeliverabilityInputs,
  AnalyticalVLPInputs,
} from "@/types/well";

// Reasonable defaults so every page renders a meaningful result before the
// user has typed anything — typical for a moderate-productivity oil well.
const defaultWellConfig: WellConfiguration = {
  fluidType: "oil",
  waterHandling: "dry",
  general: {
    reservoirPressure: 3200,
    reservoirTemperature: 180,
    trueVerticalDepth: 8500,
    tubingLength: 8500,
    tubingInnerDiameter: 2.441,
    wellheadPressure: 150,
  },
  oil: {
    oilViscosity: 1.8,
    oilFVF: 1.25,
    oilDensity: 53,
    waterCut: 10,
    waterDensity: 62.4,
    waterViscosity: 0.6,
    gor: 450,
  },
  gas: {
    gasGravity: 0.65,
    gasViscosity: 0.018,
    gasZFactor: 0.88,
    gasTemperature: 180,
  },
};

const defaultLinearPI: LinearPIInputs = {
  permeability: 45,
  thickness: 35,
  drainageRadius: 1490,
  wellboreRadius: 0.354,
  skinFactor: 3,
  oilViscosity: 1.8,
  oilFVF: 1.25,
};

const defaultVogel: VogelInputs = {
  reservoirPressure: 3200,
  testRate: 1200,
  testFlowingPressure: 2000,
};

const defaultGasDeliverability: GasDeliverabilityInputs = {
  reservoirPressure: 3200,
  coefficientC: 0.0009,
  exponentN: 0.85,
};

const defaultAnalyticalVLP: AnalyticalVLPInputs = {
  wellheadPressure: 150,
  tubingLength: 8500,
  tubingInnerDiameter: 2.441,
  fluidDensity: 53,
  fluidSpecificGravity: 0.85,
  frictionFactor: 0.02,
  fluidViscosity: 1.8,
};

interface WellStoreState {
  wellConfig: WellConfiguration;
  iprModel: IPRModelType;
  vlpModel: VLPModelType;
  linearPIInputs: LinearPIInputs;
  vogelInputs: VogelInputs;
  gasDeliverabilityInputs: GasDeliverabilityInputs;
  analyticalVLPInputs: AnalyticalVLPInputs;
  maxRateForVLP: number;

  setWellConfig: (config: Partial<WellConfiguration>) => void;
  setGeneral: (general: Partial<WellConfiguration["general"]>) => void;
  setOil: (oil: Partial<WellConfiguration["oil"]>) => void;
  setGas: (gas: Partial<WellConfiguration["gas"]>) => void;
  setFluidType: (fluidType: WellConfiguration["fluidType"]) => void;
  setWaterHandling: (waterHandling: WellConfiguration["waterHandling"]) => void;

  setIPRModel: (model: IPRModelType) => void;
  setVLPModel: (model: VLPModelType) => void;
  setLinearPIInputs: (inputs: Partial<LinearPIInputs>) => void;
  setVogelInputs: (inputs: Partial<VogelInputs>) => void;
  setGasDeliverabilityInputs: (inputs: Partial<GasDeliverabilityInputs>) => void;
  setAnalyticalVLPInputs: (inputs: Partial<AnalyticalVLPInputs>) => void;
  setMaxRateForVLP: (rate: number) => void;
}

export const useWellStore = create<WellStoreState>((set) => ({
  wellConfig: defaultWellConfig,
  iprModel: "linear-pi",
  vlpModel: "analytical",
  linearPIInputs: defaultLinearPI,
  vogelInputs: defaultVogel,
  gasDeliverabilityInputs: defaultGasDeliverability,
  analyticalVLPInputs: defaultAnalyticalVLP,
  maxRateForVLP: 6000,

  setWellConfig: (config) => set((s) => ({ wellConfig: { ...s.wellConfig, ...config } })),
  setGeneral: (general) => set((s) => ({ wellConfig: { ...s.wellConfig, general: { ...s.wellConfig.general, ...general } } })),
  setOil: (oil) => set((s) => ({ wellConfig: { ...s.wellConfig, oil: { ...s.wellConfig.oil, ...oil } } })),
  setGas: (gas) => set((s) => ({ wellConfig: { ...s.wellConfig, gas: { ...s.wellConfig.gas, ...gas } } })),
  setFluidType: (fluidType) => set((s) => ({ wellConfig: { ...s.wellConfig, fluidType } })),
  setWaterHandling: (waterHandling) => set((s) => ({ wellConfig: { ...s.wellConfig, waterHandling } })),

  setIPRModel: (iprModel) => set({ iprModel }),
  setVLPModel: (vlpModel) => set({ vlpModel }),
  setLinearPIInputs: (inputs) => set((s) => ({ linearPIInputs: { ...s.linearPIInputs, ...inputs } })),
  setVogelInputs: (inputs) => set((s) => ({ vogelInputs: { ...s.vogelInputs, ...inputs } })),
  setGasDeliverabilityInputs: (inputs) => set((s) => ({ gasDeliverabilityInputs: { ...s.gasDeliverabilityInputs, ...inputs } })),
  setAnalyticalVLPInputs: (inputs) => set((s) => ({ analyticalVLPInputs: { ...s.analyticalVLPInputs, ...inputs } })),
  setMaxRateForVLP: (maxRateForVLP) => set({ maxRateForVLP }),
}));
