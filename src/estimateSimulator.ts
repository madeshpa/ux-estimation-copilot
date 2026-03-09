import { ActivityBlock, SimulationScenario, SprintContext } from './types';
import { calculateEstimate } from './estimateCalculator';
import { analyzeCompression } from './compressionAnalyzer';

// ---------------------------------------------------------------------------
// Internal helpers — pure transformations, no AI-generated math
// ---------------------------------------------------------------------------

/** Optimistic: reduce each multiplier by 20%, floor at 0.7 */
function applyOptimistic(activities: ActivityBlock[]): ActivityBlock[] {
  return activities.map((a) => ({
    ...a,
    multiplier: Math.max(0.7, Math.round(a.multiplier * 0.8 * 10) / 10),
  }));
}

/** Conservative: increase each multiplier by 30% */
function applyConservative(activities: ActivityBlock[]): ActivityBlock[] {
  return activities.map((a) => ({
    ...a,
    multiplier: Math.round(a.multiplier * 1.3 * 10) / 10,
  }));
}

/** Minimal viable: keep only critical + high priority, trimmed to fit the sprint */
function applyMinimalViable(
  activities: ActivityBlock[],
  availableSprintDays: number
): ActivityBlock[] {
  const mustHave = activities.filter(
    (a) => a.priority === 'critical' || a.priority === 'high'
  );
  const targetDays = availableSprintDays * 0.9;
  const kept: ActivityBlock[] = [];
  let runningDays = 0;

  for (const activity of mustHave) {
    const days = Math.round(activity.baselineDays * activity.multiplier * 10) / 10;
    if (runningDays + days <= targetDays) {
      kept.push(activity);
      runningDays = Math.round((runningDays + days) * 10) / 10;
    }
  }

  return kept;
}

// ---------------------------------------------------------------------------
// Scenario builder
// ---------------------------------------------------------------------------

function buildScenario(
  name: string,
  description: string,
  activities: ActivityBlock[],
  availableSprintDays: number
): SimulationScenario {
  const estimateResult = calculateEstimate(activities);
  const compressionAnalysis = analyzeCompression(
    estimateResult.totalDays,
    availableSprintDays
  );
  return { name, description, activities, estimateResult, compressionAnalysis };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Runs four scenarios against the provided activity list:
 * - As-Is: full scope with current estimates
 * - Optimistic: multipliers reduced by 20%
 * - Conservative: multipliers increased by 30%
 * - Minimal Viable: critical + high-priority only, trimmed to fit sprint
 */
export function simulateScenarios(
  activities: ActivityBlock[],
  sprintContext: SprintContext
): SimulationScenario[] {
  const { availableSprintDays } = sprintContext;

  return [
    buildScenario(
      'As-Is',
      'Full scope with current estimates.',
      activities,
      availableSprintDays
    ),
    buildScenario(
      'Optimistic',
      'Multipliers reduced 20% — assumes smooth delivery with no blockers.',
      applyOptimistic(activities),
      availableSprintDays
    ),
    buildScenario(
      'Conservative',
      'Multipliers increased 30% — accounts for unknowns and iteration.',
      applyConservative(activities),
      availableSprintDays
    ),
    buildScenario(
      'Minimal Viable',
      'Critical and high-priority work only, scoped to fit the sprint.',
      applyMinimalViable(activities, availableSprintDays),
      availableSprintDays
    ),
  ];
}

// generateNegotiationSummary has moved to negotiationSummary.ts
