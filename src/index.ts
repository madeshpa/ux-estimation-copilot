import { ActivityBlock, SprintContext, TemplateDefinition, EstimateResult, CompressionAnalysis, SimulationScenario, NegotiationSummary } from './types';
import { loadTemplate, listTemplates, listTemplateIds } from './templateLoader';
import { calculateEstimate, summarizeByCategory } from './estimateCalculator';
import { analyzeCompression, getRiskLevel } from './compressionAnalyzer';
import { suggestAdjustments, AdjustmentOption } from './scopeRecommender';
import { simulateScenarios } from './estimateSimulator';
import { generateNegotiationSummary, formatNegotiationSummary } from './negotiationSummary';

// ---------------------------------------------------------------------------
// Public API types
// ---------------------------------------------------------------------------

export interface EstimationInput {
  /** ID of a built-in template. Required when `template` is not provided. */
  templateId?: string;
  /** Inline template definition. Supercedes `templateId` when provided. */
  template?: TemplateDefinition;
  sprintContext: SprintContext;
  /**
   * Override multipliers per activity before calculating.
   * Key: activity id  Value: new multiplier
   */
  multiplierOverrides?: Record<string, number>;
}

export interface EstimationOutput {
  template: TemplateDefinition;
  estimate: EstimateResult;
  compression: CompressionAnalysis;
  /** null when ratio ≤ 1.2 — no adjustment needed */
  adjustments: AdjustmentOption[] | null;
  scenarios: SimulationScenario[];
  summary: NegotiationSummary;
  /** Ready-to-use text for sprint planning conversations */
  formatted: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function applyMultiplierOverrides(
  activities: ActivityBlock[],
  overrides: Record<string, number>
): ActivityBlock[] {
  return activities.map((a) =>
    a.id in overrides ? { ...a, multiplier: overrides[a.id] } : a
  );
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

/**
 * Runs a complete estimation flow for a given template and sprint context.
 *
 * Flow:
 *   loadTemplate → applyOverrides → calculateEstimate → analyzeCompression
 *   → suggestAdjustments → simulateScenarios → generateNegotiationSummary
 *   → formatNegotiationSummary
 */
export function runEstimation(input: EstimationInput): EstimationOutput {
  if (!input.template && !input.templateId) {
    throw new Error('Either templateId or template must be provided.');
  }
  const template: TemplateDefinition = input.template ?? loadTemplate(input.templateId!);

  const activities = input.multiplierOverrides
    ? applyMultiplierOverrides(template.activities, input.multiplierOverrides)
    : template.activities;

  const estimate = calculateEstimate(activities);
  const compression = analyzeCompression(
    estimate.totalDays,
    input.sprintContext.availableSprintDays
  );
  const adjustments = suggestAdjustments(
    activities,
    input.sprintContext.availableSprintDays
  );
  const scenarios = simulateScenarios(activities, input.sprintContext);
  const summary = generateNegotiationSummary(scenarios, input.sprintContext);
  const formatted = formatNegotiationSummary(summary, adjustments);

  return { template, estimate, compression, adjustments, scenarios, summary, formatted };
}

// ---------------------------------------------------------------------------
// Re-exports — import everything from one place
// ---------------------------------------------------------------------------

export { loadTemplate, listTemplates, listTemplateIds } from './templateLoader';
export { calculateEstimate, summarizeByCategory } from './estimateCalculator';
export { analyzeCompression, getRiskLevel } from './compressionAnalyzer';
export { suggestAdjustments } from './scopeRecommender';
export type { AdjustmentOption } from './scopeRecommender';
export { simulateScenarios } from './estimateSimulator';
export { generateNegotiationSummary, formatNegotiationSummary } from './negotiationSummary';
export * from './types';

// ---------------------------------------------------------------------------
// Example — run with: npx ts-node src/index.ts
// ---------------------------------------------------------------------------

if (require.main === module) {
  const output = runEstimation({
    templateId: 'ux-feature-design',
    sprintContext: {
      sprintName: 'Sprint 24',
      availableSprintDays: 10,
    },
  });

  console.log(`Template: ${output.template.name}\n`);
  console.log(output.formatted);
}
