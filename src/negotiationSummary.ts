import {
  NegotiationSummary,
  SimulationScenario,
  SprintContext,
} from './types';
import { AdjustmentOption } from './scopeRecommender';
import { analyzeCompression } from './compressionAnalyzer';

// ---------------------------------------------------------------------------
// Summary generator (moved from estimateSimulator.ts)
// ---------------------------------------------------------------------------

/**
 * Builds a NegotiationSummary from simulated scenarios.
 * The summary captures the current compression state, all scenarios,
 * and a plain-language recommendation for sprint planning.
 */
export function generateNegotiationSummary(
  scenarios: SimulationScenario[],
  sprintContext: SprintContext
): NegotiationSummary {
  const asIs = scenarios.find((s) => s.name === 'As-Is');
  const currentState = asIs
    ? asIs.compressionAnalysis
    : analyzeCompression(0, sprintContext.availableSprintDays);

  let recommendation: string;
  switch (currentState.riskLevel) {
    case 'healthy':
      recommendation = 'Sprint scope is healthy. Proceed with the current plan.';
      break;
    case 'moderate':
      recommendation =
        'Sprint is moderately compressed. Consider deferring low-priority activities ' +
        'or requesting one additional day of capacity before committing.';
      break;
    case 'severe':
      recommendation =
        'Sprint is severely compressed. UX work will not fit as scoped. ' +
        'Present the Minimal Viable scenario to PM for scope negotiation.';
      break;
  }

  return {
    currentState,
    scenarios,
    recommendation,
    generatedAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Text formatter
// ---------------------------------------------------------------------------

const RISK_BADGE: Record<string, string> = {
  healthy: 'HEALTHY ✓',
  moderate: 'MODERATE',
  severe: 'SEVERE',
};

function pad(s: string, width: number): string {
  return s.padEnd(width);
}

function rpad(s: string, width: number): string {
  return s.padStart(width);
}

/**
 * Renders a NegotiationSummary as a human-readable text block
 * suitable for pasting into a sprint planning doc or PM message.
 */
export function formatNegotiationSummary(
  summary: NegotiationSummary,
  adjustments: AdjustmentOption[] | null
): string {
  const { currentState, scenarios, recommendation } = summary;
  const lines: string[] = [];

  // Header
  lines.push(
    `Sprint Capacity: ${currentState.availableSprintDays}d  |  ` +
    `UX Estimate: ${currentState.totalUXDays}d  |  ` +
    `Ratio: ${currentState.compressionRatio.toFixed(2)}  →  ${RISK_BADGE[currentState.riskLevel]}`
  );
  lines.push('');

  // Scenarios
  lines.push('Scenarios');
  for (const scenario of scenarios) {
    const ca = scenario.compressionAnalysis;
    const badge = RISK_BADGE[ca.riskLevel];
    lines.push(
      `  ${pad(scenario.name, 20)}` +
      `${rpad(ca.totalUXDays.toFixed(1) + 'd', 8)}` +
      `  ratio ${ca.compressionRatio.toFixed(2)}` +
      `   ${badge}`
    );
  }
  lines.push('');

  // Recommendation
  lines.push('Recommendation');
  lines.push(`  ${recommendation}`);

  // Scope adjustments (only when severe)
  if (adjustments && adjustments.length > 0) {
    lines.push('');
    lines.push('Scope Adjustments');
    for (const opt of adjustments) {
      const resolves = opt.resolvesSeverity ? '✓' : ' ';
      lines.push(
        `  ${resolves}  ${pad(opt.strategy, 32)}` +
        `saves ${rpad(opt.daysRecovered.toFixed(1) + 'd', 6)}` +
        `  →  ${opt.estimateResult.totalDays.toFixed(1)}d` +
        `   ratio ${opt.compressionRatio.toFixed(2)}`
      );
    }
  }

  return lines.join('\n');
}
