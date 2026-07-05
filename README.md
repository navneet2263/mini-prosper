# WellSim — Production Well Performance Simulator

A simplified, PROSPER-style **web-based nodal analysis tool** for vertical oil and gas wells, built with Next.js, TypeScript, React, and Recharts.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm run start
```

## Workflow

1. **Well Configuration** (`/well-config`) — general well data + oil/gas PVT inputs (user-supplied, no correlations).
2. **Reservoir Inflow / IPR** (`/ipr`) — Linear PI, Vogel, or Gas Deliverability models.
3. **Vertical Lift Performance / VLP** (`/vlp`) — Simple analytical VLP (Darcy-Weisbach friction + hydrostatic head); Hagedorn-Brown is scaffolded but not implemented.
4. **Nodal Analysis** (`/nodal`) — numerically intersects the IPR and VLP curves at the bottomhole node to find the operating point.
5. **Sensitivity Analysis** (`/sensitivity`) — sweeps reservoir, tubing, and fluid parameters and overlays the resulting curves.
6. **Report Summary** (`/report`) — consolidated results with a Markdown export.
7. **Limitations & Scope** (`/limitations`) — documents current assumptions and the future upgrade roadmap.

## Project Structure

```
src/
  app/                     Next.js App Router pages (one per workflow stage)
  components/
    layout/                Sidebar (wellbore depth-rail nav), TopBar, AppShell
    forms/                 WellInputForm, IPRModelSelector, VLPModelSelector, ReportGenerator
    plots/                 IPRPlot, NodalPlot, SensitivityPlot (Recharts)
    ui/                    Field, SelectField, Panel, MetricCard, PageHeader
  lib/
    calculations/
      ipr.ts               Linear PI, Vogel, Gas Deliverability models
      vlp.ts                Analytical VLP + Hagedorn-Brown placeholder architecture
      nodal.ts              IPR/VLP intersection solver (numerical interpolation)
      sensitivity.ts         Parameter sweep engine
    store/
      useWellStore.ts        Zustand store holding well config + model inputs across pages
  types/
    well.ts                  TypeScript interfaces for all engineering inputs/outputs
```

Calculations are fully separated from the UI — every formula lives in `lib/calculations/` with comments explaining
the underlying petroleum engineering relationship, so the logic can be audited, unit tested, or defended
independently of the dashboard.

## Engineering Scope

See the in-app **Limitations & Scope** page for the full list. In short: vertical wells only, constant/user-supplied
PVT properties (no correlations), single-phase analytical VLP (Hagedorn-Brown and Beggs-Brill are future work), and
no artificial lift or transient reservoir modeling. This is a screening-level teaching and portfolio tool, not a
substitute for commercial nodal analysis software.
