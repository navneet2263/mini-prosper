# Mini-PROSPER: Well Performance & Nodal Analysis Simulator

## Overview

Mini-PROSPER is a web-based petroleum engineering application designed to perform well performance analysis and production optimization studies. The project is inspired by industry-standard production engineering software workflows and focuses on combining reservoir inflow performance (IPR) and vertical lift performance (VLP) to determine the operating conditions of a producing well.

The objective of this project is to provide an interactive platform for petroleum engineers and students to understand well deliverability, pressure-rate relationships, nodal analysis, and production optimization concepts.

---

## Features

### Reservoir Inflow Performance (IPR)

Supports multiple IPR models:

- Linear Productivity Index (PI) Model
- Vogel IPR Correlation
- Fetkovich IPR Model
- Gas Well Deliverability Models

Used for analyzing reservoir capability and predicting production rates under different flowing bottom-hole pressures.

---

### Vertical Lift Performance (VLP)

Models tubing performance by considering pressure losses occurring during fluid flow from the reservoir to the surface.

VLP analysis includes:

- Hydrostatic pressure effects
- Frictional pressure losses
- Tubing performance behavior
- Flow rate vs pressure relationship

---

### Nodal Analysis

Integrated IPR-VLP analysis to determine:

- Well operating point
- Optimum production rate
- Flowing bottom-hole pressure
- Well deliverability

The intersection of IPR and VLP curves represents the stable operating condition of the well.

---

### Sensitivity Analysis

Evaluate the impact of changing important production parameters:

- Reservoir pressure
- Tubing parameters
- Wellhead pressure
- Fluid and production conditions

Helps understand production optimization opportunities.

---

### Interactive Visualization

- Dynamic IPR curves
- VLP curves
- Operating point visualization
- Production performance plots

---

## Engineering Concepts Used

This project integrates fundamental petroleum engineering principles including:

- Reservoir Engineering
- Production Engineering
- Nodal Analysis
- Multiphase Flow Concepts
- Well Performance Optimization
- Artificial Lift Screening Concepts

---

## Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Calculations
- TypeScript-based engineering calculation modules

### Visualization
- Interactive charts and graphical analysis

---

## Project Structure
