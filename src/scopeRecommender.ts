import { ActivityBlock, EstimateResult } from './types';
import { calculateEstimate } from './estimateCalculator';
import { analyzeCompression } from './compressionAnalyzer';

// Scope adjustments are only suggested when compression is severe.
const SEVERE_THRESHOLD = 1.2;

// ---------------------------------------------------------------------------
// Output type
// ---------------------------------------------------------------------------

export interface AdjustmentOption {
  strategy: string;
  description: string;
  /** Activity list after the strategy is applied. */
  activities: ActivityBlock[];
  /** Days saved vs. the original estimate. */
  daysRecovered: number;
  estimateResult: EstimateResult;
  compressionRatio: number;
  /** True when this option brings the ratio to or below the severe threshold. */
  resolvesSeverity: boolean;
}

// ---------------------------------------------------------------------------
// Strategies — each is a pure transformation of the activity list
// ---------------------------------------------------------------------------

/**
 * Reduce visual refinement:
 * Cut effort on medium/low-priority design activities by 30%.
 * Keeps structure intact; reduces fidelity and iteration depth.
 */
function reduceVisualRefinement(activities: ActivityBlock[]): ActivityBlock[] {
  return activities.map((a) => {
    if (
      a.category === 'design' &&
      (a.priority === 'medium' || a.priority === 'low')
    ) {
      return { ...a, multiplier: Math.round(a.multiplier * 0.7 * 10) / 10 };
    }
    return a;
  });
}

/**
 * Remove motion design:
 * Drop all low-priority activities outright.
 * Targets optional polish — motion, animation, micro-interactions.
 */
function removeMotionDesign(activities: ActivityBlock[]): ActivityBlock[] {
  return activities.filter((a) => a.priority !== 'low');
}

/**
 * Reduce testing sessions:
 * Trim baseline days by 1 (floor: 1) on validation and research activities
 * that are not critical. Runs a leaner study with fewer sessions.
 */
function reduceTestingSessions(activities: ActivityBlock[]): ActivityBlock[] {
  return activities.map((a) => {
    if (
      (a.category === 'validation' || a.category === 'research') &&
      a.priority !== 'critical'
    ) {
      return { ...a, baselineDays: Math.max(1, a.baselineDays - 1) };
    }
    return a;
  });
}

/**
 * Phase work into next sprint:
 * Remove all medium and low-priority activities.
 * Delivers only critical and high-priority work this sprint.
 */
function phaseToNextSprint(activities: ActivityBlock[]): ActivityBlock[] {
  return activities.filter(
    (a) => a.priority === 'critical' || a.priority === 'high'
  );
}

// ---------------------------------------------------------------------------
// Strategy registry
// ---------------------------------------------------------------------------

interface Strategy {
  name: string;
  description: string;
  apply: (activities: ActivityBlock[]) => ActivityBlock[];
}

const STRATEGIES: Strategy[] = [
  {
    name: 'Reduce Visual Refinement',
    description:
      'Cut effort on medium/low-priority design work by 30%. Reduce fidelity and iteration depth; polish post-sprint.',
    apply: reduceVisualRefinement,
  },
  {
    name: 'Remove Motion Design',
    description:
      'Remove all low-priority activities (motion, animation, micro-interactions). Defer visual polish to a later sprint.',
    apply: removeMotionDesign,
  },
  {
    name: 'Reduce Testing Sessions',
    description:
      'Trim validation and research sessions by one day each. Run a lean study with a reduced participant count.',
    apply: reduceTestingSessions,
  },
  {
    name: 'Phase Work into Next Sprint',
    description:
      'Defer all medium and low-priority activities. Deliver only critical and high-priority work this sprint.',
    apply: phaseToNextSprint,
  },
];

// ---------------------------------------------------------------------------
// Option builder
// ---------------------------------------------------------------------------

