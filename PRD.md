# UX Estimation Copilot

## Purpose

A Copilot agent that helps UX Designers and Researchers estimate work realistically within sprint constraints and Windows release cadence.

The system should help teams:

- estimate UX effort using structured templates
- detect sprint compression
- propose scope adjustments
- simulate estimation scenarios
- generate negotiation summaries for sprint planning

The goal is to prevent silent compression of UX work.

## Users

Primary
- UX Designers
- UX Researchers

Secondary
- Design Managers
- Product Managers

## Core Capabilities

1. Template-based estimation
2. Effort calculation
3. Sprint compression detection
4. Scope adjustment suggestions
5. Scenario simulation
6. Negotiation summary output

## Estimation Model

Each activity block contains:

- baselineDays
- multiplier

Adjusted effort:

adjustedDays = baselineDays × multiplier

Total estimate:

totalDays = sum(adjustedDays)

## Compression Analysis

compressionRatio = totalUXDays / availableSprintDays

Risk levels:

<1.0 = healthy  
1.0–1.2 = moderate  
>1.2 = severe

## Non Goals

- No task tracking
- No project management
- No milestone planning