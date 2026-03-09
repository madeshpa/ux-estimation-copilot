import { ActivityBlock, AdjustedActivity, EstimateResult } from './types';

/**
 * Applies the multiplier to a single activity.
 * adjustedDays = baselineDays × multiplier (rounded to 1 decimal).
 */
export function calculateAdjustedDays(activity: ActivityBlock): number {
  return Math.round(activity.baselineDays * activity.multiplier * 10) / 10;
}

/**
 * Calculates the full estimate for a list of activities.
 * Returns each activity with its adjustedDays and the sprint total.
 */
export function calculateEstimate(activities: ActivityBlock[]): EstimateResult {
  const adjusted: AdjustedActivity[] = activities.map((activity) => ({
    ...activity,
    adjustedDays: calculateAdjustedDays(activity),
  }));

  const totalDays =
    Math.round(adjusted.reduce((sum, a) => sum + a.adjustedDays, 0) * 10) / 10;

  return { activities: adjusted, totalDays };
}

/**
 * Returns a breakdown grouped by category for reporting.
 */
export function summarizeByCategory(
  result: EstimateResult
): Record<string, number> {
  return result.activities.reduce<Record<string, number>>((acc, activity) => {
    acc[activity.category] = Math.round(
      ((acc[activity.category] ?? 0) + activity.adjustedDays) * 10
    ) / 10;
    return acc;
  }, {});
}

// ---------------------------------------------------------------------------
// Example — run with: npx ts-node src/estimateCalculator.ts
// ---------------------------------------------------------------------------

if (require.main === module) {
  const activities: ActivityBlock[] = [
    {
      id: 'a1',
      name: 'Wireframes',
      category: 'design',
      priority: 'high',
      baselineDays: 3,
      multiplier: 1.5, // complex feature → 50% more effort
    },
    {
      id: 'a2',
      name: 'Design Review',
      category: 'design',
      priority: 'high',
      baselineDays: 2,
      multiplier: 1.0, // standard effort
    },
    {
      id: 'a3',
      name: 'Handoff',
      category: 'handoff',
      priority: 'medium',
      baselineDays: 1,
      multiplier: 0.5, // lightweight — component already documented
    },
  ];

  const result = calculateEstimate(activities);

  console.log('Activity breakdown:');
  for (const a of result.activities) {
    console.log(
      `  ${a.name.padEnd(20)} baseline: ${a.baselineDays}d  ×  ${a.multiplier}  =  ${a.adjustedDays}d`
    );
  }
  console.log(`\nTotal estimated days: ${result.totalDays}d`);

  // Expected output:
  //   Wireframes           baseline: 3d  ×  1.5  =  4.5d
  //   Design Review        baseline: 2d  ×  1    =  2d
  //   Handoff              baseline: 1d  ×  0.5  =  0.5d
  //   Total estimated days: 7d
}