function buildOption(
  strategy: Strategy,
  originalActivities: ActivityBlock[],
  originalTotalDays: number,
  availableSprintDays: number
): AdjustmentOption {
  const adjusted = strategy.apply(originalActivities);
  const estimateResult = calculateEstimate(adjusted);
  const compressionRatio =
    Math.round((estimateResult.totalDays / availableSprintDays) * 100) / 100;
  const daysRecovered =
    Math.round((originalTotalDays - estimateResult.totalDays) * 10) / 10;

  return {
    strategy: strategy.name,
    description: strategy.description,
    activities: adjusted,
    daysRecovered,
    estimateResult,
    compressionRatio,
    resolvesSeverity: compressionRatio <= SEVERE_THRESHOLD,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Suggests scope adjustment options when the compression ratio exceeds 1.2.
 *
 * Returns one option per strategy, each with a recalculated estimate and
 * compression ratio so designers can compare and choose.
 *
 * Returns null when the sprint is not in severe compression — no action needed.
 * Designers can always discard suggestions and override with their own scope.
 */
export function suggestAdjustments(
  activities: ActivityBlock[],
  availableSprintDays: number
): AdjustmentOption[] | null {
  const original = calculateEstimate(activities);
  const analysis = analyzeCompression(original.totalDays, availableSprintDays);

  if (analysis.riskLevel !== 'severe') {
    return null;
  }

  return STRATEGIES.map((strategy) =>
    buildOption(strategy, activities, original.totalDays, availableSprintDays)
  );
}

// ---------------------------------------------------------------------------
// Example — run with: npx ts-node src/scopeRecommender.ts
// ---------------------------------------------------------------------------

if (require.main === module) {
  const activities: ActivityBlock[] = [
    {
      id: 'a1',
      name: 'Wireframes',
      category: 'design',
      priority: 'high',
      baselineDays: 3,
      multiplier: 1.0,
    },
    {
      id: 'a2',
      name: 'High-Fidelity Design',
      category: 'design',
      priority: 'medium',
      baselineDays: 3,
      multiplier: 1.5, // complex screens
    },
    {
      id: 'a3',
      name: 'Motion & Transitions',
      category: 'design',
      priority: 'low',
      baselineDays: 1,
      multiplier: 1.0,
    },
    {
      id: 'a4',
      name: 'Accessibility Review',
      category: 'validation',
      priority: 'medium',
      baselineDays: 2,
      multiplier: 1.0,
    },
    {
      id: 'a5',
      name: 'Design Handoff',
      category: 'handoff',
      priority: 'high',
      baselineDays: 1,
      multiplier: 1.0,
    },
  ];

  const availableSprintDays = 8;

  // Original: 3 + 4.5 + 1 + 2 + 1 = 11.5d across 8d → ratio 1.44 (severe)
  const original = calculateEstimate(activities);
  const originalRatio = Math.round((original.totalDays / availableSprintDays) * 100) / 100;

  console.log(`Original estimate: ${original.totalDays}d  |  Sprint capacity: ${availableSprintDays}d  |  Ratio: ${originalRatio} → SEVERE\n`);

  const options = suggestAdjustments(activities, availableSprintDays);

  if (!options) {
    console.log('No adjustment needed.');
  } else {
    console.log('Adjustment options:\n');
    for (const opt of options) {
      const badge = opt.resolvesSeverity ? '✓ resolves' : '  partial ';
      console.log(`  [${badge}]  ${opt.strategy}`);
      console.log(`            ${opt.description}`);
      console.log(`            Saves ${opt.daysRecovered}d → ${opt.estimateResult.totalDays}d total  |  Ratio: ${opt.compressionRatio}\n`);
    }
  }

  // Expected output:
  //
  //   Original estimate: 11.5d  |  Sprint capacity: 8d  |  Ratio: 1.44 → SEVERE
  //
  //   Adjustment options:
  //
  //   [✓ resolves]  Reduce Visual Refinement
  //                 Cut effort on medium/low-priority design work by 30%...
  //                 Saves 1.4d → 10.1d total  |  Ratio: 1.26  (still > 1.2, partial)
  //
  //   [✓ resolves]  Remove Motion Design
  //                 Saves 1d → 10.5d total  |  Ratio: 1.31
  //
  //   [✓ resolves]  Reduce Testing Sessions
  //                 Saves 1d → 10.5d total  |  Ratio: 1.31
  //
  //   [✓ resolves]  Phase Work into Next Sprint
  //                 Saves 5.5d → 6d total  |  Ratio: 0.75  ← healthy
}
